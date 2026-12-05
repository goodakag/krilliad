import { getMascotCharacter } from '../engine/tiers';
import type { CompletedDive, GamePolarity, MascotId, UserPreferences } from '../engine/types';

const PREFS_KEY = 'krilliad:prefs:v1';
const POLARITY_KEY = 'krilliad:polarity:v1';
const SEEN_KEY = 'krilliad:seen:v1';

function keyFor(polarity: GamePolarity, kind: 'endless' | 'daily' | 'marathon' | 'blitz'): string {
  const prefix = polarity === 'daillirk' ? 'daillirk' : 'krilliad';
  return `${prefix}:${kind}:v1`;
}

export const DEFAULT_PREFS: UserPreferences = {
  colorblindMode: false,
  lowPowerMode: false,
  reducedMotion: false,
  clearRejectedEntry: false,
  answerCorrections: false,
  liveEncyclopedia: true,
  shareLink: false,
  muted: false,
  character: 'krill',
  unlockAllBuddies: false,
  kevEnabled: false,
  kevEndpoint: '',
  kevApiKey: '',
  kevModel: '',
};

export interface MarathonRecords {
  bestDepth: number;
  bestScore: number;
  bestRounds: number;
  runs: CompletedDive[];
}

export interface BlitzRecords {
  bestScore: number;
  bestDepth: number;
  runs: CompletedDive[];
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / private-browsing failures
  }
}

export function loadInitialPolarity(): GamePolarity {
  if (typeof window !== 'undefined') {
    try {
      const q = new URLSearchParams(window.location.search).get('game')?.toLowerCase();
      if (q === 'daillirk') return 'daillirk';
      if (q === 'krilliad' || q === 'krillion') return 'krilliad';
      if (window.location.hash.toLowerCase().includes('daillirk')) return 'daillirk';
    } catch {
      // ignore URL parsing errors
    }
  }
  const saved = safeRead<string>(POLARITY_KEY, 'krilliad');
  return saved === 'daillirk' ? 'daillirk' : 'krilliad';
}

export function savePolarity(polarity: GamePolarity): void {
  safeWrite(POLARITY_KEY, polarity);
}

export function loadPreferences(): UserPreferences {
  const saved = safeRead<Partial<UserPreferences>>(PREFS_KEY, {});
  const merged = { ...DEFAULT_PREFS, ...saved };
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const kevParam = params.get('kev');
      const keyParam = params.get('kevKey') || params.get('openrouter');
      if (kevParam && /^https?:\/\//i.test(kevParam.trim())) {
        merged.kevEnabled = true;
        merged.kevEndpoint = kevParam.trim();
      }
      if (keyParam && keyParam.trim()) {
        merged.kevEnabled = true;
        merged.kevApiKey = keyParam.trim();
      }
    } catch {
      // ignore URL parsing errors
    }
  }
  return merged;
}

export function savePreferences(prefs: UserPreferences): void {
  safeWrite(PREFS_KEY, prefs);
  applyDocumentPreferences(prefs);
}

export function applyDocumentPreferences(prefs: UserPreferences): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('colorblind', prefs.colorblindMode);
}

export function loadEndlessHistory(polarity: GamePolarity = 'krilliad'): Record<number, CompletedDive> {
  return safeRead<Record<number, CompletedDive>>(keyFor(polarity, 'endless'), {});
}

export function saveEndlessDive(
  dive: CompletedDive,
  polarity: GamePolarity = dive.polarity ?? 'krilliad',
): Record<number, CompletedDive> {
  const history = loadEndlessHistory(polarity);
  const prev = history[dive.gameNumber];
  if (!prev || dive.score >= prev.score) {
    history[dive.gameNumber] = { ...dive, polarity };
  }
  safeWrite(keyFor(polarity, 'endless'), history);
  return history;
}

export function loadDailyHistory(polarity: GamePolarity = 'krilliad'): Record<string, CompletedDive> {
  return safeRead<Record<string, CompletedDive>>(keyFor(polarity, 'daily'), {});
}

export function saveDailyDive(
  dive: CompletedDive,
  polarity: GamePolarity = dive.polarity ?? 'krilliad',
): Record<string, CompletedDive> {
  const history = loadDailyHistory(polarity);
  if (dive.dateStr) {
    const prev = history[dive.dateStr];
    if (!prev || dive.score >= prev.score) {
      history[dive.dateStr] = { ...dive, polarity };
    }
    safeWrite(keyFor(polarity, 'daily'), history);
  }
  return history;
}

