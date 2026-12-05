import type { GameMode, GamePolarity, MascotCharacter, MascotId, TierId } from './types';

export const ROUNDS_PER_DIVE = 7;
export const MAX_DIVE_SCORE = 700;
export const ANSWER_MS = 25000;
export const PREVIEW_MS = 3000;
export const BLITZ_ANSWER_MS = 10000;
export const BLITZ_PREVIEW_MS = 1800;
export const METERS_PER_POINT = 10;
export const MAX_ANSWER_LENGTH = 256;

export const DAILLIRK_TIER_SCORES: Record<TierId, number> = {
  plankton: 100,
  tooclever: 85,
  schooler: 65,
  rare: 45,
  deepcut: 25,
  krillion: 10,
};

export const DAILLIRK_TIER_HEIGHT: Record<TierId, number> = {
  plankton: 0.97,
  tooclever: 0.82,
  schooler: 0.6,
  rare: 0.36,
  deepcut: 0.18,
  krillion: 0.08,
};

export const DAILLIRK_TIER_BLURBS: Record<TierId, string> = {
  plankton: 'Peak basic!! The whole school thought of it — max altitude!',
  tooclever: 'Prime hive-mind pick — gloriously mainstream.',
  schooler: 'Comfortably common. Solid crowd pleaser.',
  rare: 'Uh oh — getting way too niche for Daillirk.',
  deepcut: 'Way too obscure — nobody else said that!',
  krillion: 'Too rare!! You barely left the surface in Daillirk!',
};

export interface TierDefinition {
  id: TierId;
  name: string;
  score: number;
  emoji: string;
  blurb: string;
  depth: number;
  color: string;
  hex: string;
}

export const TIERS: Record<TierId, TierDefinition> = {
  plankton: {
    id: 'plankton',
    name: 'Plankton',
    score: 10,
    emoji: '🫧',
    blurb: 'The answer everyone blurts out.',
    depth: 0.08,
    color: 'var(--tier-plankton)',
    hex: '#8fa3c4',
  },
  tooclever: {
    id: 'tooclever',
    name: 'Too Clever',
    score: 15,
    emoji: '🤡',
    blurb: 'A famously “obscure” pick. Everyone reaches for it.',
    depth: 0.18,
    color: 'var(--tier-tooclever)',
    hex: '#ff9f43',
  },
  schooler: {
    id: 'schooler',
    name: 'Schooler',
    score: 30,
    emoji: '🐟',
    blurb: 'Solid — swims with the school.',
    depth: 0.36,
    color: 'var(--tier-schooler)',
    hex: '#4de3ff',
  },
  rare: {
    id: 'rare',
    name: 'Rare',
    score: 60,
    emoji: '🦑',
    blurb: 'Genuinely uncommon. Nice pull.',
    depth: 0.6,
    color: 'var(--tier-rare)',
    hex: '#ff5252',
  },
  deepcut: {
    id: 'deepcut',
    name: 'Deep Cut',
    score: 85,
    emoji: '🏮',
    blurb: 'True obscurity. Few go this deep.',
    depth: 0.82,
    color: 'var(--tier-deepcut)',
    hex: '#9d7bff',
  },
  krillion: {
    id: 'krillion',
    name: 'One in a Krilliad',
    score: 100,
    emoji: '🌟',
    blurb: 'The designated gem. Trench floor.',
    depth: 0.97,
    color: 'var(--tier-krillion)',
    hex: '#ffd166',
  },
};

export const TIER_IDS: TierId[] = Object.keys(TIERS) as TierId[];

export const TIERS_BY_DEPTH: TierDefinition[] = [...TIER_IDS]
  .map((id) => TIERS[id])
  .sort((a, b) => b.score - a.score);

export const TIERS_ASCENDING: TierDefinition[] = [...TIER_IDS]
  .map((id) => TIERS[id])
  .sort((a, b) => a.score - b.score);

export const TIERS_DAILLIRK_ASCENDING: TierDefinition[] = [...TIER_IDS]
  .map((id) => ({
    ...TIERS[id],
    score: DAILLIRK_TIER_SCORES[id],
    blurb: DAILLIRK_TIER_BLURBS[id],
    depth: 1 - TIERS[id].depth * 0.9,
  }))
  .sort((a, b) => a.score - b.score);

