# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Render pipeline with three graphics tiers (High, Medium, Performance). High and Medium render in HDR with bloom on lights, neon and muzzle flashes, and High adds a vignette and film grain.
- Image-based lighting for every map, built from its sky, so metal, glass and wet surfaces reflect the scene.
- Normal maps generated from the painted textures on floors, walls and cover.
- Ground-truth ambient occlusion (GTAO) on High, shading corners, cover bases and contact points in the world but not the viewmodel.
- A colour grade shader (lift, tint, contrast, saturation, vignette) with a look tuned for each map, on Medium and High.
- Story mode, **Part 1: The Crossing**. A Story tab with a world map of five regions, eight missions with briefings, debriefs and three objectives each, stars, XP and rank, marks, character files and unlockable operator accent colours. Story data lives in `js/content/`, one file per part.
- Tests for the story data, campaign rules and save migration, run in CI with `node --test`.
- Powers, unlocked in the story. **Event Horizon** (`E`) throws a singularity that collapses on every target in its pull, with a screen-space gravitational lensing shader on Medium and High. **Null Sovereign** (`X`) charges from hits and opens a void field for 6 s that slows everything outside it and adds 30% damage, with a lattice dome shader and a violet colour drain in the grade.
- The **VL-3 Marrow** marksman rifle, a story unlock.
- Weapon finishes bought with marks in the Loadout tab, plus the Voidglass finish for finishing Part 1.
- Saves made before a reward existed receive it for missions already cleared.

### Changed
- The game is now **VOIDLINE**. The training modes stay under a Training tab.
- Saves are stored as profile v2. An AIMFORGE save is carried over on first load.

### Fixed
- A saved profile that names a mode, map, weapon, operator or quality the game doesn't know no longer crashes the next run; each falls back to its default.
- A save can no longer set `__proto__` on the profile.

## [0.1.0] - 2026-11-05

### Added
- First-person 3D aim trainer running in the browser, with three.js vendored and no build step.
- Five guns, five animated knives and four operators.
- Five training modes, including Gridshot, Reflex Flick, Smooth Tracking and Bot Duel.
- Six themed maps.
- Settings with typed sensitivity, personal bests and score difference on results.
- Pause menu with R (restart) and Q (quit) shortcuts.
- Trailer, short README demo GIF, MIT license, contributing guide, issue forms and CI.

[Unreleased]: https://github.com/apurvamukherjee/aim-forge/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/apurvamukherjee/aim-forge/releases/tag/v0.1.0
