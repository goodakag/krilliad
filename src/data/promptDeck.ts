import { ROUNDS_PER_DIVE } from '../engine/tiers';
import type { PromptItem } from '../engine/types';
import { CURATED_PROMPTS } from './curatedPrompts';
import { PROCEDURAL_PROMPTS } from './proceduralPrompts';

export const ALL_PROMPTS: PromptItem[] = [...CURATED_PROMPTS, ...PROCEDURAL_PROMPTS];

// Daily numbering tracks Krillion's own calendar: #1 = 2026-07-16, new dive at midnight New York time.
const EPOCH_DATE = '2026-07-16';
const DAILY_TIME_ZONE = 'America/New_York';
let etFormatter: Intl.DateTimeFormat | null = null;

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
  try {
    etFormatter ??= new Intl.DateTimeFormat('en-CA', {
      timeZone: DAILY_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const s = etFormatter.format(now);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  } catch {
    /* fall back to the device calendar below */
  }
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function formatShortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (!m || !d || m < 1 || m > 12) return dateStr;
  return `${months[m - 1]} ${d}`;
}

export function calculateDailyStreak(
  dailyHistory: Record<string, { score: number }>,
  todayStr: string = todayDateString(),
): number {
  let cursor = dailyHistory[todayStr] ? todayStr : addDays(todayStr, -1);
  if (!dailyHistory[cursor]) return 0;
  let streak = 0;
  while (dailyHistory[cursor] && streak < 3650) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Days since the epoch (0 on 2026-07-16); negative for older archive dates. */
function dailyDayOffset(dateStr: string): number {
  const [ey, em, ed] = EPOCH_DATE.split('-').map(Number);
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ey, em - 1, ed)) / 86400000);
}

export function dailyDiveNumber(dateStr: string): number {
  return Math.max(1, dailyDayOffset(dateStr) + 1);
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickSeededSubset(pool: PromptItem[], count: number, seed: number): PromptItem[] {
  const rng = mulberry32(seed);
  const copy = shuffleInPlace([...pool], rng);
  // Fisher-Yates partial shuffle with category diversity preference
  const picked: PromptItem[] = [];
  const usedCategories = new Set<string>();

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

const dailyCycleCache = new Map<number, PromptItem[][]>();

function buildSingleCycle(
  cycleIndex: number,
  prevDayOf: Map<string, number>,
): PromptItem[][] {
  const daysPerCycle = Math.max(1, Math.floor(CURATED_PROMPTS.length / ROUNDS_PER_DIVE));
  const cooldown = Math.min(30, daysPerCycle - 2);
  const rng = mulberry32(hashString(`daily-cycle-v3:${cycleIndex}`));

  const buckets = new Map<string, PromptItem[]>();
  for (const p of CURATED_PROMPTS) {
    const arr = buckets.get(p.category) ?? [];
    arr.push(p);
    buckets.set(p.category, arr);
  }
  for (const arr of buckets.values()) {
    shuffleInPlace(arr, rng);
  }
  const catOrder = shuffleInPlace(Array.from(buckets.keys()), rng);

  const isEligible = (item: PromptItem, day: number): boolean => {
    const prevDay = prevDayOf.get(item.id);
    if (prevDay === undefined) return true;
    return daysPerCycle + day - prevDay >= cooldown;
  };

  const schedule: PromptItem[][] = [];
  for (let day = 0; day < daysPerCycle; day++) {
    const usedCats = new Set<string>();
    const dayPrompts: PromptItem[] = [];

    for (let slot = 0; slot < ROUNDS_PER_DIVE; slot++) {
      // 1) Prefer non-empty category not used today that has an eligible (cooldown-cleared) prompt
      let bestCat: string | null = null;
      let bestCount = 0;
      for (const cat of catOrder) {
        if (usedCats.has(cat)) continue;
        const arr = buckets.get(cat) ?? [];
        const eligCount = arr.filter((p) => isEligible(p, day)).length;
        if (eligCount > bestCount) {
          bestCount = eligCount;
          bestCat = cat;
        }
      }
      // 2) Any category with an eligible prompt
      if (!bestCat) {
        for (const cat of catOrder) {
          const arr = buckets.get(cat) ?? [];
          const eligCount = arr.filter((p) => isEligible(p, day)).length;
          if (eligCount > bestCount) {
            bestCount = eligCount;
            bestCat = cat;
          }
        }
      }
      // 3) Safety fallback to any remaining prompt (preferring largest gap)
      if (!bestCat) {
        for (const cat of catOrder) {
          const arr = buckets.get(cat) ?? [];
          if (arr.length > bestCount) {
            bestCount = arr.length;
            bestCat = cat;
          }
        }
      }
      if (!bestCat) break;

      const bucket = buckets.get(bestCat)!;
      let pickIdx = bucket.findIndex((p) => isEligible(p, day));
      if (pickIdx < 0) {
        // Choose oldest seen from previous cycle as fallback
        pickIdx = 0;
        let oldest = prevDayOf.get(bucket[0].id) ?? -999;
        for (let k = 1; k < bucket.length; k++) {
          const pd = prevDayOf.get(bucket[k].id) ?? -999;
          if (pd < oldest) {
            oldest = pd;
            pickIdx = k;
          }
        }
      }

      const [item] = bucket.splice(pickIdx, 1);
      dayPrompts.push(item);
      usedCats.add(bestCat);
    }

    shuffleInPlace(dayPrompts, rng);
    schedule.push(dayPrompts);
  }

  return schedule;
}

function buildDailyCycleSchedule(cycleIndex: number): PromptItem[][] {
  const existing = dailyCycleCache.get(cycleIndex);
  if (existing) return existing;

  for (let c = 0; c <= cycleIndex; c++) {
    if (dailyCycleCache.has(c)) continue;
    const prevSchedule = c > 0 ? dailyCycleCache.get(c - 1) : undefined;
    const prevDayOf = new Map<string, number>();
    if (prevSchedule) {
      prevSchedule.forEach((dayPrompts, dIdx) => {
        for (const p of dayPrompts) {
          prevDayOf.set(p.id, dIdx);
        }
      });
    }
    dailyCycleCache.set(c, buildSingleCycle(c, prevDayOf));
  }

  return dailyCycleCache.get(cycleIndex)!;
}

export function getDailyDive(dateStr: string): PromptItem[] {
  // Older archive dates keep their own unique dive (negative offsets wrap into far cycles).
  const offset = dailyDayOffset(dateStr);
  const dayIndex = offset >= 0 ? offset : 1_000_000 + offset;
  const daysPerCycle = Math.max(1, Math.floor(CURATED_PROMPTS.length / ROUNDS_PER_DIVE));
  const cycleIndex = Math.floor(dayIndex / daysPerCycle);
  const slotInCycle = dayIndex % daysPerCycle;
  const schedule = buildDailyCycleSchedule(cycleIndex);
  return schedule[slotInCycle] ?? CURATED_PROMPTS.slice(0, ROUNDS_PER_DIVE);
}

export function getBlitzDive(seenIds: Set<string>): {
  prompts: PromptItem[];
  resetSeen: boolean;
} {
  let unseen = CURATED_PROMPTS.filter((p) => !seenIds.has(p.id));
  let resetSeen = false;
  if (unseen.length < ROUNDS_PER_DIVE) {
    unseen = CURATED_PROMPTS;
    resetSeen = true;
  }
  const seed = (Date.now() ^ hashString('blitz') ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  return {
    prompts: pickSeededSubset(unseen, ROUNDS_PER_DIVE, seed),
    resetSeen,
  };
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