export const TIERS_DAILLIRK_BY_HEIGHT: TierDefinition[] = [...TIERS_DAILLIRK_ASCENDING].sort(
  (a, b) => b.score - a.score,
);

export function getTierScore(tier: TierId, polarity: GamePolarity = 'krilliad'): number {
  return polarity === 'daillirk' ? DAILLIRK_TIER_SCORES[tier] : TIERS[tier].score;
}

export function getTierBlurb(tier: TierId, polarity: GamePolarity = 'krilliad'): string {
  return polarity === 'daillirk' ? DAILLIRK_TIER_BLURBS[tier] : TIERS[tier].blurb;
}

export const MISS_EMOJI = '⬛';

export interface ScoreBand {
  min: number;
  tier: TierId;
  range: string;
  verdict: string;
}

export const SCORE_BANDS: ScoreBand[] = [
  {
    min: 0,
    tier: 'plankton',
    range: '0–150',
    verdict: 'Plankton. Plenty of ocean left down there.',
  },
  {
    min: 151,
    tier: 'schooler',
    range: '151–250',
    verdict: 'Schooler. Swimming with the school.',
  },
  {
    min: 251,
    tier: 'rare',
    range: '251–350',
    verdict: 'Rare. Below the thermocline. Nice.',
  },
  {
    min: 351,
    tier: 'deepcut',
    range: '351–449',
    verdict: 'Deep cut. Seriously deep dive.',
  },
  {
    min: 450,
    tier: 'krillion',
    range: '450+',
    verdict: 'One in a krilliad. Trench dweller. Absurd.',
  },
];

export function bandFor(score: number): ScoreBand {
  for (let i = SCORE_BANDS.length - 1; i >= 0; i--) {
    if (score >= SCORE_BANDS[i].min) return SCORE_BANDS[i];
  }
  return SCORE_BANDS[0];
}

export function marathonBandFor(score: number, rounds: number): ScoreBand {
  if (rounds <= 0) return SCORE_BANDS[0];
  const projected7 = Math.round((score / rounds) * ROUNDS_PER_DIVE);
  return bandFor(projected7);
}

export const DAILLIRK_SCORE_BANDS: ScoreBand[] = [
  {
    min: 0,
    tier: 'krillion',
    range: '0–150',
    verdict: 'Too clever by half. Stranded right above the waves.',
  },
  {
    min: 151,
    tier: 'deepcut',
    range: '151–300',
    verdict: 'Accidental quirk. Drifting lazily past the seagulls.',
  },
  {
    min: 301,
    tier: 'schooler',
    range: '301–449',
    verdict: 'Mainstream darling. Riding the cumulus jetstream.',
  },
  {
    min: 450,
    tier: 'tooclever',
    range: '450–599',
    verdict: 'Supreme crowd mind. Soaring high in the stratosphere!',
  },
  {
    min: 600,
    tier: 'plankton',
    range: '600+',
    verdict: 'Certified Peak Basic!! Orbiting at the Karman Line!',
  },
];

export function daillirkBandFor(score: number): ScoreBand {
  for (let i = DAILLIRK_SCORE_BANDS.length - 1; i >= 0; i--) {
    if (score >= DAILLIRK_SCORE_BANDS[i].min) return DAILLIRK_SCORE_BANDS[i];
  }
  return DAILLIRK_SCORE_BANDS[0];
}

export function daillirkMarathonBandFor(score: number, rounds: number): ScoreBand {
  if (rounds <= 0) return DAILLIRK_SCORE_BANDS[0];
  const projected7 = Math.round((score / rounds) * ROUNDS_PER_DIVE);
  return daillirkBandFor(projected7);
}

export function pointsToDepth(points: number): number {
  return points * METERS_PER_POINT;
}

