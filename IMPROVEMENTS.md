# KRILLIAD: 100 improvements

Status key: **[x]** done and verified (tests, build, or a browser run) · **[ ]** not done yet, with the reason.

## A. Answering feels instant and fair (1–20)

1. [x] Removed the "SCANNING…" state completely. No pill, no wait screen.
2. [x] Speculative encyclopedia lookup starts 260ms after you stop typing, so Enter usually finds the answer already there.
3. [x] Lookups in flight are deduplicated and cached. Submit joins a running lookup and waits at most 220–350ms.
4. [x] Local matches register in about 20–70ms (measured in a headless browser).
5. [x] The typo budget scales with length: 1 edit up to 5 letters, 2 up to 9, 3 beyond.
6. [x] Clear typos lock in automatically. The auto-accept rate on a typo sweep went from 85.8% to 92.7%.
7. [x] False accepts on the same sweep stayed at about 1% (19 of 1,991). A sound-alike guess now needs to be close in spelling too (quokka no longer counts as Coca-Cola), and the typo acceptance rate did not drop.
8. [x] Typos in a leading article are stripped (`teh`, `hte`, `thr`, `tge`, `rhe`).
9. [x] Class-noun guard: a bare `squirrel` no longer resolves to *Rock squirrel*, and a bare `worm` no longer resolves to *Worm lizard*.
10. [x] The guard covers the leading-token, trailing-token and solo-token sub-phrase rules, the core-form map and the fuzzy forms.
11. [x] Unrelated words no longer slip through (for example, `chicago` is not accepted as a condiment).
12. [x] The "Confirm every autocorrect" option remains for players who want it.
13. [x] The reject message shows immediately, no longer held back by a scanning state.
14. [x] The submit button shows a small `…` only during the rare capped wait.
15. [x] When the timer runs out, the typed text is still judged in both polarities.
16. [x] The encyclopedia and Kev / AI judges are both capped at Deep Cut. Neither can award One in a Krilliad.
17. [x] The optional Kev / AI judge runs only after both local matching and the encyclopedia fail.
18. [x] Kev stays fully optional, under Settings → Advanced. It takes an OpenRouter, OpenAI or Gemini key.
19. [ ] Per-answer "why was this rejected?" hint. *Not done: it risks giving answers away.*
20. [ ] Voice input. *Not done: browser speech APIs are inconsistent across devices.*

## B. Word bank (21–45)

21. [x] Unified lexicon format `name|aliases|tags|rank`, documented in `src/data/lexicon/FORMAT.md`.
22. [x] The parser merges duplicates: tags and aliases are combined and the lowest rank is kept.
23. [x] Tag queries support all / any / none / where.
24. [x] Rank maps to tier: 1 → Plankton, 2–3 → Schooler, 4 → Rare, 5–6 → Deep Cut.
25. [x] Mammal lexicon (about 550 entries).
26. [x] Bird lexicon (about 360).
27. [x] Reptile and amphibian lexicon (about 230).
28. [x] Fish lexicon (about 230).
29. [x] Invertebrate lexicon (about 320).
30. [x] Generic animals carry habitat tags (Snake, Fox, Owl, Rat and Squirrel count as desert animals).
31. [x] The legacy animal list is folded in, with its 10-step ranks remapped to the 6-step scale.
32. [x] Curated animal prompts pull from the lexicon: desert, sea, bird, reptile, fish, seabird, arachnid, endangered, crustacean, insect, whale/dolphin/shark, pets and wild cats.
33. [x] Generated animal prompts use the lexicon. For example, "animals starting with K" grew from 16 to 42 answers.
34. [x] Biome synonyms (ocean includes reef and deep sea; freshwater includes wetland; forest includes rainforest) and diet synonyms (carnivore includes insectivore).
35. [x] Answers the user asked for are all accepted: chipmunk, ground squirrel, antlion, vestigial worm and Wellcome.
36. [x] Cryptids and pseudo-entries were removed from the real-animal lists.
37. [x] Food and drink lexicon: 4,130 entries covering produce, cheese, bread, pastry, dishes, 20 world cuisines, and soda, tea, coffee, cocktails, beer, wine and spirits.
38. [x] Plant lexicon: 719 entries (trees, flowers, shrubs, houseplants, succulents and crops).
39. [x] Object lexicon: 2,222 entries (tools, kitchenware, furniture, clothing, footwear, hats, instruments, vehicles, boats and toys).
40. [x] Job lexicon: 599 entries.
41. [x] 54 more curated prompts now pull from these lexicons (cheese, fruit, tree, flower, instrument, tool, job and more), plus 73 new letter prompts (food, drink, plant, job and object). Each letter prompt has at least 25 answers. Off-topic words were wrongly accepted 0.65% of the time in a sweep of 19,928 tries.
42. [x] Letter-prompt floors are tested: at least 35 answers for common letters and 12 for rare ones.
43. [x] Lexicon expansions only add answers that are missing. Hand-placed tiers and quips always win.
44. [x] Expansions are lazy and memoized, so start-up does not build every bucket.
45. [ ] A whole-dictionary import (WordNet or similar). *Not done: its licence and size, about 30MB, don't fit a static page. The tagged lexicon is the scalable route instead.*

