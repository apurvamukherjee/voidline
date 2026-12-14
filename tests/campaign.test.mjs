// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS } from '../js/content/index.js';
import { MISSIONS, REGIONS, CODEX, CHARACTERS, missionState, regionState, nextMission, evaluate, applyResult, rank, reconcileUnlocks, unlockLabel, unlockSource } from '../js/campaign.js';
import { loadProfile, DEFAULTS } from '../js/storage.js';
import { POWERS, SKINS, STORY_WEAPONS, weaponLocked, skinPurchase, buySkin, enforceLocks, powerUnlocked } from '../js/armory.js';

// ids declared as top-level keys of an object literal in a module that needs three.js to import
function keysOf(file, decl) {
  const src = readFileSync(new URL(`../js/${file}`, import.meta.url), 'utf8');
  const body = src.slice(src.indexOf(decl)).split(/\n};\n/)[0];
  return [...body.matchAll(/^ {2}(\w+): \{/gm)].map(m => m[1]);
}
const MODE_IDS = keysOf('modes.js', 'export const MODES = {');
const MAP_IDS = keysOf('maps.js', 'export const THEMES = {');
const STATS = ['score', 'hits', 'acc', 'kills', 'headKills', 'streak', 'onTarget'];

const fresh = () => structuredClone(DEFAULTS.campaign);
const clearAll = (C, upto) => { for (const m of Object.values(MISSIONS)) { if (m.id === upto) break; C.missions[m.id] = { stars: 1, bestScore: 1, clears: 1 }; } };

