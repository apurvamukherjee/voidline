// Powers in a run: Event Horizon (a thrown singularity) and Null Sovereign (a void field that slows
// the world). Data and unlock rules live in armory.js; this owns their state, meshes and shaders.
import * as THREE from 'three';
import { POWERS, POWER_IDS, powerUnlocked } from './armory.js';
import { clamp, damp } from './util.js';

const EH = POWERS['event-horizon'];
const NS = POWERS['null-sovereign'];

// Thin accretion disc: hot, blooming colour on the inner edge fading out, with streaks that spin.
const discMaterial = () => new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, glow: { value: 1 } },
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform float time, glow;
    varying vec2 vUv;
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0 || r < 0.32) discard;
      float a = atan(p.y, p.x);
      float band = smoothstep(1.0, 0.45, r) * smoothstep(0.32, 0.42, r);
      float streak = 0.55 + 0.45 * sin(a * 7.0 - time * 9.0 + r * 18.0);
      vec3 hot = mix(vec3(1.6, 0.75, 2.6), vec3(3.2, 2.2, 1.4), smoothstep(0.65, 0.35, r));
      gl_FragColor = vec4(hot * band * streak * glow, band * glow);
    }`,
});

// The void field seen from inside: a faint lattice and a bright band where it meets the ground.
const domeMaterial = () => new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, open: { value: 0 } },
  transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, fog: false,
  vertexShader: /* glsl */`
    varying vec3 vDir;
    varying vec2 vUv;
    void main() { vDir = normalize(position); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform float time, open;
    varying vec3 vDir;
    varying vec2 vUv;
    float line(float x, float w) { float f = abs(fract(x) - 0.5); return smoothstep(w, 0.0, f - (0.5 - w)); }
    void main() {
      vec2 g = vec2(vUv.x * 40.0, vUv.y * 18.0 - time * 0.35);
      float lattice = max(line(g.x + g.y * 0.5, 0.06), line(g.x - g.y * 0.5, 0.06));
      float horizon = smoothstep(0.35, 0.0, abs(vDir.y + 0.02));
      float pulse = 0.6 + 0.4 * sin(time * 2.0 + vDir.y * 9.0);
      vec3 col = vec3(0.55, 0.22, 1.25) * (lattice * 0.35 * pulse + horizon * 0.9) + vec3(0.06, 0.02, 0.12);
      gl_FragColor = vec4(col * open, open * 0.5);
    }`,
});

const _v = new THREE.Vector3();
const _box = new THREE.Box3();

export class Powers {
  constructor(G) {
    this.G = G;
    this.root = new THREE.Group();
    this.root.name = 'powers';

    // Event Horizon: black core, accretion disc and a collapse ring
    this.hole = new THREE.Group();
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 16), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    this.disc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), discMaterial());
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.2, 3.2), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    this.hole.add(this.core, this.disc, this.ring);
    this.hole.visible = false;
    for (const o of [this.core, this.disc, this.ring]) o.raycast = () => {}; // never blocks bullets
    this.root.add(this.hole);
    // always in the scene so the light count (and the compiled shaders) never change mid-run
    this.light = new THREE.PointLight(0x9a6bff, 0, 14, 2);
    this.root.add(this.light);

    // Null Sovereign: the field around the player
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(18, 48, 24), domeMaterial());
    this.dome.visible = false;
    this.dome.raycast = () => {};
    this.dome.renderOrder = 2;
    this.root.add(this.dome);

    this.reset();
  }

  // Called at the start of every run, after the map's scene exists.
  reset() {
    const C = this.G.profile.campaign;
    this.unlocked = Object.fromEntries(POWER_IDS.map(id => [id, powerUnlocked(C, id)]));
    this.eh = { cd: 0, phase: null, t: 0, from: new THREE.Vector3(), to: new THREE.Vector3() };
    this.ns = { hits: 0, t: 0 };
    this.hole.visible = false;
    this.dome.visible = false;
    this.light.intensity = 0;
    this.voidK = 0;
    this.G.pipeline.setLens(null);
    this.G.pipeline.setVoid(0);
    if (this.G.scene && this.root.parent !== this.G.scene) this.G.scene.add(this.root);
  }

  // Leaves the scene before the map is rebuilt, so the map's teardown never disposes these meshes.
  detach() {
    if (this.root.parent) this.root.parent.remove(this.root);
    this.hole.visible = false;
    this.dome.visible = false;
    this.G.pipeline.setLens(null);
    this.G.pipeline.setVoid(0);
  }

  get any() { return POWER_IDS.some(id => this.unlocked[id]); }
  get voidActive() { return this.ns.t > 0; }
  // the world outside the field runs slower; the player and their gun do not
  get timeScale() { return this.voidActive ? NS.slow : 1; }
  get damageMult() { return this.voidActive ? NS.damageMult : 1; }

  // n hits from one shot
  onHits(n) {
    if (!this.unlocked['null-sovereign'] || this.voidActive || n <= 0) return;
    this.ns.hits = Math.min(NS.charge, this.ns.hits + n);
  }

  cast(id) {
    if (!this.unlocked[id] || this.G.state !== 'playing') return false;
    if (id === 'event-horizon') return this.castHorizon();
    if (id === 'null-sovereign') return this.castVoid();
    return false;
  }

  castHorizon() {
    const e = this.eh, G = this.G;
    if (e.cd > 0 || e.phase) return false;
    const cam = G.camera;
    G.raycaster.setFromCamera({ x: 0, y: 0 }, cam);
    const hits = G.raycaster.intersectObjects([...G.mode.targets, ...G.world.solids], true);
    const dir = G.raycaster.ray.direction;
    const dist = clamp(hits.length ? hits[0].distance - 0.8 : EH.range, 3, EH.range);
    e.to.copy(cam.position).addScaledVector(dir, dist);
    e.from.copy(cam.position).addScaledVector(dir, 1.2);
    e.phase = 'travel'; e.t = 0; e.cd = EH.cooldown;
    this.hole.visible = true;
    this.hole.position.copy(e.from);
    this.hole.scale.setScalar(0.15);
    this.ring.visible = false;
    G.audio.power('throw');
    return true;
  }

  castVoid() {
    if (this.voidActive || this.ns.hits < NS.charge) return false;
    this.ns.t = NS.duration;
    this.ns.hits = 0;
    this.dome.visible = true;
    this.G.audio.power('void');
    this.G.hud.flashMsg(NS.name.toUpperCase(), '#b48cff', 0.9);
    return true;
  }

  // Everything within the radius takes the blast once, however many meshes it is made of.
  collapse() {
    const G = this.G, center = this.eh.to;
    const seen = new Set();
    let hit = 0;
    for (const obj of G.mode.targets) {
      if (!obj.visible) continue;
      const ref = G.mode.resolve(obj);
      if (!ref || seen.has(ref) || ref.active === false || ref.dead) continue;
      _box.setFromObject(obj);
      if (_box.isEmpty()) continue;
      const p = _box.getCenter(new THREE.Vector3());
      if (_box.distanceToPoint(center) > EH.radius) continue;
      seen.add(ref);
      const res = G.mode.onHit(ref, 'body', Math.round(EH.damage * this.damageMult), p) || {};
      if (res.consumed !== false) hit++;
    }
    G.fx.sparks(center, new THREE.Vector3(0, 1, 0), 24, 0xb48cff);
    G.audio.power('collapse');
    return hit;
  }

  update(dt) {
    const G = this.G, e = this.eh;
    if (e.cd > 0) e.cd = Math.max(0, e.cd - dt);
    if (e.phase) {
      e.t += dt;
      const disc = this.disc.material.uniforms;
      disc.time.value += dt;
      this.disc.lookAt(G.camera.position);
      let size = 1, lens = 1;
      if (e.phase === 'travel') {
        const k = Math.min(1, e.t / EH.travel);
        this.hole.position.lerpVectors(e.from, e.to, 1 - (1 - k) * (1 - k));
        size = 0.15 + 0.35 * k; lens = 0.4 * k;
        if (k >= 1) { e.phase = 'pull'; e.t = 0; G.audio.power('pull'); }
      } else if (e.phase === 'pull') {
        const k = Math.min(1, e.t / EH.fuse);
        size = 0.5 + 0.5 * Math.min(1, e.t / 0.35) + Math.sin(e.t * 20) * 0.02 * k;
        lens = 0.4 + 0.6 * Math.min(1, e.t / 0.35);
        if (k >= 1) { e.phase = 'collapse'; e.t = 0; this.collapse(); this.ring.visible = true; }
      } else {
        const k = Math.min(1, e.t / 0.45);
        size = Math.max(0.001, 1 - k * 3);
        lens = Math.max(0, 1 - k * 2.5);
        this.ring.scale.setScalar(1 + k * EH.radius * 1.4);
        this.ring.material.opacity = 1 - k;
        this.ring.lookAt(G.camera.position);
        if (k >= 1) { e.phase = null; this.hole.visible = false; this.light.intensity = 0; }
      }
      this.core.scale.setScalar(size);
      this.disc.scale.setScalar(size);
      disc.glow.value = Math.min(1, size * 1.4);
      this.light.intensity = 30 * size;
      this.light.position.copy(this.hole.position);
      this.setLens(lens, size);
    } else {
      G.pipeline.setLens(null);
    }

    const n = this.ns;
    if (n.t > 0) n.t = Math.max(0, n.t - dt);
    // the field opens fast and closes over the last half second
    const target = n.t > 0 ? Math.min(1, n.t / 0.5) : 0;
    this.voidK = damp(this.voidK, target, n.t > 0 ? 8 : 5, dt);
    if (this.voidK < 0.002 && n.t <= 0) { this.voidK = 0; this.dome.visible = false; }
    if (this.dome.visible) {
      const u = this.dome.material.uniforms;
      u.time.value += dt;
      u.open.value = this.voidK;
      this.dome.position.copy(G.player.pos);
      this.dome.scale.setScalar(0.35 + 0.65 * Math.min(1, this.voidK * 1.4));
    }
    G.pipeline.setVoid(this.voidK);
  }

  // projects the singularity and hands the pipeline a lens of its apparent size
  setLens(k, size) {
    const G = this.G;
    _v.copy(this.hole.position).project(G.camera);
    const dist = this.hole.position.distanceTo(G.camera.position);
    if (k <= 0 || _v.z > 1 || dist < 0.5) { G.pipeline.setLens(null); return; }
    const halfH = Math.tan(G.camera.fov * Math.PI / 360);
    const radius = (0.55 * size / dist) / halfH * 0.5;
    G.pipeline.setLens({ x: _v.x * 0.5 + 0.5, y: _v.y * 0.5 + 0.5, radius: clamp(radius, 0.002, 0.4), strength: 1.6 * k });
  }

  // for the HUD: one entry per unlocked power
  status() {
    const out = [];
    if (this.unlocked['event-horizon']) {
      const e = this.eh;
      out.push({ id: EH.id, name: EH.name, key: EH.key, k: e.cd > 0 ? 1 - e.cd / EH.cooldown : 1, ready: e.cd <= 0 && !e.phase, active: !!e.phase, label: e.cd > 0 ? Math.ceil(e.cd) + 's' : 'Ready' });
    }
    if (this.unlocked['null-sovereign']) {
      const n = this.ns, charge = n.hits / NS.charge;
      out.push({ id: NS.id, name: NS.name, key: NS.key, k: n.t > 0 ? n.t / NS.duration : charge, ready: charge >= 1 && n.t <= 0, active: n.t > 0, label: n.t > 0 ? n.t.toFixed(1) + 's' : charge >= 1 ? 'Ready' : Math.round(charge * 100) + '%' });
    }
    return out;
  }
}
