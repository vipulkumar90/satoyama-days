# Satoyama Days

A cozy 8-bit farming game set in a Japanese mountain village. Grow vegetables, fruit and flowers, befriend a shiba, a cat or a bear cub, tame wild tanuki and foxes, turn your harvest into pickles, jam, dishes and bouquets, and make your own character. No fail states, no stress.

![Farm on a phone](docs/screenshots/phone-farm.png)
![Farm on desktop](docs/screenshots/pc-farm.png)
![Character creator](docs/screenshots/creator.png)

**Live:** https://satoyama-days.career-bloom.workers.dev  ·  English and 日本語 (follows your browser language; toggle on the title screen or pause menu).

## Play
- **Move:** WASD / arrows, or the on-screen pad on phones. **Act:** Space / E / Enter, or the A button. **Bag:** B. **Menu:** Esc.
- Till the field, plant seeds from your bag, water daily; crops grow overnight. Sleep at the house door to start the next day.
- Ship crops through the box by the house; gold arrives at dawn. Visit the seed stall, kitchen, flower stand and the shrine (seasonal festivals).
- Pet animals once a day, feed them, and watch affection grow through five phases (they follow you, bring gifts, even water your crops).
- Wild animals: bring a vegetable or fruit and tap in time to the shrinking ring (3 hits to befriend).
- **Players and saves:** several players per device, each with an autosave (every dawn, every minute, and when the tab is hidden) and 3 manual slots.

## Run locally
```sh
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build
```

## Tech
Vite, React, TypeScript (strict), Canvas 2D procedural pixel art and WebAudio music (no asset files), Vitest. Hosted on Cloudflare Workers static assets (`npm run build && npx wrangler deploy`). Game rules are pure TypeScript in `src/game` and `src/data`; saves go through a pluggable key-value store (`localStorage`, or the OpenGame SDK storage when hosted in OpenGame Studio).

All art, names and text are original.
