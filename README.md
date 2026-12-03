<img src="assets/icon.svg" width="64" height="64" alt="">

# KRILLIAD — The Endless Dive

An ad-free, infinite web tribute to [krillion.io](https://krillion.io/), built with **Vite + React 19 + TypeScript** for zero-backend static GitHub Pages deployment.

See [GAME_DESIGN.md](GAME_DESIGN.md) for the full Game Design Document, state machine, audio specification, and rendering architecture.

## Highlights

- **741 Prompts (247 Handcrafted + 494 Procedural)** across everyday life, pop culture, movies, video games, music, food, animals, geography, science, myth, and history — all verified across all 6 rarity tiers (`Plankton` → `One in a Krillion`).
- **Built-in Client-Side Autocorrect Engine** — Instant (`<1ms`), zero-backend matching for every player out of the box: keyboard-weighted Damerau-Levenshtein, 3-vowel-class Double-Metaphone-Plus + consonant skeletons (English + Italian/Greek/Spanish/German borrowed terms), number-word/conjunction/qualifier normalization, short-word transposition/doubled-letter/prefix tolerance, and strict anti-hijack guards.
- **1:1 Retro Pixel Visuals & Web Audio** — 32×32 handcrafted pixel tier icons & 7 unlockable mascot buddies (plus gilded variants), procedural stepped pixel sun, cloud banks, trawler, 4-zone parallax abyssal strata, and 14+ synthesized Web Audio cues.

## Modes

- **Endless Dives (`∞ Classic`)** — Unlimited numbered 7-round dives (`#1, #2, #3...` + Shuffle), Dive Log grid, and full answer sheet reveals.
- **Infinite Abyss (`∞∞ Marathon`)** — Unlimited consecutive rounds past `7,000m` into procedural deep-mantle ocean milestones with no round cap.
- **Daily Dive (`↓ Daily #N`)** — Deterministic daily 7-prompt dives seeded by calendar date + Archive Calendar.

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## GitHub Pages Deployment

The included workflow at [.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds and publishes `dist/` automatically to GitHub Pages on every push to `main`.
