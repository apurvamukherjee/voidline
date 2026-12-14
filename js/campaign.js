// Campaign rules: which missions are open, how a run is scored against its objectives, and what a
// clear pays out. Pure functions over the story data and the profile's `campaign` block.
import { PARTS } from './content/index.js';
import { POWERS, SKINS, STORY_WEAPONS } from './armory.js';

export const MISSIONS = Object.fromEntries(PARTS.flatMap(p => p.missions.map(m => [m.id, { ...m, part: p.id }])));
export const REGIONS = Object.fromEntries(PARTS.flatMap(p => p.regions.map(r => [r.id, { ...r, part: p.id }])));
export const CODEX = Object.assign({}, ...PARTS.map(p => p.codex));
export const CHARACTERS = Object.assign({}, ...PARTS.map(p => p.characters));

const STAT_LABEL = {
  score: (n) => `Score ${n.toLocaleString()}+`,
  hits: (n) => `${n}+ hits`,
  acc: (n) => `${n}%+ accuracy`,
  kills: (n) => `${n}+ eliminations`,
  headKills: (n) => `${n}+ headshot kills`,
  streak: (n) => `Streak of ${n}+`,
  onTarget: (n) => `${n}%+ time on target`,
};
export const objectiveLabel = (o) => STAT_LABEL[o.stat](o.min);

export function missionsIn(regionId) {
  return Object.values(MISSIONS).filter(m => m.region === regionId);
}

export function missionState(campaign, id) {
  const m = MISSIONS[id];
  if (!m) return 'locked';
  if (campaign.missions[id]?.clears) return 'cleared';
  return (m.requires || []).every(r => campaign.missions[r]?.clears) ? 'open' : 'locked';
}

export function regionState(campaign, regionId) {
  const r = REGIONS[regionId];
  if (!r || r.comingSoon) return 'soon';
  const states = missionsIn(regionId).map(m => missionState(campaign, m.id));
  if (states.length && states.every(s => s === 'cleared')) return 'cleared';
  return states.some(s => s !== 'locked') ? 'open' : 'locked';
}

// The mission the player should play next: the first open one, in story order.
export function nextMission(campaign) {
  return Object.values(MISSIONS).find(m => missionState(campaign, m.id) === 'open') || null;
}

// metrics: { score, hits, acc, kills, headKills, streak, onTarget } from one run.
export function evaluate(mission, metrics) {
  const objectives = mission.objectives.map((o) => {
    const value = metrics[o.stat] ?? 0;
    return { label: objectiveLabel(o), met: value >= o.min };
  });
  const cleared = objectives[0].met;
  const stars = cleared ? objectives.filter(o => o.met).length : 0;
  return { objectives, cleared, stars };
}

// Records a run. Rewards pay once, on the first clear; marks also pay for each newly earned star.
export function applyResult(campaign, mission, result, score) {
  const rec = campaign.missions[mission.id] || (campaign.missions[mission.id] = { stars: 0, bestScore: 0, clears: 0 });
  const out = { firstClear: false, xp: 0, marks: 0, unlocks: [] };
  rec.bestScore = Math.max(rec.bestScore, score);
  if (!result.cleared) return out;
  out.firstClear = rec.clears === 0;
  rec.clears += 1;
  const newStars = Math.max(0, result.stars - rec.stars);
  rec.stars = Math.max(rec.stars, result.stars);
  out.marks += newStars * 25;
  if (out.firstClear) {
    const R = mission.rewards || {};
    out.xp += R.xp || 0;
    out.marks += R.marks || 0;
    for (const u of R.unlocks || []) if (!campaign.unlocks.includes(u)) { campaign.unlocks.push(u); out.unlocks.push(u); }
  }
  campaign.xp += out.xp;
  campaign.marks += out.marks;
  return out;
}

const RANKS = ['Runner', 'Courier', 'Line Walker', 'Crosser', 'Voidtouched', 'Voidline'];
export const XP_PER_LEVEL = 400;

export function rank(xp) {
  const level = 1 + Math.floor(xp / XP_PER_LEVEL);
  return { level, title: RANKS[Math.min(RANKS.length - 1, level - 1)], into: xp % XP_PER_LEVEL, next: XP_PER_LEVEL };
}

export function unlockedAccents(campaign) {
  return campaign.unlocks.filter(u => u.startsWith('accent:')).map(u => u.slice(7));
}

export function unlockLabel(u) {
  if (u.startsWith('accent:')) return 'New operator accent colour';
  if (u.startsWith('codex:')) return `Character file: ${CODEX[u.slice(6)]?.title ?? u.slice(6)}`;
  if (u.startsWith('power:')) { const p = POWERS[u.slice(6)]; return p ? `Power: ${p.name} (${p.key})` : u; }
  if (u.startsWith('weapon:')) return `Weapon: ${STORY_WEAPONS[u.slice(7)]?.name ?? u.slice(7)}`;
  if (u.startsWith('skin:')) return `Weapon finish: ${SKINS[u.slice(5)]?.name ?? u.slice(5)}`;
  return u;
}

// Grants the unlocks of every mission already cleared, so a save made before a reward was added to
// the story still gets it. Returns the unlocks it added.
export function reconcileUnlocks(campaign) {
  const added = [];
  for (const m of Object.values(MISSIONS)) {
    if (!campaign.missions[m.id]?.clears) continue;
    for (const u of m.rewards?.unlocks || []) if (!campaign.unlocks.includes(u)) { campaign.unlocks.push(u); added.push(u); }
  }
  return added;
}

// The mission whose first clear grants an unlock, for "unlocks in ..." hints.
export function unlockSource(u) {
  return Object.values(MISSIONS).find(m => (m.rewards?.unlocks || []).includes(u)) || null;
}

export function partProgress(campaign, part) {
  const ms = part.missions;
  return { cleared: ms.filter(m => campaign.missions[m.id]?.clears).length, total: ms.length, stars: ms.reduce((a, m) => a + (campaign.missions[m.id]?.stars || 0), 0), maxStars: ms.reduce((a, m) => a + m.objectives.length, 0) };
}
