<img src="assets/icon.svg" width="64" height="64" alt="">

# KRILLIAD — The Endless Dive

An ad-free, infinite web tribute to [krillion.io](https://krillion.io/), built with **Vite + React 19 + TypeScript** for zero-backend static GitHub Pages deployment.

See [GAME_DESIGN.md](GAME_DESIGN.md) for the full Game Design Document, state machine, audio specification, and rendering architecture.

## Highlights

- **747 Prompts Organized Across 12 Clean Categories** (`Food & Drink`, `Animals`, `Nature & Space`, `Science`, `Geography`, `Movies & TV`, `Music`, `Games`, `Sports`, `History & Myth`, `Arts & Literature`, `Everyday & Brands`) — 247 deeply expanded handcrafted prompts + 500 procedural prompts backed by 380+ wild animals, 197 world capitals, 194 countries, 118 elements, and 50 U.S. states.
- **Built-In Two-Speed Autocorrect Engine** — Instant (`<1ms`), zero-setup client-side matching for every player: keyboard-staggered Damerau-Levenshtein, 3-vowel-class Double-Metaphone-Plus + consonant skeletons (English + borrowed Italian/Greek/Spanish/German terms), unique surname & multi-word sub-phrase matching (`picasso`, `van gogh`, `elm street`), number/conjunction/qualifier normalization, and anti-hijack guards. High-certainty typos auto-lock smoothly while borderline guesses show a one-tap confirmation pill.
- **100% Optional Advanced Kev Integration** — Tucked inside **Settings → Advanced (Optional)** for power users who want to connect their own [Kev](https://github.com/jaredpalmer/kev) `/v1/systemone` server for AI judging of off-chart answers (completely off by default).
- **Effortless Unlimited Play** — One-click `NEXT DIVE ▶` & `Enter` shortcut right at the top of Results, intro `◀ / ▶` dive steppers, mid-dive `NEW DIVE ⏭` skip, and instant 12-category dives in the Dive Log.

## Modes

- **Endless Dives (`∞ Classic`)** — Unlimited numbered 7-round dives (`#1, #2, #3...`), Shuffle, 12 Category Dives, Dive Log grid, and full answer sheet reveals.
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
