import { ROUNDS_PER_DIVE } from '../engine/tiers';
import type { PromptItem } from '../engine/types';
import { CURATED_PROMPTS } from './curatedPrompts';
import { PROCEDURAL_PROMPTS } from './proceduralPrompts';

export const ALL_PROMPTS: PromptItem[] = [...CURATED_PROMPTS, ...PROCEDURAL_PROMPTS];

const EPOCH_DATE = '2026-01-01';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function todayDateString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function dailyDiveNumber(dateStr: string): number {
  const [ey, em, ed] = EPOCH_DATE.split('-').map(Number);
  const [y, m, d] = dateStr.split('-').map(Number);
  const diffDays = Math.round(
    (Date.UTC(y, m - 1, d) - Date.UTC(ey, em - 1, ed)) / 86400000,
  );
  return Math.max(1, diffDays + 1);
}

function pickSeededSubset(pool: PromptItem[], count: number, seed: number): PromptItem[] {
  const rng = mulberry32(seed);
  const copy = [...pool];
  // Fisher-Yates partial shuffle with category diversity preference
  const picked: PromptItem[] = [];
  const usedCategories = new Set<string>();

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  for (const item of copy) {
    if (picked.length >= count) break;
    if (!usedCategories.has(item.category)) {
      picked.push(item);
      usedCategories.add(item.category);
    }
  }

  for (const item of copy) {
    if (picked.length >= count) break;
    if (!picked.includes(item)) {
      picked.push(item);
    }
  }

  return picked;
}

export function getDailyDive(dateStr: string): PromptItem[] {
  const seed = hashString(`daily:${dateStr}`);
  return pickSeededSubset(CURATED_PROMPTS, ROUNDS_PER_DIVE, seed);
}

export function getEndlessDive(diveNumber: number): PromptItem[] {
  const safeNum = Math.max(1, Math.floor(diveNumber));
  // Dives 1..18 serve handcrafted flagship prompts first; 19+ mix handcrafted & procedural forever!
  if (safeNum <= 18) {
    const seed = hashString(`endless-curated:${safeNum}`);
    if (safeNum === 1) {
      // Dive #1 guarantees flagship Krillion-style showcase variety
      const preferredIds = [
        'cur-supermarket',
        'cur-desert-animal',
        'cur-pasta',
        'cur-board-game',
        'cur-instrument',
        'cur-greek-god',
        'cur-sea-creature',
      ];
      const byId = new Map(CURATED_PROMPTS.map((p) => [p.id, p]));
      const first = preferredIds
        .map((id) => byId.get(id))
        .filter((p): p is PromptItem => !!p);
      if (first.length === ROUNDS_PER_DIVE) return first;
    }
    return pickSeededSubset(CURATED_PROMPTS, ROUNDS_PER_DIVE, seed);
  }

  const seed = hashString(`endless-all:${safeNum}`);
  // Ensure at least 3 handcrafted + 4 procedural/mixed per dive so every dive stays varied & fun
  const curatedPart = pickSeededSubset(CURATED_PROMPTS, 3, seed ^ 0x9e3779b9);
  const pickedIds = new Set(curatedPart.map((p) => p.id));
  const remainingPool = ALL_PROMPTS.filter((p) => !pickedIds.has(p.id));
  const restPart = pickSeededSubset(remainingPool, ROUNDS_PER_DIVE - curatedPart.length, seed);
  return [...curatedPart, ...restPart];
}

export function getShuffleDive(seenIds: Set<string>): {
  prompts: PromptItem[];
  resetSeen: boolean;
} {
  let unseen = ALL_PROMPTS.filter((p) => !seenIds.has(p.id));
  let resetSeen = false;
  if (unseen.length < ROUNDS_PER_DIVE) {
    unseen = ALL_PROMPTS;
    resetSeen = true;
  }
  const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  return {
    prompts: pickSeededSubset(unseen, ROUNDS_PER_DIVE, seed),
    resetSeen,
  };
}

export function getCategoryDive(
  category: string,
  seenIds: Set<string>,
): { prompts: PromptItem[]; resetSeen: boolean } {
  const pool = ALL_PROMPTS.filter((p) => p.category === category);
  const effectivePool = pool.length >= ROUNDS_PER_DIVE ? pool : ALL_PROMPTS;
  let unseen = effectivePool.filter((p) => !seenIds.has(p.id));
  let resetSeen = false;
  if (unseen.length < ROUNDS_PER_DIVE) {
    // Prefer curated prompts from this category first, then procedural
    unseen = effectivePool;
    resetSeen = true;
  }
  const curatedFirst = unseen.filter((p) => p.source === 'curated');
  const seed = (Date.now() ^ hashString(`cat:${category}`) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  if (curatedFirst.length >= ROUNDS_PER_DIVE) {
    return { prompts: pickSeededSubset(curatedFirst, ROUNDS_PER_DIVE, seed), resetSeen };
  }
  const rest = unseen.filter((p) => p.source !== 'curated');
  const picked = [
    ...pickSeededSubset(curatedFirst, curatedFirst.length, seed),
    ...pickSeededSubset(rest, ROUNDS_PER_DIVE - curatedFirst.length, seed ^ 0x5bd1e995),
  ].slice(0, ROUNDS_PER_DIVE);
  return { prompts: picked, resetSeen };
}

export function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of ALL_PROMPTS) {
    counts[p.category] = (counts[p.category] ?? 0) + 1;
  }
  return counts;
}

export function getNextMarathonPrompt(
  seenIds: Set<string>,
  preferCuratedFirst = true,
): { prompt: PromptItem; resetSeen: boolean } {
  let resetSeen = false;
  let unseen = ALL_PROMPTS.filter((p) => !seenIds.has(p.id));
  if (unseen.length === 0) {
    unseen = ALL_PROMPTS;
    resetSeen = true;
  }

  if (preferCuratedFirst) {
    const unseenCurated = unseen.filter((p) => p.source === 'curated');
    // Alternate/favor curated prompts early while mixing procedural delights cleanly
    if (unseenCurated.length > 0 && Math.random() < 0.65) {
      const idx = Math.floor(Math.random() * unseenCurated.length);
      return { prompt: unseenCurated[idx], resetSeen };
    }
  }

  const idx = Math.floor(Math.random() * unseen.length);
  return { prompt: unseen[idx], resetSeen };
}
