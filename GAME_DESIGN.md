# KRILLIAD — Game Design Document

**KRILLIAD** is an original, ad-free, endless pixel-art word game in the depth-dive genre, built with **Vite + React 19 + TypeScript** for static hosting on **GitHub Pages**. Its art, audio and prompt bank are its own.

---

## 1. Core Concept & Gameplay Loop

Players dive from the ocean surface (`0m`) toward the trench floor (`7,000m`, and endlessly deeper in Infinite Abyss mode) across open-ended category trivia prompts. On each prompt, players have **25 seconds** to name **one valid answer**:

- **Obvious answers** float near the surface (`+10` to `+15` pts).
- **Rare and obscure answers** plunge dramatically deeper (`+60` to `+100` pts).
- **Every 1 point sinks you 10 metres** (`depth += score * 10`).

```mermaid
stateDiagram-v2
    [*] --> Intro: "Surface (-45m camera)"
    Intro --> Preview: "Click BEGIN DESCENT (play begin SFX)"
    Preview --> Answering: "3s camera descent to round depth"
    Answering --> CorrectionPrompt: "Fuzzy typo match (confirm flow)"
    CorrectionPrompt --> Answering: "Player edits input"
    CorrectionPrompt --> Plunging: "Player submits again to confirm"
    Answering --> Answering: "Unrecognized answer (shake + reject SFX)"
    Answering --> Plunging: "Valid answer submitted (submit SFX + CRT zap)"
    Answering --> Landed: "25s timer expires (miss SFX + mascot faint)"
    Plunging --> Landed: "3.0s to 4.6s tier-specific plunge animation"
    Landed --> Preview: "Click DESCEND or press Enter (next round)"
    Landed --> Done: "Final round done OR Marathon Surface button"
    Done --> Intro: "Next Dive / Replay / Switch Mode"
```

---

## 2. Game Modes