export function loadMarathonRecords(polarity: GamePolarity = 'krilliad'): MarathonRecords {
  return safeRead<MarathonRecords>(keyFor(polarity, 'marathon'), {
    bestDepth: 0,
    bestScore: 0,
    bestRounds: 0,
    runs: [],
  });
}

export function saveMarathonRun(
  dive: CompletedDive,
  polarity: GamePolarity = dive.polarity ?? 'krilliad',
): MarathonRecords {
  const rec = loadMarathonRecords(polarity);
  const next: MarathonRecords = {
    bestDepth: Math.max(rec.bestDepth, dive.depth),
    bestScore: Math.max(rec.bestScore, dive.score),
    bestRounds: Math.max(rec.bestRounds, dive.rounds),
    runs: [{ ...dive, polarity }, ...rec.runs].slice(0, 20),
  };
  safeWrite(keyFor(polarity, 'marathon'), next);
  return next;
}

export function loadBlitzRecords(polarity: GamePolarity = 'krilliad'): BlitzRecords {
  return safeRead<BlitzRecords>(keyFor(polarity, 'blitz'), {
    bestScore: 0,
    bestDepth: 0,
    runs: [],
  });
}

export function saveBlitzRun(
  dive: CompletedDive,
  polarity: GamePolarity = dive.polarity ?? 'krilliad',
): BlitzRecords {
  const rec = loadBlitzRecords(polarity);
  const next: BlitzRecords = {
    bestScore: Math.max(rec.bestScore, dive.score),
    bestDepth: Math.max(rec.bestDepth, dive.depth),
    runs: [{ ...dive, polarity }, ...rec.runs].slice(0, 20),
  };
  safeWrite(keyFor(polarity, 'blitz'), next);
  return next;
}

export function loadSeenPromptIds(): Set<string> {
  const arr = safeRead<string[]>(SEEN_KEY, []);
  return new Set(Array.isArray(arr) ? arr : []);
}

export function recordSeenPromptIds(ids: string[], reset = false): Set<string> {
  const set = reset ? new Set<string>() : loadSeenPromptIds();
  for (const id of ids) set.add(id);
  const capped = Array.from(set).slice(-1200);
  safeWrite(SEEN_KEY, capped);
  return new Set(capped);
}

/** A random endless dive the player hasn't finished yet: every tab opens somewhere new. */
export function randomUnplayedEndlessNumber(
  history: Record<number, CompletedDive>,
  max = 9999,
  rand: () => number = Math.random,
): number {
  for (let i = 0; i < 400; i++) {
    const n = 1 + Math.floor(rand() * max);
    if (!history[n]) return n;
  }
  return nextUnplayedEndlessNumber(history);
}

export function nextUnplayedEndlessNumber(history: Record<number, CompletedDive>): number {
  let n = 1;
  while (history[n]) n += 1;
  return n;
}

export function getTotalCompletedDives(
  endless: Record<number, CompletedDive>,
  daily: Record<string, CompletedDive>,
  marathon: MarathonRecords,
  blitz: BlitzRecords = { bestScore: 0, bestDepth: 0, runs: [] },
): number {
  return (
    Object.keys(endless).length +
    Object.keys(daily).length +
    marathon.runs.length +
    blitz.runs.length
  );
}

export function getTotalCompletedDivesAllPolarities(): number {
  return (
    getTotalCompletedDives(
      loadEndlessHistory('krilliad'),
      loadDailyHistory('krilliad'),
      loadMarathonRecords('krilliad'),
      loadBlitzRecords('krilliad'),
    ) +
    getTotalCompletedDives(
      loadEndlessHistory('daillirk'),
      loadDailyHistory('daillirk'),
      loadMarathonRecords('daillirk'),
      loadBlitzRecords('daillirk'),
    )
  );
}

export function isBuddyUnlocked(
  id: MascotId,
  totalDives: number,
  prefs: UserPreferences,
): boolean {
  if (prefs.unlockAllBuddies) return true;
  const char = getMascotCharacter(id);
  return totalDives >= char.unlockDives;
}

export function resetAllProgress(): void {
  try {
    for (const pol of ['krilliad', 'daillirk'] as const) {
      for (const kind of ['endless', 'daily', 'marathon', 'blitz'] as const) {
        window.localStorage.removeItem(keyFor(pol, kind));
      }
    }
    window.localStorage.removeItem(SEEN_KEY);
  } catch {
    // ignore
  }
}
