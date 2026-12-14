// Gear the story unlocks: powers, weapon finishes and story weapons. Pure data and rules over the
// profile, so it loads in node tests without three.js. Ownership lives in `campaign.unlocks` as
// 'power:<id>', 'skin:<id>' and 'weapon:<id>' strings, next to the story's accent and codex unlocks.

export const POWERS = {
  'event-horizon': {
    id: 'event-horizon', name: 'Event Horizon', key: 'E', code: 'KeyE', kind: 'cooldown',
    desc: 'Throw a singularity to where you aim. It bends the light around it, then collapses and hits everything inside its pull.',
    cooldown: 14, travel: 0.35, fuse: 1.6, radius: 4.5, damage: 160, range: 40,
  },
  'null-sovereign': {
    id: 'null-sovereign', name: 'Null Sovereign', key: 'X', code: 'KeyX', kind: 'charge',
    desc: 'Charge it by landing hits. It folds a void field around you for six seconds: everything outside moves at 40% speed and your shots hit 30% harder.',
    charge: 24, duration: 6, slow: 0.4, damageMult: 1.3,
  },
};
export const POWER_IDS = Object.keys(POWERS);

// Finishes recolour three material groups of a gun: furniture (the coloured body panels), polymer
// (grips, stocks, handguards) and metal (receivers, barrels, rails). `story` finishes are never sold.
export const SKINS = {
  graphite: {
    id: 'graphite', name: 'Graphite', price: 120,
    finish: { furniture: { color: '#2b2d33', metalness: 0.35, roughness: 0.42 }, polymer: { color: '#18191d', roughness: 0.62 }, metal: { color: '#34373e', metalness: 0.85, roughness: 0.3 } },
  },
  tidewater: {
    id: 'tidewater', name: 'Tidewater', price: 160,
    finish: { furniture: { color: '#1d5560', metalness: 0.55, roughness: 0.32 }, polymer: { color: '#16262b', roughness: 0.58 }, metal: { color: '#8a9aa0', metalness: 0.9, roughness: 0.22 } },
  },
  ember: {
    id: 'ember', name: 'Ember Line', price: 220,
    finish: { furniture: { color: '#3a1d14', metalness: 0.3, roughness: 0.5 }, polymer: { color: '#140d0b', roughness: 0.66 }, metal: { color: '#5a3424', metalness: 0.8, roughness: 0.34, emissive: '#ff5a1f', emissiveIntensity: 0.22 } },
  },
  glasswork: {
    id: 'glasswork', name: 'Glasswork', price: 300,
    finish: { furniture: { color: '#c9b48a', metalness: 0.2, roughness: 0.18 }, polymer: { color: '#efe6d2', roughness: 0.35 }, metal: { color: '#b8a77d', metalness: 1, roughness: 0.15 } },
  },
  voidglass: {
    id: 'voidglass', name: 'Voidglass', story: true,
    finish: { furniture: { color: '#1a1030', metalness: 0.4, roughness: 0.08, emissive: '#6b3bff', emissiveIntensity: 0.35 }, polymer: { color: '#0b0814', roughness: 0.4 }, metal: { color: '#241a3d', metalness: 0.95, roughness: 0.12, emissive: '#a07bff', emissiveIntensity: 0.18 } },
  },
};
export const SKIN_IDS = Object.keys(SKINS);

// Guns that the story hands out. Every other weapon is open from the start.
export const STORY_WEAPONS = {
  dmr: { name: 'VL-3 Marrow' },
};

export const hasUnlock = (campaign, key) => campaign.unlocks.includes(key);
export const powerUnlocked = (campaign, id) => hasUnlock(campaign, `power:${id}`);
export const weaponLocked = (campaign, id) => Object.hasOwn(STORY_WEAPONS, id) && !hasUnlock(campaign, `weapon:${id}`);
export const skinOwned = (campaign, id) => Object.hasOwn(SKINS, id) && hasUnlock(campaign, `skin:${id}`);

// 'ok', 'owned', 'story' (cannot be bought) or 'short' (not enough marks).
export function skinPurchase(campaign, id) {
  const s = SKINS[id];
  if (!s) return 'story';
  if (skinOwned(campaign, id)) return 'owned';
  if (s.story) return 'story';
  return campaign.marks >= s.price ? 'ok' : 'short';
}

export function buySkin(campaign, id) {
  if (skinPurchase(campaign, id) !== 'ok') return false;
  campaign.marks -= SKINS[id].price;
  campaign.unlocks.push(`skin:${id}`);
  return true;
}

// Drops anything the save claims but the player has not earned: a story gun still locked goes back
// to the default, and a finish that is unknown or not owned comes off its gun.
export function enforceLocks(profile, defaults) {
  const C = profile.campaign;
  for (const slot of ['primary', 'secondary']) {
    if (weaponLocked(C, profile.loadout[slot])) profile.loadout[slot] = defaults.loadout[slot];
  }
  const out = {};
  const skins = profile.skins !== null && typeof profile.skins === 'object' && !Array.isArray(profile.skins) ? profile.skins : {};
  for (const [weapon, skin] of Object.entries(skins)) {
    if (weapon === '__proto__' || typeof skin !== 'string') continue;
    if (skinOwned(C, skin)) out[weapon] = skin;
  }
  profile.skins = out;
  return profile;
}
