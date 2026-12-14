import { WEAPONS, PRIMARIES, SECONDARIES, MELEES, weaponRatings } from './weapons.js';
import { meleeRatings } from './knives.js';
import { OPERATORS, operatorColors } from './avatar.js';
import { MODES, DIFFICULTIES, DURATIONS } from './modes.js';
import { THEMES, MAP_IDS } from './maps.js';
import { DEFAULTS } from './storage.js';
import { fmtTime } from './hud.js';
import { PARTS } from './content/index.js';
import { MISSIONS, REGIONS, CODEX, CHARACTERS, missionsIn, missionState, regionState, nextMission, objectiveLabel, rank, unlockedAccents, unlockLabel, partProgress, unlockSource } from './campaign.js';
import { POWERS, SKINS, SKIN_IDS, weaponLocked, skinOwned, skinPurchase, buySkin, powerUnlocked } from './armory.js';

const $ = (id) => document.getElementById(id);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TIPS = [
  'Lower sensitivity usually means more consistent flicks. Most pros play 25–45 cm/360°.',
  'Hold right mouse to aim down sights. ADS removes most of your spread.',
  'Pull your mouse down while spraying to counter vertical recoil.',
  'Moving and jumping both add spread — stop before you shoot.',
  'Headshots deal bonus damage. The Longbow one-taps heads.',
  'The Breaker reloads shell by shell — you can fire mid-reload.',
  'Crouching tightens your spread and lowers recoil.',
  'Swapping to your sidearm is faster than reloading.',
  'Press 3 for your knife and F to inspect it — every blade has its own flip.',
  'Six themed maps: pick one in the Play tab — every mode plays the same on all of them.',
  'Press F to loop your inspect animation; press it again to stop.',
];

const ACCENTS = ['#00e0ff', '#ff3b3b', '#ffb000', '#9cff57', '#c86bff', '#ff6bd5', '#ffffff'];
const ARMORS = ['#46505e', '#6b1f24', '#7d8699', '#5d6b45', '#2a2a2e', '#8a6a3f', '#23405e'];

const ICONS = {
  ar: '<svg viewBox="0 0 120 40"><path d="M6 16h58l4-4h22v4h24v5H94v4H70l-6 4H50l-4 9h-9l3-9H26l-4 5H8l2-7H6z"/></svg>',
  smg: '<svg viewBox="0 0 120 40"><path d="M14 14h50v-3h10v3h34v6H74v4H58l-4 12h-9l2-12H34v8h-6v-8H14z"/></svg>',
  sniper: '<svg viewBox="0 0 120 40"><path d="M2 20h40l3-3h22v-6h18v6h4v3h29v3H90v3H66l-6 4H48l-3 7h-8l2-7H20l-6 4H2z"/></svg>',
  shotgun: '<svg viewBox="0 0 120 40"><path d="M4 18h52v-2h56v4H90v5H66l-8 3H44l-4 9h-9l2-9H20l-8 4H4z"/></svg>',
  dmr: '<svg viewBox="0 0 120 40"><path d="M2 18h4v-3h8v3h50l4-4h20v4h26v5H96v3H72l-6 4H52l-4 9h-9l3-9H28l-4 5H10l2-7H2z"/></svg>',
  pistol: '<svg viewBox="0 0 120 40"><path d="M30 10h56v9H66l-4 4H52l-6 15h-11l5-15h-6z"/></svg>',
  butterfly: '<svg viewBox="0 0 120 40"><path d="M8 18h50v5H8zM8 25h50v3H8zM58 17l4-2 44 2-6 6H58z"/></svg>',
  karambit: '<svg viewBox="0 0 120 40"><circle cx="16" cy="20" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M23 16h34l4 2c18 0 32 6 40 18-14-8-26-10-40-8l-4 2H23z"/></svg>',
  dagger: '<svg viewBox="0 0 120 40"><path d="M10 17h30v6H10zM40 9h5v22h-5zM45 15h50l15 5-15 5H45z"/></svg>',
  bowie: '<svg viewBox="0 0 120 40"><path d="M8 16h34v9H8zM42 8h5v24h-5zM47 13h52l14 10-6 2-10-4-50 3z"/></svg>',
  tanto: '<svg viewBox="0 0 120 40"><path d="M8 17h36v7H8zM44 13h4v15h-4zM48 15h50l12 10H48z"/></svg>',
};