| Mode | Structure | Depth Ceiling | Purpose |
| :--- | :--- | :--- | :--- |
| **Endless Dives (`∞ Classic`)** *(Default)* | Unlimited numbered 7-round dives (`#1, #2, #3...` + Shuffle) | `7,000m` per dive | Random unplayed dive on open, `?dive=N` links, Dive Log grid, best-score replays and share cards |
| **Infinite Abyss (`∞ Marathon`)** | Unlimited consecutive rounds with **no 7-round cap** | **Infinite** (`7,000m` → `11,000m` Challenger Deep → `25,000m+` Mantle milestones forever) | Pure endless depth & streak chasing; surface & view full Dive Log anytime |
| **Daily Dive (`Daily #N`)** | 7 prompts seeded by the America/New_York date (#1 = 2026-07-16) | `7,000m` | Classic shared daily dive + Archive calendar to replay past days |

---

## 3. Rarity Tiers, Scoring & Plunge Choreography

| Tier ID | Display Name | Points | Sink | Emoji | Hex Color | Plunge Duration | Signature Animation & Visual FX |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `plankton` | **Plankton** | `+10` | `100m` | 🫧 | `#8fa3c4` | `3,400ms` | Lazy sine-wave drift (`36*sin(7t)`), slow grey bubbles |
| `tooclever` | **Too Clever** | `+15` | `150m` | 🤡 | `#ff9f43` | `3,000ms` | Rapid nervous jitter (`7*sin(42t)`), double orange flash + screen shake (`ds-shake`), witty quip |
| `schooler` | **Schooler** | `+30` | `300m` | 🐟 | `#4de3ff` | `3,000ms` | Smooth cubic plunge flanked by 6 orbiting pixel fish + DOM fish swarm crossing the stage |
| `rare` | **Rare** | `+60` | `600m` | 🦑 | `#ff5252` | `3,400ms` | Crimson plunge leaving expanding dark-red squid ink clouds, crimson flash + screen shake |
| `deepcut` | **Deep Cut** | `+85` | `850m` | 🏮 | `#9d7bff` | `4,300ms` | Stage dims into abyssal darkness (`.ds-dim`) with radial anglerfish spotlight following the chip, expanding on landing |
| `krillion` | **One in a Krilliad** | `+100` | `1,000m` | 🌟 | `#ffd166` | `4,600ms` | Full-screen jackpot banner with sun rays and confetti rain, double flash and shake, haptics, gold pulsing chip + 14–20 orbiting pixel krill swarm, golden flash, mascot gilds gold + loop-de-loop (`ds-loop`), perches on icon, score slams (`ds-score-slam`), depth cranks in 8 odometer steps |
| `miss` | **Nothing Landed** | `+0` | `0m` | ⬛ | `#3d4f6e` | Instant | Mascot faints (`ds-faint`), descending bass + muffled noise |

### 7-Round Score Bands
- `0–150` **Plankton** — *"Plankton. Plenty of ocean left down there."*
- `151–250` **Schooler** — *"Schooler. Swimming with the school."*
- `251–350` **Rare** — *"Rare. Below the thermocline. Nice."*
- `351–449` **Deep Cut** — *"Deep cut. Seriously deep dive."*
- `450+` **One in a Krilliad** — *"One in a krilliad. Trench dweller. Absurd."*

---

## 4. Visual Stage Architecture & Coordinate System

Depth maps at **1 metre = 2 CSS pixels**:
- `worldY(depth) = 2 * depth`
- `screenY(depth) = viewportHeight / 2 + (depth - cameraDepth) * 2`

Camera tracking uses exponential damping (`em += (target - em) * (1 - exp(-6 * dt))`) with gentle breathing bobbing (`+ 2.2 * sin(0.45 * t)`).

```mermaid
flowchart TD
    Root[".ds-root (Fixed Full-Bleed Stage, #050a14)"]
    Root --> Sea["Layer 1: canvas.ds-sea (Sky, Sun, Clouds, Wave Crest, 7-Stop Depth Gradient, Parallax Canyon Ridges, Marine Snow, Zone Wildlife)"]
    Root --> World["Layer 2: div.ds-world (3D Translated: Bobbing Title, Boat, Depth Lore Labels, Prompt Card, Tier Lines, Plunging Chip, Landed Reveal)"]
    Root --> Fore["Layer 3: canvas.ds-fore (Bubbles, Ink Clouds, Sparks, Orbiting Krill/Fish, Mouse Sparkle below 550m, Right-Edge Depth Ruler + YOU Arrow)"]
    Root --> FX["Layer 4: Screen FX (.ds-dim Spotlight, .ds-vignette, .ds-edge Urgency Throb, .ds-flash, .ds-crt Scanline Zap)"]
    Root --> Mascot["Layer 5: div.ds-mascot (Spring-Physics Interactive Buddy + Poke Animations + Blub Bubble)"]
    Root --> UI["Layer 6: HUD & Modals (.ds-hud, .ds-intro, .ds-dock Sonar+Input+Fuse, .ds-next-wrap, .ds-done Results, Menu/Settings/Wardrobe/DiveLog)"]
```

---

## 5. Procedural Web Audio Spec (`src/engine/audio.ts`)

All 14 SFX cues are synthesized cleanly via `AudioContext` oscillators and filtered white noise (zero external audio files):
- `begin` / `descend`: sweeping lowpass noise (`2000Hz → 240Hz`) + sub-drop (`110Hz → 48Hz`) + dual triangle sonar chimes (`784Hz`, `523Hz`)
- `submit` / `submit_soft`: crisp `1150Hz` sine ping
- `reject`: `420Hz` lowpass noise + `150Hz → 62Hz` falling sine
- `tierline`: upward triangle chirp (`780Hz → 1560Hz`)
- `sink`, `land_small`, `land_big`: depth plunge and landing impacts
- `krillion`: jackpot cue, a `72Hz → 36Hz` boom + rising C5–G6 run + held triangle chord + six sparkle pings + high shimmer
- `tick`: urgent double `880Hz` sonar beep under final 5 seconds
- `miss`: `220Hz → 52Hz` falling tone + low noise
- `blub`: pitch-randomized bubble pop (`260Hz → 720Hz`)
- `surface`: upward sweeping bubble rush (`300Hz → 3000Hz`)

---

## 6. Hybrid Infinite Prompt & Fuzzy Scoring Engine

```mermaid
flowchart LR
    Input["Player Answer"] --> Norm["Normalizer (lowercase, strip accents/articles/punctuation, singular/plural)"]
    Norm --> Exact["Exact & Alias Lookup"]
    Exact -->|Hit| Result["Score Tier + Display Answer + Quip"]
    Exact -->|Miss| Fuzzy["Keyboard-aware Damerau-Levenshtein + phonetic keys (typo budget 1-3 by length)"]
    Fuzzy -->|Close Match & Corrections ON| Confirm["2-Step .ds-correction Confirmation Pill"]
    Fuzzy -->|Close Match & Corrections OFF| Result
    Fuzzy -->|No Match| Reject["Shake Toast + Reject SFX"]

    Curated["247 Curated Prompts + Tagged Lexicon Expansions"] --> Deck["Zero-Repeat Deck Scheduler"]
    Procedural["521 Generated Prompts (Countries, Elements, US States, Lexicon Animals, Capitals)"] --> Deck
```
