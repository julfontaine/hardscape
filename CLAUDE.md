# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

HardScape: a neon sci-fi tower defense (EN/FR, 6 chapters × 5 levels, 10 waves each, boss on wave 10). The **entire game is one file, `index.html`** — CSS, markup and one big script block. No build step, no dependencies at runtime (only Google Fonts, with system fallback). Open it straight from disk.

## Commands

```bash
npm test                                   # Playwright suite (tests/game.spec.js), Chromium
npx playwright test -g "Overcharge"        # single test by name
npx playwright show-report                 # HTML report of the last run
Play.bat                                   # open the game in Chrome/Edge with #stats
```

Python is only used for playtesting tools: run it as `py -3.13` (the bare `python` command is the Microsoft Store stub). CatBoost is installed there.

## Where the game comes from — read before editing

The game is authored as a claude.ai artifact ("HardScape", slug `8f979173-0583-4a8f-bba7-545f9fc3a5c9`) and the owner keeps editing it there. This repo's `index.html` = latest artifact version **plus local bug fixes** that are not in the artifact (see `git log`). When syncing:

1. Download the artifact (`read_file` with `paths`), diff it against the last synced copy in `_backup/`.
2. Reapply the local fixes on top of the new version, commit as a "Sync claude.ai update" commit.
3. Ask before pushing to GitHub (`origin`, private) or republishing the public artifact.

`_backup/` (untouched artifact downloads) and `_old-stone-version/` (an unrelated earlier prototype — not this game) are git-ignored; don't treat them as source.

## Architecture of `index.html`

Everything lives in one `<script>` wrapped in a block `{ … }`, so top-level `const`/`let` are **not** globals. Sections are marked with French headers `// ---------- Name ----------`; search for these rather than relying on line numbers:

- **Données** — all game data as tables: `TT` (towers), `ET` (enemies, with `res` resistance multipliers keyed by tower id, `armor`, `split`, `regen`, `noslow`), `LV` (30 levels: path waypoints on a 20×12 grid of 48 px tiles, `hp` multiplier, starting `gold`, chapter `ch`, featured enemies `f`), `EVO` (two evolutions per tower at max level 5), `SK` (talents bought with stars), and `I18N` (`en`/`fr`). Internal ids are the old French/nature names (`luciole`=Pulsar, `spore`=Plasma Mortar, `givre`=Cryo Node, `ronce`=Viral Injector, `rayon`=Laser, `orage`=Tesla Coil, `aurore`=Amplifier; `ombre`=Glitch, `roi`=boss…). `applyLang()` overwrites the display `name`/`desc` fields from `I18N`, so edit text in `I18N`, not in `TT`/`ET`.
- **Réglages / Sauvegarde** — `SET` (settings, `localStorage['hardscape-settings']`), three save slots (`hardscape-slots`, `lueurs-meta[-i]`) holding `M` = meta progress (`win`, `st` stars per level, `r` talent ranks, `best`, `xp`).
- **Tableau** — `buildLevel(n)` turns waypoints into `paths`/`pathSet`, decor, background (`renderBG`) and waves (`makeWaves` for levels 0–4, `makeWavesC` for chapter levels).
- **État** — `reset()` creates `S`, the whole run state (gold, lives, `en` enemies, `tw` towers, `shots`, `fx`, wave queue, flags `started/active/paused/over`).
- **Logique** — `update(dt)` is the simulation; `hurt(e, dm, src, silent, pierce)` applies resistances (`ET[k].res[src]`), armor, Cryo "brittle" bonus, kills, gold and Botnet splitting. Stats go through `stat(t, key)` = base × level × talents (`B(id)`) × Amplifier buff. Damage types are tower ids; armor is pierced by `rayon`, poison (`'psn'`) or the explicit `pierce` flag.
- **Dessin / Caméra du boss** — canvas rendering; `KC` is the boss kill-cam (slow-motion + zoom) which also defers `end(true)` until it finishes.
- **Interface / Écrans / Menu** — DOM UI: side panel (`ui()` re-renders it), overlay `ov()`, hub (`showTal`: Levels / Talents / Options tabs), title screen with save slots, pause menu, key rebinding.
- **Démarrage / main loop** — `loop()` runs `update` `S.speed*2` times per frame (×1 is already 2 sim steps), or `dt*kcScale()` during the kill-cam.
- **Télémétrie (`TM`, exposed as `window.TMH`) + Tableau de bord (`STX`)** — every run with ≥1 wave is logged to `localStorage['hardscape-runs']`, and to the artifact's shared DB via `window.claude` when running on claude.ai as owner. `STX` is the French-only stats dashboard. The **📊 Stats** title button shows only for the artifact owner on claude.ai, or locally with `#stats` in the URL (or `localStorage['hardscape-dev']='1'`).

## Testing hooks

`window.__td` exposes internals for tests: `S()`, `M()`, `update`, `startWave`, `buildLevel`, `reset`, `go`, `place`, `canBuild`, `costOf`, `stat`, `pathSet()`, `towersOf`, `TT`, `LV`, `EVO`, `end`. Tests drive the simulation directly (e.g. `buildLevel(0); reset(); go();` then loop `update(0.02)`) instead of waiting in real time; the launch intro must be skipped by clicking `#inGo` then `#inSkip`.

**Playtests (playing whole games to judge balance/difficulty) must use a CatBoost-driven player** to choose tower placement/upgrades — the owner's explicit rule. Plain functional checks stay in the Playwright suite.