export class Menu {
  constructor(game) {
    this.g = game;
    this.p = game.profile;
    this.tab = 'story';
    this.detailId = this.p.loadout.primary;
    $('load-tip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    this.buildTabs();
    this.buildStory();
    this.buildPlay();
    this.buildLoadout();
    this.buildOperator();
    this.buildSettings();
    this.buildCareer();
    this.buildPauseResults();
    this.updateChip();
    this.bindDrag();
    if (matchMedia('(pointer: coarse)').matches) $('touch-warn').classList.remove('hidden');
    // UI sounds
    document.addEventListener('mouseover', (e) => { if (e.target.closest && e.target.closest('button, .card')) { if (e.target !== this._lastHover) { this._lastHover = e.target; game.audio.ui('hover'); } } });
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button, .card')) game.audio.ui('click'); });
  }

  show(v) {
    $('menu').classList.toggle('hidden', !v);
    if (v) { this.refreshLoadout(); this.buildCareer(); this.buildAccents(); this.refreshOperator(); this.refreshStory(); this.setTab(this.tab); }
  }

  save() { this.g.save(); }

  // ------------------------------------------------------------ tabs
  buildTabs() {
    $('tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.setTab(b.dataset.tab);
    });
  }

  setTab(t) {
    this.tab = t;
    for (const b of $('tabs').children) b.classList.toggle('active', b.dataset.tab === t);
    for (const s of document.querySelectorAll('[data-panel]')) s.classList.toggle('hidden', s.dataset.panel !== t);
    this.g.focusMenu(t === 'loadout' ? 'weapon' : t === 'operator' ? 'operator' : 'default');
    this.g.setShowcase(t === 'loadout' ? this.detailId : null);
    document.querySelector('.drag-hint').classList.toggle('hidden', t === 'loadout');
    if (t === 'career') this.buildCareer();
  }

  // ------------------------------------------------------------ story
  buildStory() {
    const part = PARTS[0];
    $('story-part').textContent = `${part.title} · ${part.name}`;
    $('story-summary').textContent = part.summary;
    const map = $('world-map');
    const pts = part.regions.map(r => `${r.x},${r.y}`).join(' ');
    map.innerHTML = `<svg class="wm-route" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}"/></svg>`;
    for (const r of part.regions) {
      const b = h('button', 'wm-node');
      b.dataset.region = r.id;
      b.style.left = r.x + '%'; b.style.top = r.y + '%';
      b.innerHTML = `<i></i><span>${esc(r.name)}</span>`;
      b.addEventListener('click', () => { this.region = r.id; this.missionId = null; this.refreshStory(); });
      map.appendChild(b);
    }
    $('mission-list').addEventListener('click', (e) => {
      const c = e.target.closest('[data-mission]'); if (!c) return;
      this.missionId = c.dataset.mission; this.refreshStory();
    });
    $('mission-list').addEventListener('dblclick', (e) => {
      const c = e.target.closest('[data-mission]');
      if (c && missionState(this.p.campaign, c.dataset.mission) !== 'locked') this.g.startMission(c.dataset.mission);
    });
    $('briefing').addEventListener('click', (e) => {
      if (e.target.closest('#btn-mission') && this.missionId) this.g.startMission(this.missionId);
    });
    this.refreshStory();
  }

  // after a mission, come back to the Story tab on whatever the story offers next
  focusStory() {
    this.tab = 'story';
    this.region = null;
    this.missionId = null;
  }

