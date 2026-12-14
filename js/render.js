import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Graphics tiers. `post` routes the frame through an HDR composer (bloom, tone
// mapping and the grade pass); without it the renderer draws straight to the canvas.
export const QUALITY = {
  low: { pixelRatio: 1, shadows: false, shadowMap: 0, post: false, msaa: 0, bloomScale: 0, grade: false, detailMaps: false, extras: false },
  medium: { pixelRatio: 1.5, shadows: true, shadowMap: 1024, post: true, msaa: 2, bloomScale: 0.5, grade: false, detailMaps: true, extras: true },
  high: { pixelRatio: 2, shadows: true, shadowMap: 2048, post: true, msaa: 4, bloomScale: 1, grade: true, detailMaps: true, extras: true },
};

export const qualityTier = (name) => QUALITY[name] || QUALITY.high;

// Vignette and film grain, applied after tone mapping so it works on display values.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.35 }, grain: { value: 0.035 } },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float time, vignette, grain;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float r = length((vUv - 0.5) * vec2(1.15, 1.0));
      c.rgb *= 1.0 - vignette * smoothstep(0.35, 0.85, r);
      c.rgb += (hash(gl_FragCoord.xy + fract(time) * 97.0) - 0.5) * grain;
      gl_FragColor = c;
    }`,
};

/**
 * Owns how a frame reaches the screen: pixel ratio, shadow map type and the
 * post-processing chain for the chosen quality tier. Callers hand it scenes
 * and cameras; they never touch the composer.
 */
export class RenderPipeline {
  constructor(renderer) {
    this.r = renderer;
    this.w = 1; this.h = 1;
    this.tier = QUALITY.high;
    this.composer = null;
    this.time = 0;
  }

  setQuality(name) {
    const t = qualityTier(name), r = this.r;
    this.tier = t;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, t.pixelRatio));
    r.shadowMap.enabled = t.shadows;
    r.shadowMap.type = t.shadowMap >= 2048 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    r.shadowMap.needsUpdate = true;
    this.disposeComposer();
    if (t.post) this.buildComposer();
    this.setSize(this.w, this.h);
  }

  buildComposer() {
    const t = this.tier;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: t.msaa });
    const c = new EffectComposer(this.r, target);
    this.worldPass = new RenderPass(null, null);
    // the viewmodel draws over the world into the same buffer, after a depth clear
    this.viewPass = new RenderPass(null, null);
    this.viewPass.clear = false;
    this.viewPass.clearDepth = true;
    c.addPass(this.worldPass);
    c.addPass(this.viewPass);
    if (t.bloomScale > 0) {
      // threshold is in linear HDR: only emissive glow pushed above 1 (neon, lamps, flashes) blooms
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.5, 1.15);
      const setSize = bloom.setSize.bind(bloom);
      bloom.setSize = (w, h) => setSize(Math.max(1, Math.round(w * t.bloomScale)), Math.max(1, Math.round(h * t.bloomScale)));
      c.addPass(bloom);
      this.bloom = bloom;
    }
    c.addPass(new OutputPass());
    if (t.grade) { this.grade = new ShaderPass(GradeShader); c.addPass(this.grade); }
    this.composer = c;
  }

  disposeComposer() {
    if (!this.composer) return;
    for (const p of this.composer.passes) if (p.dispose) p.dispose();
    this.composer.dispose();
    this.composer = this.worldPass = this.viewPass = this.bloom = this.grade = null;
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    this.r.setSize(w, h, false);
    if (this.composer) {
      this.composer.setPixelRatio(this.r.getPixelRatio());
      this.composer.setSize(w, h);
    }
  }

  // Draws a world scene, optionally with the first-person viewmodel layered on top.
  render(scene, camera, view = null, dt = 0) {
    this.time += dt;
    const r = this.r;
    if (!this.composer) {
      r.setRenderTarget(null);
      r.clear();
      r.render(scene, camera);
      if (view) { r.clearDepth(); r.render(view.scene, view.camera); }
      return;
    }
    this.worldPass.scene = scene; this.worldPass.camera = camera;
    this.viewPass.enabled = !!view;
    if (view) { this.viewPass.scene = view.scene; this.viewPass.camera = view.camera; }
    if (this.grade) this.grade.uniforms.time.value = this.time;
    this.composer.render(dt);
  }

  /**
   * Prefiltered environment for a map, built from its sky so metal, glass and
   * wet surfaces reflect the right colours. `strength` scales the sky's
   * contribution (the canvas sky is LDR); the sun gets a small HDR disc so
   * glossy surfaces show a highlight in its direction.
   */
  environmentFromSky(skyTex, { strength = 0.6, sunColor = 0xffffff, sunDir = null, sunPower = 8 } = {}) {
    const pm = new THREE.PMREMGenerator(this.r);
    const env = new THREE.Scene();
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    skyMat.color.setScalar(strength);
    env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat));
    let disc = null;
    if (sunDir) {
      const m = new THREE.MeshBasicMaterial({ color: sunColor, side: THREE.DoubleSide, fog: false });
      m.color.multiplyScalar(sunPower);
      disc = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), m);
      disc.position.copy(sunDir).normalize().multiplyScalar(8);
      disc.lookAt(0, 0, 0);
      env.add(disc);
    }
    const tex = pm.fromScene(env, 0.02).texture;
    pm.dispose();
    env.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    return tex;
  }
}
