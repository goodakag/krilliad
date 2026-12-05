import { describe, expect, it, vi } from 'vitest';
import { CANONICAL_CATEGORIES } from '../../data/categoryOrganizer';
import { CURATED_PROMPTS } from '../../data/curatedPrompts';
import { PROCEDURAL_PROMPTS } from '../../data/proceduralPrompts';
import {
  ALL_PROMPTS,
  addDays,
  calculateDailyStreak,
  dailyDiveNumber,
  formatShortDate,
  getBlitzDive,
  getCategoryDive,
  getDailyDive,
  getEndlessDive,
  getNextMarathonPrompt,
} from '../../data/promptDeck';
import { adjudicateAnswer } from '../kevJudge';
import { matchAnswer, normalizeAnswer, phoneticKey } from '../matcher';
import { ALL_SPRITE_GRIDS } from '../sprites';
import {
  METERS_PER_POINT,
  ROUNDS_PER_DIVE,
  SCORE_BANDS,
  TIERS,
  TIER_IDS,
  bandFor,
  buildShareText,
  pointsToDepth,
} from '../tiers';
import {
  evaluateWikiEntity,
  getWikiRuleForPrompt,
  isTitleCloseEnough,
  parseProceduralConstraints,
  sitelinksToTier,
} from '../wikiJudge';

describe('Tiers & scoring', () => {
  it('defines exact Krillion tier point values and depth conversions', () => {
    expect(TIERS.plankton.score).toBe(10);
    expect(TIERS.tooclever.score).toBe(15);
    expect(TIERS.schooler.score).toBe(30);
    expect(TIERS.rare.score).toBe(60);
    expect(TIERS.deepcut.score).toBe(85);
    expect(TIERS.krillion.score).toBe(100);

    for (const id of TIER_IDS) {
      expect(pointsToDepth(TIERS[id].score)).toBe(TIERS[id].score * METERS_PER_POINT);
    }
  });

  it('assigns accurate score bands across 0–700', () => {
    expect(SCORE_BANDS).toHaveLength(5);
    expect(bandFor(0).tier).toBe('plankton');
    expect(bandFor(150).tier).toBe('plankton');
    expect(bandFor(151).tier).toBe('schooler');
    expect(bandFor(251).tier).toBe('rare');
    expect(bandFor(351).tier).toBe('deepcut');
    expect(bandFor(450).tier).toBe('krillion');
    expect(bandFor(700).tier).toBe('krillion');
  });

  it('formats Krilliad emoji share text cleanly', () => {
    const share = buildShareText(
      'endless',
      3,
      395,
      3950,
      ['plankton', 'schooler', 'rare', 'deepcut', 'krillion', 'tooclever', null],
      false,
    );
    expect(share).toContain('Krilliad ∞ #3 🦐');
    expect(share).toContain('395/700 (-3,950m)');
    expect(share).toContain('🫧🐟🦑🏮🌟🤡⬛');

    const blitzShare = buildShareText(
      'blitz',
      1,
      295,
      2950,
      ['schooler', 'rare', 'krillion', 'deepcut', 'plankton', 'tooclever', null],
      false,
    );
    expect(blitzShare).toContain('Krilliad Blitz ⚡ 🦐');
    expect(blitzShare).toContain('295/700 (-2,950m)');
  });
});