export function buildShareText(
  mode: GameMode,
  gameNumber: number,
  score: number,
  depth: number,
  tiers: Array<TierId | null>,
  includeUrl: boolean,
  polarity: GamePolarity = 'krilliad',
): string {
  const emojis = tiers
    .map((t) => (t ? TIERS[t].emoji : MISS_EMOJI))
    .join('');

  const isDaillirk = polarity === 'daillirk';
  const title = isDaillirk ? 'Daillirk' : 'Krilliad';
  const icon = isDaillirk ? '🫧' : '🦐';
  const altPrefix = isDaillirk ? '+' : '-';

  let header = '';
  if (mode === 'daily') {
    header = `${title} Daily #${gameNumber} ${icon}`;
  } else if (mode === 'blitz') {
    header = `${title} Blitz ⚡ ${icon}`;
  } else if (mode === 'marathon') {
    header = isDaillirk ? `Daillirk Infinite Skyline ∞ ${icon}` : `Krilliad Infinite Abyss ∞ ${icon}`;
  } else {
    header = `${title} ∞ #${gameNumber} ${icon}`;
  }

  const statLine =
    mode === 'marathon'
      ? `${score.toLocaleString('en-US')} pts · ${altPrefix}${depth.toLocaleString('en-US')}m (${tiers.length} rounds)`
      : `${score}/${MAX_DIVE_SCORE} (${altPrefix}${depth.toLocaleString('en-US')}m)`;

  const base = `${header}\n${statLine}\n\n${emojis}`;
  if (!includeUrl || typeof window === 'undefined') return base;
  const suffix = isDaillirk ? '?game=daillirk' : '';
  return `${base}\n\n${window.location.origin}${window.location.pathname}${suffix}`;
}

export const MASCOT_CHARACTERS: MascotCharacter[] = [
  {
    id: 'krill',
    name: 'The Krill',
    alt: 'pixel krill buddy',
    color: '#ff5d8f',
    blub: 'blub!',
    poke: 'roll',
    pokeMs: 950,
    unlockDesc: 'Unlocked from the surface',
    unlockDives: 0,
  },
  {
    id: 'schooler',
    name: 'Schooler',
    alt: 'cyan schooler fish buddy',
    color: '#4de3ff',
    blub: 'glub!',
    poke: 'dart',
    pokeMs: 900,
    unlockDesc: 'Finish 2 dives (or unlock all)',
    unlockDives: 2,
  },
  {
    id: 'rare',
    name: 'Rare Squid',
    alt: 'crimson deep-sea squid buddy',
    color: '#ff5252',
    blub: 'blorp!',
    poke: 'jet',
    pokeMs: 1050,
    unlockDesc: 'Finish 5 dives (or unlock all)',
    unlockDives: 5,
  },
  {
    id: 'deepcut',
    name: 'Deep Cut Angler',
    alt: 'bioluminescent anglerfish buddy',
    color: '#9d7bff',
    blub: 'chomp!',
    poke: 'chomp',
    pokeMs: 950,
    unlockDesc: 'Finish 10 dives (or unlock all)',
    unlockDives: 10,
  },
  {
    id: 'mantis-shrimp',
    name: 'Mantis Shrimp',
    alt: 'tiger mantis shrimp buddy',
    color: '#ed9359',
    blub: 'pow!',
    poke: 'punch',
    pokeMs: 750,
    unlockDesc: 'Finish 18 dives (or unlock all)',
    unlockDives: 18,
  },
  {
    id: 'fossil-krill',
    name: 'Fossil Krill',
    alt: 'ivory skeletal krill buddy',
    color: '#e8cfa4',
    blub: 'rattle!',
    poke: 'roll',
    pokeMs: 950,
    unlockDesc: 'Finish 30 dives (or unlock all)',
    unlockDives: 30,
  },
  {
    id: 'leviathan',
    name: 'Leviathan',
    alt: 'abyssal leviathan krill buddy',
    color: '#b4f542',
    blub: 'grrrblub!',
    poke: 'roll',
    pokeMs: 950,
    unlockDesc: 'Finish 50 dives (or unlock all)',
    unlockDives: 50,
  },
];

export function getMascotCharacter(id: MascotId): MascotCharacter {
  return MASCOT_CHARACTERS.find((c) => c.id === id) ?? MASCOT_CHARACTERS[0];
}