  refreshStory() {
    const C = this.p.campaign;
    const part = PARTS[0];
    const nm = nextMission(C);
    if (!this.region) this.region = nm ? nm.region : part.regions[0].id;
    if (!this.missionId && nm && nm.region === this.region) this.missionId = nm.id;
    const rk = rank(C.xp), pr = partProgress(C, part);
    $('story-rank').innerHTML = `<div><small>Rank ${rk.level}</small><b>${esc(rk.title)}</b><div class="bar"><i style="width:${Math.round(rk.into / rk.next * 100)}%"></i></div></div>`
      + `<div><small>Marks</small><b>${C.marks.toLocaleString()}</b></div><div><small>Stars</small><b>${pr.stars}/${pr.maxStars}</b></div>`;
    for (const b of $('world-map').querySelectorAll('.wm-node')) {
      const st = regionState(C, b.dataset.region);
      b.className = `wm-node ${st}${b.dataset.region === this.region ? ' active' : ''}`;
      b.disabled = st === 'locked';
    }
    const r = REGIONS[this.region];
    const rs = regionState(C, r.id);
    $('region-info').innerHTML = `<div class="label">${esc(r.name)}${rs === 'soon' ? ' · Coming in Part 2' : ''}</div><p class="muted">${esc(r.blurb)}</p>`;
    const stars = (m) => { const n = C.missions[m.id]?.stars || 0; return '★'.repeat(n) + '☆'.repeat(m.objectives.length - n); };
    $('mission-list').innerHTML = missionsIn(r.id).map((m) => {
      const st = missionState(C, m.id);
      return `<button class="card mission-card ${st}${m.id === this.missionId ? ' active' : ''}" data-mission="${m.id}">
        <div class="mc-top"><span class="mc-name">${esc(m.title)}</span><span class="mc-tag">${st === 'locked' ? 'Locked' : stars(m)}</span></div>
        <div class="mi-sub">${esc(MODES[m.mode].name)} · ${esc(DIFFICULTIES[m.difficulty].label)} · ${m.duration}s</div></button>`;
    }).join('');
    const m = this.missionId && MISSIONS[this.missionId];
    const brief = $('briefing');
    brief.classList.toggle('hidden', !m || m.region !== r.id);
    if (m && m.region === r.id) {
      const st = missionState(C, m.id);
      const lines = m.briefing.map(([who, text]) => `<p class="line"><b>${esc(CHARACTERS[who]?.name ?? who)}</b> ${esc(text)}</p>`).join('');
      const objs = m.objectives.map((o, i) => `<li>${i === 0 ? '<em>Required</em> ' : '<em>Bonus</em> '}${esc(objectiveLabel(o))}</li>`).join('');
      const rw = m.rewards || {};
      const rwText = [`${rw.xp || 0} XP`, `${rw.marks || 0} marks`, ...(rw.unlocks || []).map(unlockLabel)].join(' · ');
      brief.innerHTML = `<div class="label">Briefing · ${esc(m.title)}</div>${lines}
        <ul class="objectives">${objs}</ul>
        <div class="muted rewards">First clear: ${esc(rwText)}</div>
        <button id="btn-mission" class="btn-primary"${st === 'locked' ? ' disabled' : ''}>${st === 'locked' ? 'Locked' : st === 'cleared' ? 'Replay' : 'Start'} <span>▶</span></button>`;
    }
    const files = C.unlocks.filter(u => u.startsWith('codex:')).map(u => CODEX[u.slice(6)]).filter(Boolean);
    $('codex').innerHTML = files.length
      ? files.map(f => `<div class="codex-file"><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div>`).join('')
      : '<p class="muted">Clear missions to open character files.</p>';
  }

  // ------------------------------------------------------------ play
  buildPlay() {
    const list = $('mode-list');
    for (const [id, m] of Object.entries(MODES)) {
      const c = h('button', 'card mode-card');
      c.dataset.mode = id;
      c.innerHTML = `<div class="mc-top"><span class="mc-name">${m.name}</span><span class="mc-tag">${m.tag}</span></div><div class="mc-desc">${m.desc}</div>`;
      c.addEventListener('click', () => { this.p.session.mode = id; this.save(); this.refreshPlay(); });
      c.addEventListener('dblclick', () => this.g.startRun());
      list.appendChild(c);
    }
    const maps = $('map-list');
    for (const id of MAP_IDS) {
      const t = THEMES[id];
      const c = h('button', 'card map-card');
      c.dataset.map = id;
      c.innerHTML = `<div class="map-thumb" style="background-image:${t.thumb}"><img src="assets/maps/${id}.jpg" alt="" loading="lazy" onerror="this.remove()"></div><div class="mp-n">${t.name}</div><div class="mp-t">${t.tag}</div>`;
      c.addEventListener('click', () => { this.p.session.map = id; this.save(); this.refreshPlay(); });
      c.addEventListener('dblclick', () => this.g.startRun());
      maps.appendChild(c);
    }
    const seg = (el, items, key, fmt) => {
      for (const v of items) {
        const b = h('button', '', fmt(v)); b.dataset.v = v;
        b.addEventListener('click', () => { this.p.session[key] = typeof this.p.session[key] === 'number' ? +v : v; this.save(); this.refreshPlay(); });
        el.appendChild(b);
      }
    };
    seg($('seg-diff'), Object.keys(DIFFICULTIES), 'difficulty', v => DIFFICULTIES[v].label);
    seg($('seg-dur'), DURATIONS, 'duration', v => `${v}s`);
    $('btn-deploy').addEventListener('click', () => this.g.startRun());
  }

