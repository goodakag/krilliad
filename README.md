<img src="assets/icon.svg" width="64" height="64" alt="">

# KRILLIAD

A pixel-art word game about going deep (or high). Each round shows a prompt like *Name a desert animal*. You get 25 seconds to type one answer. The more obscure your answer, the further you plunge. Seven rounds make a dive.

Built with **Vite + React 19 + TypeScript**. It is fully static, with no backend and no ads, so it can be hosted on GitHub Pages.

See [GAME_DESIGN.md](GAME_DESIGN.md) for the state machine, tiers, rendering layers and audio cues. See [IMPROVEMENTS.md](IMPROVEMENTS.md) for the 100-item improvement plan and what is finished.

## Modes

- **Endless dives**: unlimited numbered 7-round dives. Opening the tab drops you into a random dive you haven't played, and `?dive=N` links to a specific one. **NEW DIVE** is one click (or Enter) from any landing.
- **Infinite Abyss**: rounds with no cap, past the 7,000m trench and on into the mantle.
- **Daily dive**: one shared dive per day. It uses the same day numbering as the daily Krillion (#1 = 16 July 2026) and resets at midnight US Eastern. An archive calendar replays past days.
- **Daillirk**: the mirror mode. Basic answers float *higher*, and you rise from a meadow in a hot-air balloon, up through the cloud deck, the dusk band and the stratosphere toward orbit. The jackpot is saved for a perfect 7-for-7 climb.

## Answers and scoring

- **About 107,000 accepted answers** across 247 curated and 594 generated prompts in 12 categories.
- **Unified tagged lexicon** in `src/data/lexicon/`: about 1,700 animals, 4,130 foods and drinks, 719 plants, 2,222 objects and 599 jobs, one line each, in the format `name|aliases|tags|popularity`. Prompts pull every entry whose tags match, and popularity sets the depth tier. See [FORMAT.md](src/data/lexicon/FORMAT.md).
- **Forgiving autocorrect**: keyboard-aware edit distance, phonetic keys, alias and sub-phrase matching, and a typo budget that scales with word length. Clear typos (`squirel`, `chipmonk`, `teh wire`) lock in instantly. Guards stop a bare `squirrel` from being read as *Rock squirrel*.
- **Instant submit**: an optional encyclopedia lookup starts while you type. Pressing Enter almost never waits, and there is no scanning state.
- **One in a Krilliad stays rare**: 1–3 answers per prompt at most. Encyclopedia-only finds top out at Deep Cut.
- **Optional AI judge (Kev)**: off by default. It lives under Settings → Advanced and takes your own OpenRouter, OpenAI or Gemini key.

## Accessibility and comfort

Reduced motion, low-power mode, a high-contrast / colorblind palette, an option to confirm every autocorrect, a mute toggle and full keyboard play.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm test
npm run build
```

## Deployment

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds `dist/` and publishes it to GitHub Pages on every push to `main`.
