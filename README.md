# VOIDLINE

A first-person story shooter that runs in your browser, with nothing to install. A city is split by a tear in space. You run packages across the line for the Kestrel Syndicate, until the run your own sibling planned sells you to the Wardens. **Part 1, The Crossing**, has eight missions across five regions of the world map; later parts are added as data.

```bash
git clone https://github.com/apurvamukherjee/voidline && cd voidline && python3 -m http.server 8000
```

VOIDLINE is built on the engine of [AIMFORGE](https://github.com/apurvamukherjee/aim-forge), and its training modes are still in the game under **Training**. The trailer, screenshots and logo below are from AIMFORGE.

![Demo: a few seconds of Gridshot](docs/media/demo.gif)

[![CI](https://github.com/apurvamukherjee/voidline/actions/workflows/ci.yml/badge.svg)](https://github.com/apurvamukherjee/voidline/actions/workflows/ci.yml) · [Trailer](#trailer) · [Run it](#run-it) · [Controls](#controls) · [Contributing](CONTRIBUTING.md) · [MIT License](LICENSE)

<img src="docs/media/banner.png" alt="AIMFORGE: first-person 3D aim trainer, by Apurva" width="100%">

Five guns, five animated knives, four operators, five training modes and **six themed maps**. Every model, texture and sound is generated in code. The full 66-second [trailer](docs/media/aimforge-trailer.mp4) has its original soundtrack and subtitles (burned in, plus a selectable English track and [.srt](docs/media/aimforge-trailer.srt)).

---

## Trailer

A 66-second cinematic rendered frame by frame from the real game, with an **original synthwave soundtrack** (synthesized in code for this project) and **subtitles**. The subtitles are burned in, and there's also a selectable English track plus a separate [`.srt`](docs/media/aimforge-trailer.srt).

| | |
| --- | --- |
| ▶ **Watch / download** | [aimforge-trailer.mp4](docs/media/aimforge-trailer.mp4) (1280×720, H.264 + AAC, 8 MB) · [direct download](https://github.com/apurvamukherjee/voidline/raw/main/docs/media/aimforge-trailer.mp4) |
| 0:00 | Loading screen |
| 0:01 | Main menu: operator on the 3D stage |
| 0:05 | Operators: Ronin, Nova, Moss, Specter |
| 0:10 | Loadout: guns, then knives on the display stand |
| 0:20 | Gridshot with the VK-4 Vanguard |
| 0:26 | Bot Duel (Hard): headshots and kill feed |
| 0:32 | Reflex Flick through the LR-50 scope |
| 0:37 | Smooth Tracking with the K-7 Hornet |
| 0:41 | Knife inspects: Balisong, Karambit, Dagger, Bowie, Tanto, then slash and stab |
| 0:58 | Results and the end card |

---

## Maps

Six themed maps share one arena footprint and cover layout, so scores compare fairly across them. Each map has its own sky (sun or moon, painted skyline), lighting, fog, floor and wall surfaces, cover pieces, props and weather. Pick one in the **Play** tab.

| | | |
| :---: | :---: | :---: |
| ![Training Facility](docs/media/screenshots/map-range.jpg) **Training Facility**<br><sub>Night · floodlit range · starfield</sub> | ![Sunscorch](docs/media/screenshots/map-sunscorch.jpg) **Sunscorch**<br><sub>Desert outpost · low sunset sun · drifting dust · palms and adobe towers</sub> | ![Frostbite](docs/media/screenshots/map-frostbite.jpg) **Frostbite**<br><sub>Arctic station · snowfall · pines, drifts and a radar mast</sub> |
| ![Neon District](docs/media/screenshots/map-neon.jpg) **Neon District**<br><sub>Rooftop city at night · rain · billboards, puddles, coloured light</sub> | ![Overgrowth](docs/media/screenshots/map-overgrowth.jpg) **Overgrowth**<br><sub>Jungle temple ruins · fireflies · vines, ferns and broken pillars</sub> | ![Rust Yard](docs/media/screenshots/map-rustyard.jpg) **Rust Yard**<br><sub>Container port at dusk · gantry cranes, stacked containers, oil drums</sub> |

---

## Animations

![Staged rifle reload: reach, magazine out, fresh magazine, rack](docs/media/screenshots/reload-sequence.jpg)
![Pistol magazine, shotgun shell loading, knife draw flourish](docs/media/screenshots/reload-knife.jpg)

- **Staged reloads:** the gun rolls to show its underside, the support hand travels to the magazine and pulls it out (it tumbles away), then a fresh magazine rides up with the hand and the gun is racked. The pistol slide snaps back, the rifle jolts and the sniper cycles its bolt. The shotgun's support hand feeds a visible shell into the loading port for every round.
- **Instant knife flourish:** switching to your knife (`3`, `Q` or the wheel) plays its signature flourish immediately. You can attack straight away, and the attack cancels it.
- **Looping inspect:** `F` starts an inspect that loops until you press `F` again, fire, aim, reload or swap. It works for every gun and knife, and an on-screen hint shows while it's running.

---

## Screenshots

| Main menu | Loadout |
| :---: | :---: |
| ![Main menu with the operator on a 3D stage](docs/media/screenshots/menu.jpg) | ![Loadout tab with the LR-50 Longbow on the display stand](docs/media/screenshots/loadout.jpg) |
| **Operators** | **Knife showcase** |
| ![Operator tab with Ronin selected; the accent colour retints the UI](docs/media/screenshots/operator.jpg) | ![Butterfly knife on the display stand mid-flip](docs/media/screenshots/knife-showcase.jpg) |

| Gridshot | Bot Duel |
| :---: | :---: |
| ![Gridshot gameplay with the VK-4 Vanguard](docs/media/screenshots/gridshot.jpg) | ![Bot Duel: kill feed and damage numbers](docs/media/screenshots/bots.jpg) |
| **Sniper scope** | **Smooth Tracking** |
| ![LR-50 Longbow 4.5x scope in Reflex Flick](docs/media/screenshots/sniper-scope.jpg) | ![Tracking mode with the K-7 Hornet SMG](docs/media/screenshots/tracking.jpg) |

| Balisong inspect | Karambit inspect | Bowie inspect |
| :---: | :---: | :---: |
| ![Butterfly knife inspect](docs/media/screenshots/knife-butterfly.jpg) | ![Karambit ring spin](docs/media/screenshots/knife-karambit.jpg) | ![Bowie blade roll](docs/media/screenshots/knife-bowie.jpg) |

| Loading | Results | Settings | Career |
| :---: | :---: | :---: | :---: |
| ![Loading screen](docs/media/screenshots/loading.jpg) | ![Results screen](docs/media/screenshots/results.jpg) | ![Settings](docs/media/screenshots/settings.jpg) | ![Career stats](docs/media/screenshots/career.jpg) |

---

## Run it

VOIDLINE is a static site. It uses ES modules, so it must be **served over HTTP**: double-clicking `index.html` won't work.

1. [Download the zip](https://github.com/apurvamukherjee/voidline/archive/refs/heads/main.zip) and unzip it, or clone the repo.
2. Start any static server in the folder:

   ```bash
   python3 -m http.server 8000
   ```

   (`npx serve` works too.)
3. Open <http://localhost:8000>, pick a mission in **Story** and press **Start**.

**GitHub Pages:** go to *Settings → Pages → Deploy from branch → `main` / root*. Three.js is vendored in `vendor/`, so nothing is fetched from a CDN. The only network request is for Google Fonts, and the game falls back to system fonts without it.

Requirements: a desktop browser with WebGL 2, a mouse and a keyboard. On touch devices the menu shows a warning.

---

## What's in it (current state)

### Story (Part 1: The Crossing)
- **World map:** five regions, each one of the existing maps (Kestrel Yard, the Glass Flats, Warden Block Nine, Coldwater Relay, Kestrel Spire). Regions open as the story moves; the Verdant Breach is held for Part 2.
- **Missions:** eight, each a training mode with its own difficulty, length and three objectives. The first objective clears the mission, and every objective met is a star.
- **Briefings and debriefs:** short scenes with the cast before and after each mission.
- **Progress:** XP and rank, marks for clears and new stars, character files that open as you go, and new operator accent colours.
- **Powers** (story unlocks, usable in every mode):
  - **Event Horizon** (`E`, mission 4): throws a singularity to where you aim. It bends the light around it, then collapses and hits every target inside its pull. 14 s cooldown.
  - **Null Sovereign** (`X`, mission 6): charged by landing hits. A void field opens around you for 6 s; everything outside moves at 40% speed and your hits deal 30% more damage.
- **Armory:** the **VL-3 Marrow** marksman rifle unlocks at mission 5. Marks buy weapon finishes (Graphite, Tidewater, Ember Line, Glasswork) in the Loadout tab, and the finale awards the Voidglass finish.
- Story data lives in `js/content/`, one file per part, so a new part is a new data file.

### Screens
- **Loading screen:** staged loader (renderer → arena → weapons → operator → bots → shader compile) with a progress bar and tips.
- **Main menu:** live 3D stage with your operator holding the selected primary (drag to rotate). Tabs: **Story · Training · Loadout · Operator · Settings · Career**.
- **In-game HUD:** score, timer, accuracy, mode stats, ammo, weapon slots, reload bar, kill feed, floating damage numbers (gold for headshots), hitmarkers, a dynamic crosshair that shows spread, and a 3-2-1 countdown.
- **Pause** (`Esc`): resume, restart, finish, quit, plus quick settings. **Results:** score, accuracy, hits per second, best streak, mode-specific stats and a personal-best badge.

### Weapons

| Slot | Weapon | Type | Notes |
| --- | --- | --- | --- |
| 1 | **VK-4 Vanguard** | Assault rifle | 660 RPM, 1.5× red dot, controllable climb |
| 1 | **K-7 Hornet** | SMG | 900 RPM, suppressed, holo sight, damage falloff |
| 1 | **LR-50 Longbow** | Bolt-action sniper | 4.5× scope overlay, one-shot headshots, bolt-cycle animation |
| 1 | **SG-12 Breaker** | Pump shotgun | 9 pellets, shell-by-shell reload you can interrupt, pump animation |
| 1 | **VL-3 Marrow** | Marksman rifle | Story unlock (mission 5). Semi-auto, 2.5× optic, 58 damage |
| 2 | **P-9 Viper** | Pistol | Fast draw, slide-kick animation |

Each gun has its own damage, headshot multiplier, fire rate, magazine, reload time, spread and bloom, recoil, ADS zoom and time, equip time and move speed. You see first-person arms (in your operator's colours) with sway, bob, recoil kick, reload and equip animations, muzzle flash, tracers, bullet holes and sparks. Vertical recoil climbs while you spray, and pulling the mouse down cancels it.

### Knives (slot 3)

| Knife | Inspect animation (`F`) |
| --- | --- |
| **Moth Balisong** (butterfly) | Handles fan open and shut while the knife spins; flips open on draw |
| **Talon Karambit** | Spins around the finger ring |
| **Kestrel Dagger** | Tossed into the air and caught |
| **Ridgeback Bowie** | Rolled over to show both faces of the blade |
| **Shinobi Tanto** | Flipped into reverse grip and back |

Switching to the knife plays its flourish instantly, and `F` loops the inspect until you press it again. `LMB` does an alternating slash, `RMB` a heavy stab. Knife hits register on bots, plates and targets, and you move faster with a knife out. In the Loadout tab, the display stand plays each knife's inspect on loop.

### Operators
**Specter** (Recon), **Ronin** (Assault), **Nova** (Support) and **Moss** (Marksman), each with a different helmet and gear. Set a callsign plus accent and armor colours. The accent colour also tints the UI, the arena neon and your first-person sleeves.

### Training modes
| Mode | Goal |
| --- | --- |
| **Gridshot** | Three targets on a grid at all times; speed and streak bonuses |
| **Reflex Flick** | One target anywhere in view that vanishes fast; measures reaction time |
| **Smooth Tracking** | Keep the crosshair on a strafing orb; scored by time on target |
| **Bot Duel** | Humanoid bots strafing side to side, with head hitboxes; tracks time-to-kill (Hard spawns two) |
| **Free Range** | No timer: steel plates at 10/25/50 m, static dummies and a moving bot |

Timed modes offer **Easy / Normal / Hard** (target size, speed and lifetime) and **30 / 60 / 90 s**, and every mode can be played on any of the six maps.

### Settings and progress
- CS-scale sensitivity (cm/360 at 800 DPI is shown), ADS multiplier, horizontal FOV, crosshair style (cross, cross + dot, dot, circle, T), colour and size, dynamic crosshair, hold or toggle ADS, auto-reload, FPS counter, graphics quality (High: soft shadows, ambient occlusion, bloom, colour grade and film grain; Medium: shadows, bloom and colour grade; Performance: none of these).
- **Career:** personal bests per mode, difficulty and duration, the last 15 sessions, and lifetime totals (shots, accuracy, kills, headshots, time trained). Everything is saved in `localStorage`. An AIMFORGE save is carried over the first time VOIDLINE loads, and any id the game no longer knows falls back to its default.

---

## Controls

| Input | Action |
| --- | --- |
| Mouse | Aim |
| `LMB` | Fire · knife slash |
| `RMB` | Aim down sights · knife stab |
| `W` `A` `S` `D` | Move |
| `Shift` / `Ctrl` / `Space` | Sprint / crouch / jump |
| `R` | Reload |
| `1` `2` `3` | Primary / secondary / knife |
| `Q`, mouse wheel | Last weapon, cycle weapons |
| `F` | Inspect: loops until pressed again |
| `E` | Event Horizon (once unlocked) |
| `X` | Null Sovereign (once unlocked and charged) |
| `Esc` | Pause |

---

## Project layout

```
index.html        screens: loading, menu, HUD, pause, results
styles.css        UI theme (accent colour driven by the operator)
js/main.js        game loop, player controller, shooting, melee, game flow
js/weapons.js     gun stats, procedural gun models, first-person viewmodel and animations
js/knives.js      knife stats, models and signature inspect animations
js/avatar.js      operator and training-bot character builder
js/world.js       arena builder (walls, cover, branding) and menu stage
js/maps.js        the six map themes: skies, surfaces, props, weather
js/modes.js       training modes, targets, bots, difficulty
js/effects.js     tracers, bullet holes, sparks, muzzle light
js/hud.js         in-game HUD
js/ui.js          menu tabs, story map and briefings, loadout, operator, settings, career, pause, results
js/audio.js       synthesized WebAudio sound effects
js/storage.js     saved profile v2 (settings, loadout, bests, history, campaign), migration and validation
js/campaign.js    story rules: mission unlocks, objectives, stars, rewards, rank
js/armory.js      powers, weapon finishes and story weapons: data and unlock rules
js/powers.js      Event Horizon and Null Sovereign in a run: state, meshes and shaders
js/content/       story data, one file per part (part1.js: The Crossing)
js/render.js      render pipeline: quality tiers, HDR post-processing, sky lighting, lensing and void grade
vendor/           three.js r160 and its post-processing addons (MIT)
docs/media/       trailer (MP4 + subtitles + GIF), screenshots, README banner
assets/           logo (SVG), icons, link-preview image
favicon.svg/.ico  tab icons; site.webmanifest for install / home screen
```

## Logo and brand assets

<img src="assets/logo/aimforge-mark.svg" alt="AIMFORGE mark" width="120" align="right">

The mark is a red hexagonal badge holding a gapped reticle, an **A**-shaped sight chevron with a white-hot core, and forge sparks. It appears on the loading screen, in the menu bar, as the browser-tab icon, as the home-screen and app icon, in link previews, and on the arena's back wall.

| File | Use |
| --- | --- |
| [`assets/logo/aimforge-mark.svg`](assets/logo/aimforge-mark.svg) | Full mark (vector, any size) |
| [`assets/logo/aimforge-icon.svg`](assets/logo/aimforge-icon.svg), [`favicon.svg`](favicon.svg) | Simplified mark that stays legible at 16 px |
| [`favicon.ico`](favicon.ico), `assets/icons/favicon-{16,32,48}.png` | Tab icon fallbacks |
| [`assets/icons/apple-touch-icon.png`](assets/icons/apple-touch-icon.png) | iOS home screen (180 px) |
| `assets/icons/icon-{192,512}.png`, `icon-maskable-512.png` | Web-app manifest ([`site.webmanifest`](site.webmanifest)) |
| [`assets/og-image.png`](assets/og-image.png) | Link-preview card (1200×630, Open Graph and Twitter) |
| [`docs/media/banner.png`](docs/media/banner.png) | README banner |

## Credits

- Created by **Apurva Mukherjee**.
- Built with [three.js](https://threejs.org) (MIT, vendored).
- UI fonts: [Oxanium](https://fonts.google.com/specimen/Oxanium) and [Rajdhani](https://fonts.google.com/specimen/Rajdhani) (SIL OFL) via Google Fonts.
- The trailer soundtrack is an original piece, synthesized with numpy for this project. The trailer was rendered frame by frame from the actual game in headless Chromium, then encoded with ffmpeg; subtitles are set in Oxanium.