  refreshPlay() {
    const s = this.p.session;
    for (const c of $('mode-list').children) c.classList.toggle('active', c.dataset.mode === s.mode);
    for (const c of $('map-list').children) c.classList.toggle('active', c.dataset.map === (s.map || 'range'));
    for (const b of $('seg-diff').children) b.classList.toggle('active', b.dataset.v === s.difficulty);
    for (const b of $('seg-dur').children) b.classList.toggle('active', +b.dataset.v === s.duration);
    const timed = MODES[s.mode].timed;
    $('play-mode').textContent = ` · ${MODES[s.mode].name}`;
    $('seg-dur').classList.toggle('disabled', !timed);
    $('dur-untimed').classList.toggle('hidden', timed);
    const best = this.p.best[`${s.mode}:${s.difficulty}:${s.duration}`];
    $('pb-val').innerHTML = !timed ? '<span class="muted">Untimed</span>' : best ? `${best.score.toLocaleString()} <small>${best.acc}% acc</small>` : '<span class="muted">No record yet</span>';
    const L = this.p.loadout;
    $('loadout-mini').innerHTML = `
      <div class="lm"><span class="lm-k">1</span>${ICONS[L.primary]}<div><b>${WEAPONS[L.primary].name}</b><small>${WEAPONS[L.primary].cls}</small></div></div>
      <div class="lm"><span class="lm-k">2</span>${ICONS[L.secondary]}<div><b>${WEAPONS[L.secondary].name}</b><small>${WEAPONS[L.secondary].cls}</small></div></div>
      <div class="lm"><span class="lm-k">3</span>${ICONS[L.melee]}<div><b>${WEAPONS[L.melee].name}</b><small>${WEAPONS[L.melee].cls}</small></div></div>
      <button class="btn-ghost small" id="btn-edit-loadout">Edit loadout</button>`;
    $('btn-edit-loadout').onclick = () => this.setTab('loadout');
  }

  // ------------------------------------------------------------ loadout
  buildLoadout() {
    const make = (grid, ids, slot) => {
      grid.innerHTML = '';
      for (const id of ids) {
        const w = WEAPONS[id];
        const c = h('button', 'card weapon-card');
        c.dataset.id = id;
        c.innerHTML = `<div class="wc-icon">${ICONS[id]}</div><div class="wc-name">${w.name}</div><div class="wc-cls">${w.cls}</div>`;
        c.addEventListener('click', () => {
          if (weaponLocked(this.p.campaign, id)) { this.detailId = id; this.renderDetail(); this.g.setShowcase(id); return; }
          this.p.loadout[slot] = id; this.detailId = id; this.save();
          this.refreshLoadout();
          this.g.setShowcase(id);
          if (slot === 'primary') this.g.rebuildMenuAvatar();
        });
        c.addEventListener('mouseenter', () => { if (this.detailId !== id) { this.detailId = id; this.renderDetail(); this.g.setShowcase(id); } });
        grid.appendChild(c);
      }
      grid.addEventListener('mouseleave', () => {
        const id = this.p.loadout[slot];
        if (this.detailId !== id) { this.detailId = id; this.renderDetail(); this.g.setShowcase(id); }
      });
    };
    make($('primary-grid'), PRIMARIES, 'primary');
    make($('secondary-grid'), SECONDARIES, 'secondary');
    make($('melee-grid'), MELEES, 'melee');
    $('weapon-detail').addEventListener('click', (e) => {
      const b = e.target.closest('[data-skin]'); if (!b || b.disabled) return;
      this.pickSkin(this.detailId, b.dataset.skin);
    });
    this.refreshLoadout();
  }

  // '' is the factory finish; an unowned finish is bought first if the player has the marks
  pickSkin(weaponId, skinId) {
    const C = this.p.campaign;
    if (skinId && !skinOwned(C, skinId) && !buySkin(C, skinId)) return;
    if (skinId) this.p.skins[weaponId] = skinId; else delete this.p.skins[weaponId];
    this.save();
    this.renderDetail();
    this.g.setShowcase(weaponId);
  }

  missionName(u) {
    const m = unlockSource(u);
    return m ? `mission ${Object.keys(MISSIONS).indexOf(m.id) + 1}, ${m.title}` : 'a later part of the story';
  }

  renderPowers() {
    const C = this.p.campaign;
    $('power-grid').innerHTML = Object.values(POWERS).map((p) => {
      const open = powerUnlocked(C, p.id);
      return `<div class="power-card${open ? '' : ' locked'}"><div class="pc-head"><kbd>${p.key}</kbd><b>${p.name}</b><small>${p.kind === 'charge' ? 'Charged by hits' : p.cooldown + 's cooldown'}</small></div>
        <p>${open ? p.desc : 'Unlocks when you clear ' + esc(this.missionName('power:' + p.id)) + '.'}</p></div>`;
    }).join('');
  }