describe('Answer normalization & fuzzy matcher', () => {
  const supermarket = CURATED_PROMPTS.find((p) => p.id === 'cur-supermarket')!;
  const desert = CURATED_PROMPTS.find((p) => p.id === 'cur-desert-animal')!;

  it('normalizes punctuation, diacritics, and case', () => {
    expect(normalizeAnswer("Trader Joe's")).toBe('trader joes');
    expect(normalizeAnswer('São Tomé & Príncipe')).toBe('sao tome and principe');
  });

  it('matches exact answers and aliases', () => {
    const m1 = matchAnswer(supermarket, '  heb ', true);
    expect(m1.kind).toBe('match');
    if (m1.kind === 'match') {
      expect(m1.entry.display).toBe('H-E-B');
      expect(m1.entry.tier).toBe('schooler');
    }

    const m2 = matchAnswer(supermarket, 'the walmart', true);
    expect(m2.kind).toBe('match');
    if (m2.kind === 'match') {
      expect(m2.entry.display).toBe('Walmart');
      expect(m2.entry.tier).toBe('plankton');
    }
  });

  it('supports two-step fuzzy typo correction and direct confirm', () => {
    const first = matchAnswer(desert, 'thorny devl', true, null);
    expect(first.kind).toBe('correction');
    if (first.kind === 'correction') {
      expect(first.to).toBe('Thorny devil');

      const second = matchAnswer(desert, 'thorny devl', true, first.to);
      expect(second.kind).toBe('match');
      if (second.kind === 'match') {
        expect(second.entry.display).toBe('Thorny devil');
        expect(second.entry.tier).toBe('rare');
      }
    }

    const instant = matchAnswer(desert, 'thorny devl', false, null);
    expect(instant.kind).toBe('match');
  });

  it('never lets a bare class noun claim a specific multi-word answer', () => {
    expect(matchAnswer(desert, 'gobi bear', true).kind).toBe('match');
    expect(matchAnswer(desert, 'bear', true).kind).toBe('reject');
    const picasso = CURATED_PROMPTS.flatMap((p) => p.answers).find((a) => a.display === 'Pablo Picasso');
    if (picasso) {
      const prompt = CURATED_PROMPTS.find((p) => p.answers.includes(picasso))!;
      expect(matchAnswer(prompt, 'picasso', true).kind).toBe('match');
    }
  });

  it('rejects empty or invalid answers without false fuzzy matches', () => {
    expect(matchAnswer(supermarket, '   ', true).kind).toBe('reject');
    expect(matchAnswer(supermarket, 'xylophone', true).kind).toBe('reject');
    expect(matchAnswer(supermarket, 'cat', true).kind).toBe('reject');
    // Anti-false-positive hijack regression tests
    expect(matchAnswer(supermarket, 'lowes', true).kind).toBe('reject');
    expect(matchAnswer(supermarket, 'sears', true).kind).toBe('reject');
    expect(matchAnswer(desert, 'bear', true).kind).toBe('reject');
  });

  it('handles compact forms, generic qualifiers, phonetic spellings, and keyboard typos cleanly', () => {
    const pasta = CURATED_PROMPTS.find((p) => p.id === 'cur-pasta')!;
    const coffee = CURATED_PROMPTS.find((p) => p.id === 'cur-coffee')!;
    const dogs = CURATED_PROMPTS.find((p) => p.id === 'cur-dog-breed')!;

    // Space/hyphen invariant exact matches (no annoying correction prompt)
    const compactHit = matchAnswer(supermarket, 'wholefoods', true);
    expect(compactHit.kind).toBe('match');
    if (compactHit.kind === 'match') expect(compactHit.entry.display).toBe('Whole Foods');

    // Generic qualifier stripping ("Whole Foods Market" -> "Whole Foods", "Weis" -> "Weis Markets")
    const qualHit = matchAnswer(supermarket, 'Whole Foods Market', true);
    expect(qualHit.kind).toBe('match');
    if (qualHit.kind === 'match') expect(qualHit.entry.display).toBe('Whole Foods');

    const coreHit = matchAnswer(supermarket, 'Weis', true);
    expect(coreHit.kind).toBe('match');
    if (coreHit.kind === 'match') expect(coreHit.entry.display).toBe('Weis Markets');

    // Canadian supermarket coverage
    const caHit = matchAnswer(supermarket, 'Sobeys', true);
    expect(caHit.kind).toBe('match');
    const noFrillsHit = matchAnswer(supermarket, 'no frills', true);
    expect(noFrillsHit.kind).toBe('match');

    // Phonetic & doubled-letter typos
    expect(phoneticKey('chiwawa')).toBe(phoneticKey('chihuahua'));
    const spag = matchAnswer(pasta, 'spagetti', true);
    expect(spag.kind).toBe('correction');
    if (spag.kind === 'correction') expect(spag.to).toBe('Spaghetti');

    const fet = matchAnswer(pasta, 'fetucini', true);
    expect(fet.kind).toBe('correction');
    if (fet.kind === 'correction') expect(fet.to).toBe('Fettuccine');

    const cap = matchAnswer(coffee, 'capuchino', true);
    expect(cap.kind).toBe('correction');
    if (cap.kind === 'correction') expect(cap.to).toBe('Cappuccino');

    const dog = matchAnswer(dogs, 'chiwawa', true);
    expect(dog.kind).toBe('correction');
    if (dog.kind === 'correction') expect(dog.to).toBe('Chihuahua');

    const qwerty = matchAnswer(supermarket, 'walmsrt', true);
    expect(qwerty.kind).toBe('correction');
    if (qwerty.kind === 'correction') expect(qwerty.to).toBe('Walmart');
  });

  it('autocorrects short-word swaps, doubled letters, deletions, numbers, and borrowed phonetics without false hijacks', () => {
    const board = CURATED_PROMPTS.find((p) => p.id === 'cur-board-game')!;
    const inst = CURATED_PROMPTS.find((p) => p.id === 'cur-instrument')!;
    const greek = CURATED_PROMPTS.find((p) => p.id === 'cur-greek-god')!;
    const sea = CURATED_PROMPTS.find((p) => p.id === 'cur-sea-creature')!;
    const pasta = CURATED_PROMPTS.find((p) => p.id === 'cur-pasta')!;
    const fast = CURATED_PROMPTS.find((p) => p.id === 'cur-fast-food')!;
    const dogs = CURATED_PROMPTS.find((p) => p.id === 'cur-dog-breed')!;

    const expectResolves = (prompt: typeof board, raw: string, expected: string) => {
      const res = matchAnswer(prompt, raw, true);
      expect(res.kind, `${raw} -> ${expected}`).not.toBe('reject');
      const display = res.kind === 'match' ? res.entry.display : res.kind === 'correction' ? res.to : '';
      expect(display).toBe(expected);
    };

    // Short-word adjacent swaps & doubled letters
    expectResolves(greek, 'zues', 'Zeus');
    expectResolves(supermarket, 'alid', 'Aldi');
    expectResolves(supermarket, 'ldil', 'Lidl');
    expectResolves(inst, 'hrap', 'Harp');
    expectResolves(board, 'riks', 'Risk');
    expectResolves(board, 'ches', 'Chess');
    expectResolves(board, 'chees', 'Chess');
    expectResolves(board, 'unoo', 'Uno');

    // Deletions, insertions, 2-swap anagrams, and unique rush-typing prefixes
    expectResolves(supermarket, 'targe', 'Target');
    expectResolves(supermarket, 'tagert', 'Target');
    expectResolves(supermarket, 'walm', 'Walmart');
    expectResolves(supermarket, 'krog', 'Kroger');
    expectResolves(supermarket, 'loblas', 'Loblaws');
    expectResolves(board, 'catn', 'Catan');
    expectResolves(sea, 'sqid', 'Squid');
    expectResolves(sea, 'walrs', 'Walrus');
    expectResolves(desert, 'dingoe', 'Dingo');

    // Double-Metaphone-Plus + Italian/Greek/German phonetics
    expectResolves(inst, 'floot', 'Flute');
    expectResolves(inst, 'chelo', 'Cello');
    expectResolves(inst, 'sax', 'Saxophone');
    expectResolves(pasta, 'nyoki', 'Gnocchi');
    expectResolves(greek, 'tike', 'Tyche');
    expectResolves(greek, 'aris', 'Ares');
    expectResolves(dogs, 'shnowzer', 'Schnauzer');
    expectResolves(sea, 'seelacanth', 'Coelacanth');

    // Number words, conjunctions & generic qualifiers
    expectResolves(board, 'connect4', 'Connect Four');
    expectResolves(board, 'connet 4', 'Connect Four');
    expectResolves(fast, '5 guys', 'Five Guys');
    expectResolves(fast, 'in n out', 'In-N-Out');
    expectResolves(fast, 'dominos pizza', 'Domino’s');
    expectResolves(supermarket, 'stop n shop', 'Stop & Shop');

    // Strict anti-hijack guarantees (no "James method" or random-word hijacks)
    for (const p of [supermarket, desert, pasta, board, inst, greek, sea]) {
      expect(matchAnswer(p, 'james', true).kind).toBe('reject');
      expect(matchAnswer(p, 'asdfgh', true).kind).toBe('reject');
    }

    // Surnames, multi-word sub-phrases, car nicknames, and two-speed auto-accept
    const painter = CURATED_PROMPTS.find((p) => p.id === 'cur-painter')!;
    const cars = CURATED_PROMPTS.find((p) => p.id === 'cur-car-brand')!;
    const horror = CURATED_PROMPTS.find((p) => p.id === 'cur-horror-movie')!;

    expectResolves(painter, 'picasso', 'Pablo Picasso');
    expectResolves(painter, 'piccaso', 'Pablo Picasso');
    expectResolves(painter, 'van gogh', 'Vincent van Gogh');
    expectResolves(painter, 'van goh', 'Vincent van Gogh');
    expectResolves(painter, 'da vinci', 'Leonardo da Vinci');
    expectResolves(cars, 'chevy', 'Chevrolet');
    expectResolves(cars, 'vw', 'Volkswagen');
    expectResolves(cars, 'lambo', 'Lamborghini');
    expectResolves(horror, 'elm street', 'A Nightmare on Elm Street');
    expectResolves(horror, 'chainsaw massacre', 'Texas Chain Saw Massacre');

    // Smart two-speed default (confirmEveryCorrection = false):
    // High-certainty 1-edit typo auto-accepts smoothly with correctedFrom; short prefix still asks confirmation
    const autoHit = matchAnswer(pasta, 'spagetti', false);
    expect(autoHit.kind).toBe('match');
    if (autoHit.kind === 'match') {
      expect(autoHit.entry.display).toBe('Spaghetti');
      expect(autoHit.correctedFrom).toBe('spagetti');
    }
    const prefixConfirm = matchAnswer(supermarket, 'walm', false);
    expect(prefixConfirm.kind).toBe('correction');
  });

  it('supports optional Advanced Kev /v1/systemone adjudication only when enabled', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        model: 'kev-4b',
        answers: {
          match_bank: { type: 'choice', choice: 'NONE', confidence: 0.9, probabilities: { NONE: 0.95 } },
          is_valid: { type: 'noul', noul: 0.92 },
          rarity_tier: { type: 'score', score: 3.8, confidence: 0.7 },
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      // Disabled -> never hits network
      const offOutcome = await adjudicateAnswer(supermarket, 'Blockbuster', false, null, 0, {
        enabled: false,
        endpoint: 'http://127.0.0.1:8009',
      });
      expect(offOutcome.kind).toBe('reject');
      expect(fetchMock).not.toHaveBeenCalled();

      // Enabled -> uses Kev /v1/systemone
      const onOutcome = await adjudicateAnswer(supermarket, 'Blockbuster', false, null, 0, {
        enabled: true,
        endpoint: 'http://127.0.0.1:8009',
      });
      expect(onOutcome.kind).toBe('match');
      if (onOutcome.kind === 'match') {
        expect(onOutcome.entry.display).toBe('Blockbuster');
        expect(onOutcome.entry.tier).toBe('deepcut');
      }
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Unified tagged lexicon & forgiving autocorrect', () => {
  const desert = CURATED_PROMPTS.find((p) => p.id === 'cur-desert-animal')!;
  const byId = (id: string) => [...CURATED_PROMPTS, ...PROCEDURAL_PROMPTS].find((p) => p.id === id)!;
  const kind = (p: (typeof CURATED_PROMPTS)[number], t: string) => matchAnswer(p, t, false).kind;
  const shown = (p: (typeof CURATED_PROMPTS)[number], t: string) => {
    const r = matchAnswer(p, t, false);
    return r.kind === 'match' ? r.entry.display : r.kind;
  };

  it('accepts every reasonable desert animal players reported missing', () => {
    for (const t of ['chipmunk', 'ground squirrel', 'squirrel', 'antlion', 'fennec', 'snake', 'owl', 'kangaroo rat', 'vestigial worm']) {
      expect(kind(desert, t), t).toBe('match');
    }
  });

  it('never lets a generic animal word claim a specific deep-tier species', () => {
    expect(shown(desert, 'squirrel')).toBe('Squirrel');
    expect(shown(desert, 'worm')).not.toBe('Worm lizard');
  });

  it('auto-accepts small typos without a second Enter', () => {
    expect(shown(desert, 'squirel')).toBe('Squirrel');
    expect(shown(desert, 'chipmonk')).toBe('Chipmunk');
    expect(shown(byId('cur-b7-tv-drama'), 'teh wire')).toBe('The Wire');
  });

  it('still asks (or rejects) when the input is a different real word', () => {
    const condiment = byId('cur-b7-condiment');
    expect(kind(condiment, 'chicago')).not.toBe('match');
  });

  it('gives every wild-animal letter prompt a deep answer pool', () => {
    const letterPrompts = PROCEDURAL_PROMPTS.filter((p) => /^proc-anim-start-[A-Z]$/.test(p.id));
    expect(letterPrompts.length).toBeGreaterThanOrEqual(15);
    for (const p of letterPrompts) {
      const rareLetter = /-[IJNOQUVXYZ]$/.test(p.id);
      expect(p.answers.length, p.id).toBeGreaterThanOrEqual(rareLetter ? 12 : 35);
    }
    expect(byId('proc-anim-start-K').answers.length).toBeGreaterThanOrEqual(40);
  });
});

describe('One in a Krilliad stays rare', () => {
  it('caps the top tier at 1-3 answers per prompt', () => {
    for (const p of [...CURATED_PROMPTS, ...PROCEDURAL_PROMPTS]) {
      const top = p.answers.filter((a) => a.tier === 'krillion').length;
      expect(top, p.id).toBeLessThanOrEqual(3);
    }
  });
});

describe('Food, plant, object & job lexicons', () => {
  const byId = new Map([...CURATED_PROMPTS, ...PROCEDURAL_PROMPTS].map((p) => [p.id, p]));
  const accepts = (id: string, answer: string) => {
    const p = byId.get(id);
    expect(p, id).toBeDefined();
    return matchAnswer(p!, answer, false).kind === 'match';
  };

  it('accepts specialist answers in every domain', () => {
    const cases: [string, string][] = [
      ['cur-cheese', 'comte'], ['cur-fruit', 'jabuticaba'], ['cur-tree', 'dawn redwood'],
      ['cur-b7-flower', 'protea'], ['cur-instrument', 'hurdy gurdy'], ['cur-b7-tool', 'spokeshave'],
      ['cur-profession', 'farrier'], ['cur-clothing', 'dirndl'], ['cur-b7-japanese-food', 'korokke'],
    ];
    for (const [id, a] of cases) expect(accepts(id, a), `${id} ← ${a}`).toBe(true);
  });

  it('keeps tag queries precise', () => {
    expect(accepts('cur-cheese', 'cheesecake')).toBe(false);
    expect(accepts('cur-drink-non', 'beer')).toBe(false);
  });

  it('builds letter prompts for food, drink, plants, jobs and objects', () => {
    for (const id of ['proc-food-start-B', 'proc-drink-start-S', 'proc-plant-start-C', 'proc-job-start-P', 'proc-object-start-S']) {
      expect(byId.get(id)?.answers.length ?? 0, id).toBeGreaterThanOrEqual(25);
    }
  });
});

describe('32x32 Pixel Sprites integrity', () => {
  it('ensures every tier and mascot sprite grid is strictly 32x32', () => {
    const entries = Object.entries(ALL_SPRITE_GRIDS);
    expect(entries.length).toBeGreaterThanOrEqual(9);
    for (const [name, grid] of entries) {
      expect(grid.length, `Sprite ${name} height`).toBe(32);
      grid.forEach((row, idx) => {
        expect(row.length, `Sprite ${name} row ${idx} width`).toBe(32);
      });
    }
  });
});

describe('Prompt banks integrity & infinite deck scheduling', () => {
  it('contains >= 240 handcrafted prompts and >= 450 procedural prompts', () => {
    expect(CURATED_PROMPTS.length).toBeGreaterThanOrEqual(240);
    expect(PROCEDURAL_PROMPTS.length).toBeGreaterThanOrEqual(450);
    expect(ALL_PROMPTS.length).toBeGreaterThanOrEqual(730);
  });

  it('keeps answer text clean: no draft markers or dropped apostrophes', () => {
    for (const p of ALL_PROMPTS) {
      for (const a of p.answers) {
        for (const s of [a.display, ...(a.aliases ?? [])]) {
          expect(/\?\s*no$/i.test(s), `Draft marker "${s}" in ${p.id}`).toBe(false);
          expect(/[A-Za-z] s(\s|$)/.test(s.replace(/series s\b/i, '')), `Dropped apostrophe "${s}" in ${p.id}`).toBe(false);
        }
      }
    }
  });

  it('ensures every prompt has unique ID, all 6 tiers covered, and no duplicate answers', () => {
    const seenPromptIds = new Set<string>();
    for (const p of ALL_PROMPTS) {
      expect(p.id.length).toBeGreaterThan(0);
      expect(seenPromptIds.has(p.id)).toBe(false);
      seenPromptIds.add(p.id);

      const tierSet = new Set(p.answers.map((a) => a.tier));
      for (const tid of TIER_IDS) {
        expect(tierSet.has(tid), `Prompt ${p.id} missing tier ${tid}`).toBe(true);
      }

      const displaySeen = new Set<string>();
      for (const a of p.answers) {
        const k = a.display.toLowerCase();
        expect(displaySeen.has(k), `Duplicate display "${a.display}" in ${p.id}`).toBe(false);
        displaySeen.add(k);
      }
    }
  });

  it('produces deterministic daily dives and unique numbered endless dives', () => {
    const dayA = getDailyDive('2026-12-03');
    const dayB = getDailyDive('2026-12-03');
    expect(dayA).toHaveLength(ROUNDS_PER_DIVE);
    expect(dayA.map((p) => p.id)).toEqual(dayB.map((p) => p.id));
    expect(dailyDiveNumber('2026-01-01')).toBe(1);

    for (let dive = 1; dive <= 30; dive++) {
      const rounds = getEndlessDive(dive);
      expect(rounds).toHaveLength(ROUNDS_PER_DIVE);
      expect(new Set(rounds.map((r) => r.id)).size).toBe(ROUNDS_PER_DIVE);
    }
  });

  it('serves 350+ consecutive non-repeating prompts in Infinite Abyss Marathon mode', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 350; i++) {
      const { prompt, resetSeen } = getNextMarathonPrompt(seen, true);
      expect(resetSeen).toBe(false);
      expect(seen.has(prompt.id)).toBe(false);
      seen.add(prompt.id);
    }
  });

  it('organizes every prompt into the 12 clean canonical categories with balanced procedural tiers', () => {
    const allowed = new Set<string>(CANONICAL_CATEGORIES);
    for (const p of ALL_PROMPTS) {
      expect(allowed.has(p.category), `Invalid category "${p.category}" on ${p.id}`).toBe(true);
    }
    for (const cat of CANONICAL_CATEGORIES) {
      const dive = getCategoryDive(cat, new Set());
      expect(dive.prompts).toHaveLength(ROUNDS_PER_DIVE);
    }
    // Verify realistic procedural tier organization
    const countryAll = PROCEDURAL_PROMPTS.find((p) => p.id === 'proc-country-all')!;
    const us = countryAll.answers.find((a) => a.display === 'United States')!;
    expect(us.tier).toBe('plankton');
    const tooCleverCount = countryAll.answers.filter((a) => a.tier === 'tooclever').length;
    expect(tooCleverCount).toBeLessThanOrEqual(5);

    const oceanMammals = PROCEDURAL_PROMPTS.find((p) => p.id === 'proc-anim-mammal-ocean')!;
    const dolphin = oceanMammals.answers.find((a) => a.display === 'Dolphin')!;
    expect(dolphin.tier).toBe('plankton');
    expect(oceanMammals.answers.length).toBeGreaterThanOrEqual(20);

    // Specific curated category overrides
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-pasta')?.category).toBe('Food & Drink');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-spice')?.category).toBe('Food & Drink');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-b7-breakfast')?.category).toBe('Food & Drink');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-flower-2')?.category).toBe('Movies & TV');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-b7-star-wars')?.category).toBe('Movies & TV');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-b7-zelda')?.category).toBe('Games');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-music-3')?.category).toBe('Music');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-tree')?.category).toBe('Nature & Space');
    expect(CURATED_PROMPTS.find((p) => p.id === 'cur-olympic-host')?.category).toBe('Geography');
  });

  it('guarantees zero repeated prompts across 30+ consecutive Daily Dives and tracks streaks', () => {
    const seenAcrossMonth = new Set<string>();
    const start = '2026-12-01';
    for (let i = 0; i < 30; i++) {
      const dateStr = addDays(start, i);
      const dive = getDailyDive(dateStr);
      expect(dive).toHaveLength(ROUNDS_PER_DIVE);
      expect(new Set(dive.map((p) => p.id)).size).toBe(ROUNDS_PER_DIVE);
      for (const p of dive) {
        expect(seenAcrossMonth.has(p.id), `Repeated daily prompt ${p.id} on ${dateStr}`).toBe(false);
        seenAcrossMonth.add(p.id);
      }
    }
    expect(seenAcrossMonth.size).toBe(210);
    expect(formatShortDate('2026-12-04')).toBe('Dec 4');
    expect(formatShortDate('2026-01-19')).toBe('Jan 19');

    expect(
      calculateDailyStreak(
        {
          '2026-12-02': { score: 200 },
          '2026-12-03': { score: 310 },
          '2026-12-04': { score: 420 },
        },
        '2026-12-04',
      ),
    ).toBe(3);

    const blitz = getBlitzDive(new Set());
    expect(blitz.prompts).toHaveLength(ROUNDS_PER_DIVE);
  });
});