test('story data points only at things that exist', () => {
  assert.ok(MODE_IDS.length >= 5 && MAP_IDS.length >= 6, 'registries parsed');
  for (const part of PARTS) {
    for (const r of part.regions) assert.ok(MAP_IDS.includes(r.map), `region ${r.id} map ${r.map}`);
    for (const m of part.missions) {
      assert.ok(MODE_IDS.includes(m.mode), `${m.id} mode`);
      assert.ok(['easy', 'normal', 'hard'].includes(m.difficulty), `${m.id} difficulty`);
      assert.ok(REGIONS[m.region] && !REGIONS[m.region].comingSoon, `${m.id} region`);
      assert.ok(m.objectives.length >= 1 && m.objectives.every(o => STATS.includes(o.stat) && o.min > 0), `${m.id} objectives`);
      for (const r of m.requires || []) assert.ok(MISSIONS[r], `${m.id} requires ${r}`);
      for (const [who] of [...m.briefing, ...m.debrief]) assert.ok(CHARACTERS[who], `${m.id} speaker ${who}`);
      for (const u of m.rewards?.unlocks || []) {
        if (u.startsWith('codex:')) assert.ok(CODEX[u.slice(6)], `${m.id} codex ${u}`);
        else if (u.startsWith('power:')) assert.ok(POWERS[u.slice(6)], `${m.id} power ${u}`);
        else if (u.startsWith('weapon:')) assert.ok(STORY_WEAPONS[u.slice(7)], `${m.id} weapon ${u}`);
        else if (u.startsWith('skin:')) assert.ok(SKINS[u.slice(5)]?.story, `${m.id} story skin ${u}`);
        else assert.match(u, /^accent:#[0-9a-f]{6}$/i, `${m.id} unlock ${u}`);
      }
    }
  }
});

test('missions unlock in story order', () => {
  const C = fresh();
  assert.equal(nextMission(C).id, 'p1-01');
  assert.equal(missionState(C, 'p1-02'), 'locked');
  assert.equal(regionState(C, 'yard'), 'open');
  assert.equal(regionState(C, 'flats'), 'locked');
  assert.equal(regionState(C, 'breach'), 'soon');
  clearAll(C, 'p1-03');
  assert.equal(missionState(C, 'p1-03'), 'open');
  assert.equal(regionState(C, 'yard'), 'cleared');
  assert.equal(regionState(C, 'flats'), 'open');
  clearAll(C, null);
  assert.equal(nextMission(C), null);
});

test('the first objective clears the mission and every met objective is a star', () => {
  const m = MISSIONS['p1-03']; // 6 kills, 3 headshot kills, 40% accuracy
  assert.deepEqual(evaluate(m, { kills: 5, headKills: 5, acc: 90 }).stars, 0);
  const r = evaluate(m, { kills: 6, headKills: 1, acc: 41 });
  assert.equal(r.cleared, true);
  assert.equal(r.stars, 2);
  assert.deepEqual(r.objectives.map(o => o.met), [true, false, true]);
});

test('rewards pay once and new stars pay marks', () => {
  const C = fresh();
  const m = MISSIONS['p1-01'];
  const fail = applyResult(C, m, evaluate(m, { hits: 10 }), 900);
  assert.deepEqual([fail.xp, fail.marks, C.missions['p1-01'].clears, C.missions['p1-01'].bestScore], [0, 0, 0, 900]);
  const first = applyResult(C, m, evaluate(m, { hits: 40, acc: 50, streak: 3 }), 5000);
  assert.equal(first.firstClear, true);
  assert.equal(first.xp, m.rewards.xp);
  assert.equal(first.marks, m.rewards.marks + 25);
  assert.deepEqual(first.unlocks, m.rewards.unlocks);
  const again = applyResult(C, m, evaluate(m, { hits: 40, acc: 80, streak: 20 }), 4000);
  assert.deepEqual([again.firstClear, again.xp, again.marks, again.unlocks.length], [false, 0, 50, 0]);
  assert.deepEqual([C.xp, C.missions['p1-01'].stars, C.missions['p1-01'].bestScore, C.unlocks.length], [m.rewards.xp, 3, 5000, m.rewards.unlocks.length]);
  assert.equal(missionState(C, 'p1-02'), 'open');
});

test('rank grows with XP', () => {
  assert.deepEqual([rank(0).level, rank(399).level, rank(400).level], [1, 1, 2]);
  assert.equal(rank(1e6).title, 'Voidline');
});

const store = (data) => ({ data, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });
const REG = {
  modes: { gridshot: 1, bots: 1 }, difficulties: { easy: 1, normal: 1, hard: 1 }, durations: [30, 60, 90],
  maps: { range: 1, neon: 1 }, weapons: { ar: { slot: 'primary' }, pistol: { slot: 'secondary' }, butterfly: { slot: 'melee' }, smg: { slot: 'primary' } },
  operators: { specter: 1, ronin: 1 }, qualities: ['low', 'medium', 'high'],
};

test('an AIMFORGE save carries over and gains a campaign', () => {
  const old = { settings: { sens: 2.5 }, loadout: { primary: 'smg' }, best: { 'gridshot:normal:60': { score: 9 } }, session: { mode: 'bots', map: 'neon' } };
  const p = loadProfile(REG, store({ 'aimforge.profile.v1': JSON.stringify(old) }));
  assert.equal(p.version, 2);
  assert.equal(p.settings.sens, 2.5);
  assert.equal(p.loadout.primary, 'smg');
  assert.equal(p.session.mode, 'bots');
  assert.equal(p.best['gridshot:normal:60'].score, 9);
  assert.deepEqual(p.campaign, DEFAULTS.campaign);
});

test('unknown ids fall back to defaults instead of crashing a run', () => {
  const bad = { session: { mode: 'deleted', difficulty: 'insane', map: 'moon', duration: 45 }, loadout: { primary: 'pistol', secondary: 'nope', melee: 'ar' }, operator: { preset: 'ghost' }, settings: { quality: 'ultra' }, campaign: { xp: -5, marks: 'lots', missions: [], unlocks: 'x' } };
  const p = loadProfile(REG, store({ 'voidline.profile.v2': JSON.stringify(bad) }));
  assert.deepEqual(p.session, DEFAULTS.session);
  assert.deepEqual(p.loadout, DEFAULTS.loadout);
  assert.equal(p.operator.preset, 'specter');
  assert.equal(p.settings.quality, 'high');
  assert.deepEqual([p.campaign.xp, p.campaign.marks, p.campaign.missions, p.campaign.unlocks], [0, 0, {}, []]);
});

test('a broken or hostile save cannot pollute objects', () => {
  for (const raw of ['{', '5', '[1,2]', 'null', JSON.stringify({ __proto__: null, settings: { ['__proto__']: { polluted: 1 } } }), '{"__proto__":{"polluted":1}}']) {
    const p = loadProfile(REG, store({ 'voidline.profile.v2': raw }));
    assert.equal(p.version, 2);
    assert.equal({}.polluted, undefined);
    assert.equal(p.settings.polluted, undefined);
  }
});

const WEAPON_IDS = keysOf('weapons.js', 'export const WEAPONS = {');

test('every power, story weapon and story finish is earned somewhere in the story', () => {
  for (const id of Object.keys(POWERS)) assert.ok(unlockSource(`power:${id}`), `power ${id}`);
  for (const id of Object.keys(STORY_WEAPONS)) {
    assert.ok(WEAPON_IDS.includes(id), `weapon ${id} is defined`);
    assert.ok(unlockSource(`weapon:${id}`), `weapon ${id}`);
  }
  for (const s of Object.values(SKINS)) {
    if (s.story) assert.ok(unlockSource(`skin:${s.id}`), `skin ${s.id}`);
    else assert.ok(s.price > 0, `skin ${s.id} price`);
    for (const slot of ['furniture', 'polymer', 'metal']) assert.match(s.finish[slot].color, /^#[0-9a-f]{6}$/i, `${s.id} ${slot}`);
  }
  assert.equal(unlockLabel('power:event-horizon'), 'Power: Event Horizon (E)');
  assert.equal(unlockLabel('weapon:dmr'), 'Weapon: VL-3 Marrow');
});

test('a save cleared before a reward existed gets it on load', () => {
  const C = fresh();
  clearAll(C, 'p1-07');
  assert.equal(powerUnlocked(C, 'event-horizon'), false);
  const added = reconcileUnlocks(C);
  assert.ok(added.includes('power:event-horizon') && added.includes('power:null-sovereign') && added.includes('weapon:dmr'));
  assert.ok(!added.includes('skin:voidglass'), 'finale not cleared yet');
  assert.deepEqual(reconcileUnlocks(C), [], 'running it again adds nothing');
  assert.equal(new Set(C.unlocks).size, C.unlocks.length);
});

test('finishes cost marks, story finishes are never sold, and locks hold on load', () => {
  const C = fresh();
  C.marks = 150;
  assert.equal(skinPurchase(C, 'tidewater'), 'short');
  assert.equal(skinPurchase(C, 'voidglass'), 'story');
  assert.equal(buySkin(C, 'voidglass'), false);
  assert.equal(buySkin(C, 'graphite'), true);
  assert.equal(C.marks, 30);
  assert.equal(skinPurchase(C, 'graphite'), 'owned');
  assert.equal(buySkin(C, 'graphite'), false, 'no double charge');

  const p = structuredClone(DEFAULTS);
  p.campaign = C;
  p.loadout.primary = 'dmr';
  p.skins = { ar: 'graphite', smg: 'voidglass', pistol: 'nope' };
  enforceLocks(p, DEFAULTS);
  assert.equal(p.loadout.primary, 'ar', 'story gun still locked');
  assert.deepEqual(p.skins, { ar: 'graphite' });
  assert.equal(weaponLocked(C, 'ar'), false);
  C.unlocks.push('weapon:dmr');
  p.loadout.primary = 'dmr';
  enforceLocks(p, DEFAULTS);
  assert.equal(p.loadout.primary, 'dmr');
});