  refreshLoadout() {
    for (const c of document.querySelectorAll('.weapon-card')) {
      const id = c.dataset.id;
      c.classList.toggle('active', Object.values(this.p.loadout).includes(id));
      const locked = weaponLocked(this.p.campaign, id);
      c.classList.toggle('locked', locked);
      c.title = locked ? `Story reward: clear ${this.missionName('weapon:' + id)}` : '';
    }
    this.renderPowers();
    this.renderDetail();
    this.refreshPlay();
  }

  renderDetail() {
    const w = WEAPONS[this.detailId];
    if (w.melee) return this.renderMeleeDetail(w);
    const bars = weaponRatings(w).map(([k, v]) => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div></div>`).join('');
    const fire = w.auto ? 'Full-auto' : w.bolt ? 'Bolt-action' : w.pump ? 'Pump-action' : 'Semi-auto';
    const locked = weaponLocked(this.p.campaign, w.id);
    const tag = locked ? 'STORY REWARD' : this.p.loadout.primary === w.id || this.p.loadout.secondary === w.id ? 'EQUIPPED' : '';
    $('weapon-detail').innerHTML = `
      <div class="wd-head"><div><div class="wd-name">${w.name}</div><div class="wd-cls">${w.cls} · ${fire}</div></div>
      <div class="wd-equipped">${tag}</div></div>
      <p class="wd-desc">${w.desc}${locked ? ` Unlocks when you clear ${esc(this.missionName('weapon:' + w.id))}.` : ''}</p>
      <div class="stats">${bars}</div>
      <div class="specs">
        <div><small>Damage</small><b>${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''}</b></div>
        <div><small>Headshot</small><b>×${w.head}</b></div>
        <div><small>RPM</small><b>${w.rpm}</b></div>
        <div><small>Magazine</small><b>${w.mag}</b></div>
        <div><small>Reload</small><b>${w.shellReload ? w.reload + 's/shell' : w.reload + 's'}</b></div>
        <div><small>Zoom</small><b>${w.zoom}×</b></div>
      </div>
      ${locked ? '' : this.finishesHtml(w.id)}`;
  }

  finishesHtml(weaponId) {
    const C = this.p.campaign, cur = this.p.skins[weaponId] || '';
    const btn = (id, name, note, state) => `<button class="finish${id === cur ? ' active' : ''}${state === 'locked' ? ' locked' : ''}" data-skin="${id}"${state === 'locked' ? ' disabled' : ''}>
      ${id ? `<i style="--f1:${SKINS[id].finish.furniture.color};--f2:${SKINS[id].finish.metal.color}"></i>` : '<i class="factory"></i>'}<b>${name}</b><small>${note}</small></button>`;
    const rows = [btn('', 'Factory', 'Standard', 'ok')];
    for (const id of SKIN_IDS) {
      const s = SKINS[id], st = skinPurchase(C, id);
      if (st === 'owned') rows.push(btn(id, s.name, id === cur ? 'Equipped' : 'Owned', 'ok'));
      else if (st === 'story') rows.push(btn(id, s.name, s.story ? 'Story reward' : '', 'locked'));
      else rows.push(btn(id, s.name, `${s.price} marks`, st === 'ok' ? 'ok' : 'locked'));
    }
    return `<div class="finishes-head"><span class="label">Finish</span><small>${C.marks.toLocaleString()} marks</small></div><div class="finishes">${rows.join('')}</div>`;
  }

  renderMeleeDetail(w) {
    const bars = meleeRatings(w).map(([k, v]) => `<div class="stat"><span>${k}</span><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div></div>`).join('');
    $('weapon-detail').innerHTML = `
      <div class="wd-head"><div><div class="wd-name">${w.name}</div><div class="wd-cls">${w.cls} · Melee</div></div>
      <div class="wd-equipped">${this.p.loadout.melee === w.id ? 'EQUIPPED' : ''}</div></div>
      <p class="wd-desc">${w.desc} Press <kbd>F</kbd> in-game to inspect.</p>
      <div class="stats">${bars}</div>
      <div class="specs">
        <div><small>Slash</small><b>${w.slash.dmg}</b></div>
        <div><small>Stab</small><b>${w.stab.dmg}</b></div>
        <div><small>Headshot</small><b>×${w.head}</b></div>
        <div><small>Slash rate</small><b>${w.slash.rate}s</b></div>
        <div><small>Reach</small><b>${w.slash.range}m</b></div>
        <div><small>Move speed</small><b>${Math.round(w.speed * 100)}%</b></div>
      </div>`;
  }

  // ------------------------------------------------------------ operator
  buildOperator() {
    const grid = $('op-grid');
    for (const o of Object.values(OPERATORS)) {
      const c = h('button', 'card op-card');
      c.dataset.id = o.id;
      c.style.setProperty('--op', o.accent);
      c.innerHTML = `<div class="op-portrait" style="background:linear-gradient(160deg, ${o.armor}, ${o.suit})"><span style="background:${o.accent}"></span></div><div class="op-n">${o.name}</div><div class="op-r">${o.role}</div>`;
      c.addEventListener('click', () => {
        this.p.operator.preset = o.id; this.p.operator.accent = null; this.p.operator.armor = null;
        this.applyOp();
      });
      grid.appendChild(c);
    }
    const sw = (el, colors, key) => {
      for (const col of colors) {
        const b = h('button', 'swatch'); b.style.background = col; b.dataset.c = col;
        b.addEventListener('click', () => { this.p.operator[key] = col; this.applyOp(); });
        el.appendChild(b);
      }
    };
    this.sw = sw;
    this.buildAccents();
    sw($('sw-armor'), ARMORS, 'armor');
    const cs = $('callsign');
    cs.value = this.p.operator.name;
    cs.addEventListener('input', () => {
      this.p.operator.name = cs.value.trim().slice(0, 16) || 'Recruit';
      this.save(); this.updateChip();
    });
    this.refreshOperator();
  }

  // story unlocks add accent colours after the built-in ones
  buildAccents() {
    const el = $('sw-accent');
    el.innerHTML = '';
    this.sw(el, [...ACCENTS, ...unlockedAccents(this.p.campaign).filter(c => !ACCENTS.includes(c))], 'accent');
  }

  applyOp() {
    this.save();
    this.g.applyOperator();
    this.g.rebuildMenuAvatar();
    this.refreshOperator();
    this.updateChip();
  }

  refreshOperator() {
    const look = operatorColors(this.p.operator);
    for (const c of $('op-grid').children) c.classList.toggle('active', c.dataset.id === this.p.operator.preset);
    for (const b of $('sw-accent').children) b.classList.toggle('active', b.dataset.c === look.accent);
    for (const b of $('sw-armor').children) b.classList.toggle('active', b.dataset.c === look.armor);
    $('op-bio').innerHTML = `<b>${look.name}</b> — ${look.role}. ${look.bio}`;
  }

  updateChip() {
    const look = operatorColors(this.p.operator);
    $('chip-name').textContent = this.p.operator.name;
    $('chip-sub').textContent = `${look.name} · ${look.role}`;
    $('chip-badge').style.background = `linear-gradient(135deg, ${look.accent}, ${look.armor})`;
    $('hud-op').textContent = `${this.p.operator.name} · ${look.name}`;
  }

  // ------------------------------------------------------------ settings
  settingsSchema() {
    return [
      { k: 'sens', label: 'Sensitivity', type: 'range', exact: true, min: 0.1, max: 6, step: 0.01, fmt: v => v.toFixed(2), hint: v => `${(2.54 * 360 / (v * 0.022 * 800)).toFixed(1)} cm/360 @ 800 DPI` },
      { k: 'adsMult', label: 'ADS sensitivity ×', type: 'range', min: 0.3, max: 2, step: 0.01, fmt: v => v.toFixed(2) },
      { k: 'fov', label: 'Field of view (horizontal)', type: 'range', min: 80, max: 120, step: 1, fmt: v => `${v}°` },
      { k: 'volume', label: 'Master volume', type: 'range', min: 0, max: 1, step: 0.01, fmt: v => `${Math.round(v * 100)}%` },
      { k: 'crossStyle', label: 'Crosshair', type: 'select', options: [['cross', 'Cross'], ['crossdot', 'Cross + dot'], ['dot', 'Dot'], ['circle', 'Circle'], ['t', 'T-shape']] },
      { k: 'crossColor', label: 'Crosshair colour', type: 'color' },
      { k: 'crossSize', label: 'Crosshair size', type: 'range', min: 0.5, max: 2, step: 0.05, fmt: v => `${v.toFixed(2)}×` },
      { k: 'crossDynamic', label: 'Dynamic crosshair (shows spread)', type: 'toggle' },
      { k: 'adsToggle', label: 'Toggle ADS (instead of hold)', type: 'toggle' },
      { k: 'autoReload', label: 'Auto reload when empty', type: 'toggle' },
      { k: 'showFps', label: 'Show FPS', type: 'toggle' },
      { k: 'quality', label: 'Graphics quality', type: 'select', options: [['high', 'High (soft shadows, ambient occlusion, bloom, 2× res)'], ['medium', 'Medium (shadows, bloom, colour grade)'], ['low', 'Performance (no shadows or effects)']] },
    ];
  }

  buildSettings() {
    this.renderSettingsInto($('settings-form'), this.settingsSchema());
    const reset = h('button', 'btn-ghost small', 'Restore defaults');
    reset.addEventListener('click', () => {
      this.p.settings = structuredClone(DEFAULTS.settings);
      this.applySettings(); this.buildSettingsAgain();
    });
    $('settings-form').appendChild(reset);
    this.applySettings();
  }

  buildSettingsAgain() { $('settings-form').innerHTML = ''; this.buildSettings(); }

  renderSettingsInto(root, schema) {
    const S = this.p.settings;
    for (const f of schema) {
      const row = h('label', 'set-row');
      const lab = h('span', 'set-l', f.label);
      row.appendChild(lab);
      let input;
      const val = h('span', 'set-v');
      if (f.type === 'range') {
        input = h('input'); Object.assign(input, { type: 'range', min: f.min, max: f.max, step: f.step, value: S[f.k] });
        const upd = () => { val.textContent = f.fmt(+input.value); if (f.hint) lab.dataset.hint = f.hint(+input.value); };
        upd();
        input.addEventListener('input', () => { S[f.k] = +input.value; upd(); if (num) num.value = input.value; this.applySettings(); });
        let num = null;
        if (f.exact) {
          num = h('input', 'num-in'); Object.assign(num, { type: 'number', min: f.min, max: f.max, step: f.step, value: S[f.k] });
          num.addEventListener('change', () => {
            const v = Math.min(f.max, Math.max(f.min, +num.value || S[f.k]));
            num.value = input.value = S[f.k] = v; upd(); this.applySettings();
          });
        }
        row.append(input, num ?? val);
      } else if (f.type === 'select') {
        input = h('select', 'sel');
        for (const [v, l] of f.options) { const o = h('option', '', l); o.value = v; if (S[f.k] === v) o.selected = true; input.appendChild(o); }
        input.addEventListener('change', () => { S[f.k] = input.value; this.applySettings(); if (f.k === 'quality') this.g.applyQuality(); });
        row.append(input);
      } else if (f.type === 'color') {
        input = h('input'); Object.assign(input, { type: 'color', value: S[f.k] });
        input.addEventListener('input', () => { S[f.k] = input.value; this.applySettings(); });
        row.append(input);
      } else if (f.type === 'toggle') {
        input = h('input'); Object.assign(input, { type: 'checkbox', checked: !!S[f.k] }); input.className = 'tog';
        input.addEventListener('change', () => { S[f.k] = input.checked; this.applySettings(); });
        row.append(input);
      }
      root.appendChild(row);
    }
  }

  applySettings() {
    const S = this.p.settings;
    this.g.audio.setVolume(S.volume);
    this.g.onResize();
    if (this.g.hud) this.g.hud.applyCrosshair(S);
    const pv = $('ch-preview');
    pv.dataset.style = S.crossStyle;
    pv.style.setProperty('--ch-color', S.crossColor);
    pv.style.setProperty('--ch-scale', S.crossSize);
    pv.style.setProperty('--ch-gap', '4px');
    this.save();
  }

  // ------------------------------------------------------------ career
  buildCareer() {
    const T = this.p.totals;
    const acc = T.shots ? (T.hits / T.shots * 100).toFixed(1) + '%' : '—';
    $('career-totals').innerHTML = [
      ['Sessions', T.runs], ['Time trained', fmtTime(T.seconds)], ['Shots fired', T.shots.toLocaleString()],
      ['Accuracy', acc], ['Eliminations', T.kills], ['Headshots', T.headshots],
    ].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('');
    const bests = Object.entries(this.p.best).sort((a, b) => a[0].localeCompare(b[0]));
    $('career-best').innerHTML = bests.length ? bests.map(([key, b]) => {
      const [m, d, dur] = key.split(':');
      return `<div class="tr"><span>${MODES[m]?.name ?? m}</span><span>${DIFFICULTIES[d]?.label ?? d} · ${dur}s</span><span>${WEAPONS[b.weapon]?.name ?? ''}</span><b>${b.score.toLocaleString()}</b></div>`;
    }).join('') : '<div class="tr muted">Play a timed mode to set a record.</div>';
    const hist = this.p.history;
    $('career-history').innerHTML = hist.length ? hist.map(r => `<div class="tr"><span>${MODES[r.mode]?.name ?? r.mode}</span><span>${THEMES[r.map]?.name ?? 'Training Facility'} · ${DIFFICULTIES[r.diff]?.label ?? r.diff}</span><span>${r.acc}%</span><b>${r.score.toLocaleString()}</b></div>`).join('') : '<div class="tr muted">No sessions yet.</div>';
    const btn = $('btn-reset');
    btn.onclick = () => {
      if (!confirm('Reset all career stats and personal bests?')) return;
      this.p.best = {}; this.p.history = []; this.p.totals = structuredClone(DEFAULTS.totals);
      this.save(); this.buildCareer(); this.refreshPlay();
    };
  }

  // ------------------------------------------------------------ pause / results
  buildPauseResults() {
    $('btn-resume').addEventListener('click', () => this.g.resume());
    $('btn-restart').addEventListener('click', () => this.g.startRun());
    $('btn-finish').addEventListener('click', () => this.g.endRun());
    $('btn-quit').addEventListener('click', () => this.g.toMenu());
    $('btn-again').addEventListener('click', () => this.g.startRun());
    $('btn-menu').addEventListener('click', () => this.g.toMenu());
  }

  syncPause() {
    const root = $('pause-quick');
    root.innerHTML = '';
    const keys = ['sens', 'adsMult', 'fov', 'volume', 'crossStyle', 'crossColor'];
    this.renderSettingsInto(root, this.settingsSchema().filter(f => keys.includes(f.k)));
  }

  showResults(r) {
    $('res-mode').textContent = r.mission ? `${r.mission.def.title} · ${REGIONS[r.mission.def.region].name}` : `${r.mode.name} · ${r.diff.label} · ${r.map}${r.timed ? '' : ' · Free'}`;
    $('res-score').textContent = r.score.toLocaleString();
    $('res-best').classList.toggle('hidden', !r.isBest);
    const d = r.score - r.prevBest;
    $('res-delta').textContent = r.timed && r.prevBest ? `${d >= 0 ? '+' : '−'}${Math.abs(d).toLocaleString()} vs PB` : '';
    $('res-delta').classList.toggle('up', d >= 0);
    const rows = [
      ['Accuracy', r.acc.toFixed(1) + '%'],
      ['Hits / shots', `${r.hits} / ${r.shots}`],
      ['Hits per second', r.hps.toFixed(2)],
      ['Best streak', r.bestStreak],
      ['Headshot hits', r.headshots],
      ['Previous best', r.timed ? (r.prevBest ? r.prevBest.toLocaleString() : '—') : 'n/a'],
      ...Object.entries(r.extra),
    ];
    $('res-grid').innerHTML = rows.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('');
    this.renderMissionResult(r.mission);
    $('results').classList.remove('hidden');
  }

  renderMissionResult(mr) {
    const box = $('res-mission');
    box.classList.toggle('hidden', !mr);
    $('res-title').textContent = mr ? (mr.result.cleared ? 'Mission complete' : 'Mission failed') : 'Session complete';
    $('btn-again').firstChild.textContent = mr ? 'Retry mission ' : 'Play again ';
    if (!mr) return;
    const { result, reward, def } = mr;
    const objs = result.objectives.map(o => `<li class="${o.met ? 'met' : ''}">${o.met ? '✓' : '✗'} ${esc(o.label)}</li>`).join('');
    const got = [reward.xp && `+${reward.xp} XP`, reward.marks && `+${reward.marks} marks`, ...reward.unlocks.map(unlockLabel)].filter(Boolean);
    const debrief = result.cleared ? def.debrief.map(([who, text]) => `<p class="line"><b>${esc(CHARACTERS[who]?.name ?? who)}</b> ${esc(text)}</p>`).join('') : '';
    const end = result.cleared && def.finale ? '<p class="part-end">Part 1 complete. Part 2 opens in the Verdant Breach.</p>' : '';
    box.innerHTML = `<div class="res-stars">${'★'.repeat(result.stars)}${'☆'.repeat(result.objectives.length - result.stars)}</div>
      <ul class="objectives">${objs}</ul>${got.length ? `<div class="res-rewards">${esc(got.join(' · '))}</div>` : ''}${debrief}${end}`;
  }

  // ------------------------------------------------------------ drag-rotate avatar
  bindDrag() {
    const c = $('c');
    let lx = 0;
    c.addEventListener('pointerdown', (e) => { if (this.g.state !== 'menu') return; this.g.dragging = true; lx = e.clientX; });
    window.addEventListener('pointermove', (e) => { if (!this.g.dragging) return; this.g.avatarSpin += (e.clientX - lx) * 0.006; lx = e.clientX; });
    window.addEventListener('pointerup', () => { this.g.dragging = false; });
  }
}
