import { getMascotCharacter } from '../engine/tiers';
import type { CompletedDive, MascotId, UserPreferences } from '../engine/types';

const PREFS_KEY = 'krilliad:prefs:v1';
const ENDLESS_KEY = 'krilliad:endless:v1';
const DAILY_KEY = 'krilliad:daily:v1';
const MARATHON_KEY = 'krilliad:marathon:v1';
const SEEN_KEY = 'krilliad:seen:v1';

export const DEFAULT_PREFS: UserPreferences = {
  colorblindMode: false,
  lowPowerMode: false,
  reducedMotion: false,
  clearRejectedEntry: false,
  answerCorrections: false,
  shareLink: false,
  muted: false,
  character: 'krill',
  unlockAllBuddies: false,
  kevEnabled: false,
  kevEndpoint: '',
  kevApiKey: '',
};

export interface MarathonRecords {
  bestDepth: number;
  bestScore: number;
  bestRounds: number;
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

export function loadPreferences(): UserPreferences {
  const saved = safeRead<Partial<UserPreferences>>(PREFS_KEY, {});
  const merged = { ...DEFAULT_PREFS, ...saved };
  if (typeof window !== 'undefined') {
    try {
      const kevParam = new URLSearchParams(window.location.search).get('kev');
      if (kevParam && /^https?:\/\//i.test(kevParam.trim())) {
        merged.kevEnabled = true;
        merged.kevEndpoint = kevParam.trim();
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

export function loadEndlessHistory(): Record<number, CompletedDive> {
  return safeRead<Record<number, CompletedDive>>(ENDLESS_KEY, {});
}

export function saveEndlessDive(dive: CompletedDive): Record<number, CompletedDive> {
  const history = loadEndlessHistory();
  const prev = history[dive.gameNumber];
  if (!prev || dive.score >= prev.score) {
    history[dive.gameNumber] = dive;
  }
  safeWrite(ENDLESS_KEY, history);
  return history;
}

export function loadDailyHistory(): Record<string, CompletedDive> {
  return safeRead<Record<string, CompletedDive>>(DAILY_KEY, {});
}

export function saveDailyDive(dive: CompletedDive): Record<string, CompletedDive> {
  const history = loadDailyHistory();
  if (dive.dateStr) {
    const prev = history[dive.dateStr];
    if (!prev || dive.score >= prev.score) {
      history[dive.dateStr] = dive;
    }
    safeWrite(DAILY_KEY, history);
  }
  return history;
}

export function loadMarathonRecords(): MarathonRecords {
  return safeRead<MarathonRecords>(MARATHON_KEY, {
    bestDepth: 0,
    bestScore: 0,
    bestRounds: 0,
    runs: [],
  });
}

export function saveMarathonRun(dive: CompletedDive): MarathonRecords {
  const rec = loadMarathonRecords();
  const next: MarathonRecords = {
    bestDepth: Math.max(rec.bestDepth, dive.depth),
    bestScore: Math.max(rec.bestScore, dive.score),
    bestRounds: Math.max(rec.bestRounds, dive.rounds),
    runs: [dive, ...rec.runs].slice(0, 20),
  };
  safeWrite(MARATHON_KEY, next);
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

export function nextUnplayedEndlessNumber(history: Record<number, CompletedDive>): number {
  let n = 1;
  while (history[n]) n += 1;
  return n;
}

export function getTotalCompletedDives(
  endless: Record<number, CompletedDive>,
  daily: Record<string, CompletedDive>,
  marathon: MarathonRecords,
): number {
  return Object.keys(endless).length + Object.keys(daily).length + marathon.runs.length;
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
    window.localStorage.removeItem(ENDLESS_KEY);
    window.localStorage.removeItem(DAILY_KEY);
    window.localStorage.removeItem(MARATHON_KEY);
    window.localStorage.removeItem(SEEN_KEY);
  } catch {
    // ignore
  }
}