## C. One in a Krilliad feels special (46–58)

46. [x] Full-screen jackpot banner with sun rays and a slam-in card.
47. [x] Confetti rain: 72 pieces, 46 on phones, 28 in low-power mode and none with reduced motion.
48. [x] Double white-then-gold flash and a double screen shake.
49. [x] Haptic pattern on phones.
50. [x] New jackpot sound: a sub boom, a rising run, a held chord, sparkle pings and a shimmer.
51. [x] The mascot gilds gold and perches on the landing.
52. [x] At most 1–3 top-tier answers per prompt (scaled by bank size).
53. [x] Top-tier answers fell from 11.2% of curated answers to 1.1%.
54. [x] A test guards the cap.
55. [x] Daillirk peak landings no longer trigger the jackpot every round. It is reserved for a perfect 7-for-7 climb, and a miss resets the count. Both cases were checked in a browser.
56. [x] Reduced-motion fallback for the banner.
57. [ ] A share card variant for jackpot answers. *Not done.*
58. [ ] A lifetime jackpot counter in the Dive Log. *Not done.*

## D. Daillirk, the sky mode (59–75)

59. [x] Renamed from Noilirk to Daillirk.
60. [x] Starts on a meadow launch field: hills, cottages, trees, flowers and soil.
61. [x] A turning windmill and a launch pad with a windsock.
62. [x] The mascot rides a pixel hot-air balloon that sways.
63. [x] The prompt card hangs in the sky above you, where the answer will rise.
64. [x] Low cumulus, kites (150–290m) and a swallow V formation (520m).
65. [x] A neighbour balloon at 940m.
66. [x] A dense cloud deck at 1,250–1,750m that you fly through.
67. [x] A jet with a contrail at 2,500m, and cirrus at 2,900–3,700m.
68. [x] A dusk glow band at 4,100m, with stars from 3,800m.
69. [x] Aurora at 5,400–6,600m and a satellite at 6,800m.
70. [x] The sky gradient stretches across 0–8,000m: blue, cobalt, periwinkle, rose dusk, violet, indigo and midnight.
71. [x] Altitude labels were rewritten (THE CLOUD DECK, THE DUSK BAND, THE STRATOSPHERE, THE KARMAN LINE).
72. [x] No bubbles when rising. They are drawn as white wind puffs instead.
73. [x] There is no water or boat in sky mode.
74. [x] Checked on a 390×844 phone viewport: all 7 rounds, with no console errors.
75. [ ] Weather variants (rainy or night launches). *Not done.*

## E. Modes, daily and flow (76–88)

76. [x] Endless opens on a random unplayed dive each time the tab opens.
77. [x] `?dive=N` deep links (1–99999).
78. [x] NEW DIVE / NEW ASCENT also picks a random unplayed dive.
79. [x] Switching polarity picks a random dive as well.
80. [x] The daily uses the same numbering as the daily Krillion (#1 = 2026-07-16).
81. [x] The daily date follows America/New_York, so it resets at the same moment worldwide.
82. [x] The daily changes every day, with a fallback to the device calendar if the time-zone API is missing.
83. [x] The reef sample of answers was removed, so nothing gives answers away.
84. [x] The results answer sheet was removed, so nothing gives answers away.
85. [x] One-click next dive (Enter works too) from the landing.
86. [x] 12 unified categories, with category dives in the Dive Log.
87. [ ] Daily streak calendar with a "played today" reminder. *Not done.*
88. [ ] Async friend challenges through a shared link with seed and score. *Not done.*

## F. Quality, performance and docs (89–100)

89. [x] TypeScript strict typecheck passes.
90. [x] Vitest suite (30 tests) covering the matcher, all lexicon domains, tiers, letter floors and the jackpot cap.
91. [x] Headless-browser smoke runs on desktop and phone, both polarities, with zero console errors.
92. [x] Settings, menus, Kev and the encyclopedia judge are code-split.
93. [x] The mobile keyboard is handled with VisualViewport, so the dock stays above the keyboard.
94. [x] Reduced motion, low-power mode and a high-contrast / colorblind palette.
95. [x] The meadow scenery is cached as a stamp per width.
96. [x] README and design doc rewritten to describe the game as it is now (247 curated + 594 generated prompts, about 107,000 answers).
97. [ ] Lazy-load the large answer-data chunks (about 520KB gzipped in total) after first paint. *Not done. Measured: the title screen appears in about 0.45s, or about 1.25s with the CPU slowed 4×, so this was not urgent.*
98. [ ] Offline play / PWA. *Not done.*
99. [ ] Automated visual regression screenshots in CI. *Not done.*
100. [ ] Deploy to GitHub Pages. *Not done: pushing is left to the owner (`git push` triggers the included workflow).*

## Known limits

- Typing a dish that starts with a valid answer can still be accepted: "apple pie" for *Name a fruit* is accepted as Apple. The same leniency lets "apple" count as *Apple tree* on the tree prompt.
- Letter prompts accept an entry's aliases even when the alias starts with a different letter.
- About 1% of off-topic real words still get accepted as a similar-sounding answer (for example, moose → Mousse).
