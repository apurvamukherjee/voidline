// Persistent profile: settings, loadout, operator, personal bests, history and campaign progress.
const KEY = 'voidline.profile.v2';
const LEGACY_KEYS = ['aimforge.profile.v1'];
export const VERSION = 2;

export const DEFAULTS = {
  version: VERSION,
  settings: {
    sens: 1.2,          // CS-style yaw scale (0.022 deg per count)
    adsMult: 1.0,
    fov: 103,           // horizontal FOV
    crossStyle: 'cross',
    crossColor: '#00ff9c',
    crossSize: 1,
    crossDynamic: true,
    volume: 0.6,
    adsToggle: false,
    autoReload: true,
    showFps: true,
    quality: 'high',
  },
  loadout: { primary: 'ar', secondary: 'pistol', melee: 'butterfly' },
  skins: {},          // weapon id -> finish id, for finishes the player owns
  operator: { preset: 'specter', name: 'Recruit', accent: null, armor: null },
  session: { mode: 'gridshot', difficulty: 'normal', duration: 60, map: 'range' },
  best: {},
  history: [],
  totals: { shots: 0, hits: 0, runs: 0, seconds: 0, kills: 0, headshots: 0 },
  // missions: { [missionId]: { stars, bestScore, clears } }
  campaign: { xp: 0, marks: 0, missions: {}, unlocks: [] },
};

const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);

function merge(base, over) {
  if (over === null || typeof over !== 'object' || Array.isArray(over)) return over ?? base;
  const out = Array.isArray(base) ? [] : { ...base };
  for (const k of Object.keys(over)) {
    if (UNSAFE.has(k)) continue;
    const b = base ? base[k] : undefined;
    out[k] = b && typeof b === 'object' && !Array.isArray(b) ? merge(b, over[k]) : over[k];
  }
  return out;
}

function read(key, storage) {
  try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; }
}

// Replaces any id the game no longer knows (a removed mode, map or weapon, or a hand-edited save)
// with its default, so a stale profile can never crash a run. `reg` lists the valid ids.
export function sanitizeProfile(p, reg) {
  const D = DEFAULTS;
  const pick = (v, ok, d) => (ok(v) ? v : d);
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  for (const k of ['settings', 'loadout', 'operator', 'session', 'totals', 'campaign']) if (!isObj(p[k])) p[k] = structuredClone(D[k]);
  const s = p.session;
  s.mode = pick(s.mode, v => Object.hasOwn(reg.modes, v), D.session.mode);
  s.difficulty = pick(s.difficulty, v => Object.hasOwn(reg.difficulties, v), D.session.difficulty);
  s.map = pick(s.map, v => Object.hasOwn(reg.maps, v), D.session.map);
  s.duration = pick(s.duration, v => reg.durations.includes(v), D.session.duration);
  const L = p.loadout;
  for (const slot of ['primary', 'secondary', 'melee']) L[slot] = pick(L[slot], v => Object.hasOwn(reg.weapons, v) && reg.weapons[v].slot === slot, D.loadout[slot]);
  p.operator.preset = pick(p.operator.preset, v => Object.hasOwn(reg.operators, v), D.operator.preset);
  p.settings.quality = pick(p.settings.quality, v => reg.qualities.includes(v), D.settings.quality);
  if (!isObj(p.best)) p.best = {};
  if (!Array.isArray(p.history)) p.history = [];
  if (!isObj(p.skins)) p.skins = {};
  const C = p.campaign;
  if (!isObj(C.missions)) C.missions = {};
  C.unlocks = Array.isArray(C.unlocks) ? C.unlocks.filter(u => typeof u === 'string') : [];
  for (const k of ['xp', 'marks']) C[k] = Number.isFinite(C[k]) && C[k] >= 0 ? Math.floor(C[k]) : 0;
  p.version = VERSION;
  return p;
}

// Loads the v2 profile, or migrates the newest legacy save if there is no v2 one yet.
export function loadProfile(reg, storage = globalThis.localStorage) {
  let saved = storage ? read(KEY, storage) : null;
  if (!saved && storage) for (const k of LEGACY_KEYS) { saved = read(k, storage); if (saved) break; }
  const usable = saved !== null && typeof saved === 'object' && !Array.isArray(saved);
  const p = merge(structuredClone(DEFAULTS), usable ? saved : {});
  return reg ? sanitizeProfile(p, reg) : p;
}

export function saveProfile(p, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
}