describe('Built-in Live Encyclopedia Verifier (wikiJudge)', () => {
  it('parses procedural constraints accurately and enforces closed-set guards', () => {
    const c1 = parseProceduralConstraints('Name a wild animal starting with the letter K');
    expect(c1.startsWithLetters).toEqual(['K']);

    const c2 = parseProceduralConstraints('Name a wild animal whose common name does NOT contain the letter E');
    expect(c2.doesNotContainLetter).toBe('E');

    const c3 = parseProceduralConstraints('Name a wild animal with a double letter in its name (e.g. Giraffe)');
    expect(c3.doubleLetter).toBe(true);

    const pokemonPrompt = CURATED_PROMPTS.find((p) => p.id === 'cur-pokemon-type')!;
    const presidentPrompt = CURATED_PROMPTS.find((p) => p.id === 'cur-us-president')!;
    const elementPrompt = CURATED_PROMPTS.find((p) => p.id === 'cur-elements-common')!;
    expect(getWikiRuleForPrompt(pokemonPrompt)?.closedSet).toBe(true);
    expect(getWikiRuleForPrompt(presidentPrompt)?.closedSet).toBe(true);
    expect(getWikiRuleForPrompt(elementPrompt)?.closedSet).toBe(true);

    expect(sitelinksToTier(140)).toBe('schooler');
    expect(sitelinksToTier(60)).toBe('rare');
    expect(sitelinksToTier(24)).toBe('deepcut');
    expect(sitelinksToTier(8)).toBe('deepcut'); // the top tier is never auto-awarded

    expect(isTitleCloseEnough('balatro', 'Balatro (video game)')).toBe(true);
    expect(isTitleCloseEnough('foo', 'List of foo articles')).toBe(false);
  });

  it('verifies open-ended valid entities and strictly enforces exclusions and year ranges', () => {
    const fishPrompt = CURATED_PROMPTS.find((p) => p.id === 'cur-fish')!;
    const fishRule = getWikiRuleForPrompt(fishPrompt)!;
    expect(fishRule.closedSet).toBeFalsy();

    // Valid rare fish -> accepted
    const opahHit = evaluateWikiEntity(
      fishRule,
      {
        title: 'Opah',
        description: 'genus of fishes',
        claimQids: ['Q152'],
        sitelinksCount: 22,
      },
      'opah',
      fishPrompt.text,
    );
    expect(opahHit?.display).toBe('Opah');
    expect(opahHit?.tier).toBe('deepcut');

    // Shark excluded on "not a shark" prompt -> rejected!
    const makoRejected = evaluateWikiEntity(
      fishRule,
      {
        title: 'Shortfin mako shark',
        description: 'species of shark in the family Lamnidae',
        claimQids: ['Q152'],
        sitelinksCount: 40,
      },
      'shortfin mako shark',
      fishPrompt.text,
    );
    expect(makoRejected).toBeNull();

    // 90s movie year range enforcement (1990..1999)
    const ninetiesPrompt = CURATED_PROMPTS.find((p) => p.id === 'cur-b7-90s-movie')!;
    const ninetiesRule = getWikiRuleForPrompt(ninetiesPrompt)!;
    expect(
      evaluateWikiEntity(
        ninetiesRule,
        {
          title: 'Dark City (1998 film)',
          description: '1998 neo-noir science fiction film by Alex Proyas',
          claimQids: ['Q11424'],
          sitelinksCount: 38,
          year: 1998,
        },
        'Dark City',
        ninetiesPrompt.text,
      )?.tier,
    ).toBe('deepcut');
    expect(
      evaluateWikiEntity(
        ninetiesRule,
        {
          title: 'Inception',
          description: '2010 science fiction action film',
          claimQids: ['Q11424'],
          sitelinksCount: 110,
          year: 2010,
        },
        'Inception',
        ninetiesPrompt.text,
      ),
    ).toBeNull();
  });
});
