import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DescentStage } from './components/DescentStage';
import type { DiveLogTab } from './components/DiveLogModal';
import { InputDock, type CorrectionState } from './components/InputDock';
import { ResultsScreen } from './components/ResultsScreen';
import type { CanonicalCategory } from './data/categoryOrganizer';
import {
  calculateDailyStreak,
  dailyDiveNumber,
  formatShortDate,
  getBlitzDive,
  getCategoryDive,
  getDailyDive,
  getEndlessDive,
  getNextMarathonPrompt,
  getShuffleDive,
  todayDateString,
} from './data/promptDeck';
import { playSfx } from './engine/audio';
import type { DescentEngineHandle } from './engine/descentEngine';
import { matchAnswer } from './engine/matcher';
import {
  ANSWER_MS,
  BLITZ_ANSWER_MS,
  BLITZ_PREVIEW_MS,
  MASCOT_CHARACTERS,
  PREVIEW_MS,
  ROUNDS_PER_DIVE,
  getTierBlurb,
  getTierScore,
  pointsToDepth,
} from './engine/tiers';
import type {
  CompletedDive,
  GameMode,
  GamePhase,
  GamePolarity,
  MascotCharacter,
  MatchOutcome,
  PromptItem,
  RoundResult,
  TierId,
  UserPreferences,
} from './engine/types';
import {
  applyDocumentPreferences,
  getTotalCompletedDivesAllPolarities,
  loadBlitzRecords,
  loadDailyHistory,
  loadEndlessHistory,
  loadInitialPolarity,
  loadMarathonRecords,
  loadPreferences,
  loadSeenPromptIds,
  recordSeenPromptIds,
  resetAllProgress,
  saveBlitzRun,
  saveDailyDive,
  randomUnplayedEndlessNumber,
  saveEndlessDive,
  saveMarathonRun,
  savePolarity,
  savePreferences,
} from './state/storage';

const SiteMenu = lazy(() =>
  import('./components/SiteMenu').then((m) => ({ default: m.SiteMenu })),
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })),
);
const WardrobeModal = lazy(() =>
  import('./components/WardrobeModal').then((m) => ({ default: m.WardrobeModal })),
);
const DiveLogModal = lazy(() =>
  import('./components/DiveLogModal').then((m) => ({ default: m.DiveLogModal })),
);

function buildInitialDeck(
  mode: GameMode,
  endlessNum: number,
  dailyDate: string,
  isShuffle: boolean,
  category: CanonicalCategory | null,
  seen: Set<string>,
): { prompts: PromptItem[]; resetSeen: boolean } {
  if (mode === 'daily') {
    return { prompts: getDailyDive(dailyDate), resetSeen: false };
  }
  if (mode === 'blitz') {
    return getBlitzDive(seen);
  }
  if (mode === 'marathon') {
    const first = getNextMarathonPrompt(seen, true);
    return { prompts: [first.prompt], resetSeen: first.resetSeen };
  }
  if (category) {
    return getCategoryDive(category, seen);
  }
  if (isShuffle) {
    return getShuffleDive(seen);
  }
  return { prompts: getEndlessDive(endlessNum), resetSeen: false };
}

function taglineForMode(
  m: GameMode,
  shuffleFlag: boolean,
  category: CanonicalCategory | null,
  polarity: GamePolarity,
): string {
  const noun = polarity === 'daillirk' ? 'ASCENT' : 'DIVE';
  if (m === 'daily') return `THE DAILY ${noun}`;
  if (m === 'blitz') return polarity === 'daillirk' ? 'BLITZ RISE · 10S' : 'BLITZ DIVE · 10S';
  if (m === 'marathon') return polarity === 'daillirk' ? 'THE INFINITE SKYLINE' : 'THE INFINITE ABYSS';
  if (category) return `${category.toUpperCase()} ${noun}`;
  return shuffleFlag ? 'ENDLESS SHUFFLE' : `THE ENDLESS ${noun}`;
}

function sublineForMode(m: GameMode, polarity: GamePolarity): string {
  const isDaillirk = polarity === 'daillirk';
  if (m === 'marathon') {
    return isDaillirk
      ? 'unlimited rounds · zero ceiling · ride the crowd mind into orbit'
      : 'unlimited rounds · zero ceiling · sink as deep as your brain goes';
  }
  if (m === 'blitz') {
    return isDaillirk
      ? '7 curated prompts · 10 seconds each · peak basic speedrun'
      : '7 curated prompts · 10 seconds each · high-speed sonar';
  }
  return isDaillirk
    ? '7 prompts · 25 seconds each · more basic answers soar higher'
    : '7 prompts · 25 seconds each · rarer answers sink deeper';
}

function isHotTier(tier: TierId, polarity: GamePolarity): boolean {
  if (polarity === 'daillirk') {
    return tier === 'plankton' || tier === 'tooclever';
  }
  return tier === 'rare' || tier === 'deepcut' || tier === 'krillion';
}

function PreviewCountdownPill({
  endsAt,
  paused,
  pausedMs,
  polarity,
}: {
  endsAt: number | null;
  paused: boolean;
  pausedMs: number | null;
  polarity: GamePolarity;
}) {
  const [secs, setSecs] = useState<number>(() => {
    const ms = paused && pausedMs !== null ? pausedMs : endsAt !== null ? endsAt - Date.now() : 0;
    return Math.max(1, Math.ceil(ms / 1000));
  });

  useEffect(() => {
    if (paused) {
      if (pausedMs !== null) {
        const next = Math.max(1, Math.ceil(pausedMs / 1000));
        setSecs((prev) => (prev === next ? prev : next));
      }
      return;
    }
    if (endsAt === null) return;
    const sync = () => {
      const next = Math.max(1, Math.ceil((endsAt - Date.now()) / 1000));
      setSecs((prev) => (prev === next ? prev : next));
    };
    sync();
    const id = window.setInterval(sync, 150);
    return () => window.clearInterval(id);
  }, [endsAt, paused, pausedMs]);

  return (
    <div className="ds-preview-pill ds-px">
      {polarity === 'daillirk' ? 'ascending' : 'descending'} · the clock starts in <b>{secs}</b>
    </div>
  );
}

export function App() {
  const stageRef = useRef<DescentEngineHandle | null>(null);

  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    const p = loadPreferences();
    applyDocumentPreferences(p);
    return p;
  });

  const [initialBoot] = useState(() => {
    const pol = loadInitialPolarity();
    const endless = loadEndlessHistory(pol);
    const daily = loadDailyHistory(pol);
    const marathon = loadMarathonRecords(pol);
    const blitz = loadBlitzRecords(pol);
    const seen = loadSeenPromptIds();
    const today = todayDateString();
    // ?dive=N opens a specific endless dive (shareable links); otherwise every tab starts somewhere random.
    let linkedDive = 0;
    try {
      linkedDive = Number.parseInt(new URLSearchParams(window.location.search).get('dive') ?? '', 10);
    } catch {
      linkedDive = 0;
    }
    const nextNum =
      Number.isFinite(linkedDive) && linkedDive >= 1 && linkedDive <= 99999
        ? linkedDive
        : randomUnplayedEndlessNumber(endless);
    const deck = buildInitialDeck('endless', nextNum, today, false, null, seen);
    return {
      polarity: pol,
      endless,
      daily,
      marathon,
      blitz,
      seen,
      today,
      nextNum,
      prompts: deck.prompts,
    };
  });

  const [polarity, setPolarity] = useState<GamePolarity>(initialBoot.polarity);
  const [endlessHistory, setEndlessHistory] = useState(initialBoot.endless);
  const [dailyHistory, setDailyHistory] = useState(initialBoot.daily);
  const [marathonRecords, setMarathonRecords] = useState(initialBoot.marathon);
  const [blitzRecords, setBlitzRecords] = useState(initialBoot.blitz);

  const seenRef = useRef<Set<string>>(initialBoot.seen);

  const [todayDate, setTodayDate] = useState(initialBoot.today);
  const prevTodayRef = useRef(initialBoot.today);

  const [mode, setMode] = useState<GameMode>('endless');
  const [endlessNumber, setEndlessNumber] = useState(initialBoot.nextNum);
  const [isShuffle, setIsShuffle] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CanonicalCategory | null>(null);
  const [dailyDate, setDailyDate] = useState(initialBoot.today);

  const [prompts, setPrompts] = useState<PromptItem[]>(initialBoot.prompts);

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [roundIndex, setRoundIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [landedReady, setLandedReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deepStreak, setDeepStreak] = useState(0);
  const [maxDeepStreak, setMaxDeepStreak] = useState(0);
  const [newlyUnlockedBuddy, setNewlyUnlockedBuddy] = useState<MascotCharacter | null>(null);

  const [previewEndsAt, setPreviewEndsAt] = useState<number | null>(null);
  const [answerEndsAt, setAnswerEndsAt] = useState<number | null>(null);
  const [pausedRemainingMs, setPausedRemainingMs] = useState<number | null>(null);

  const [inputValue, setInputValue] = useState('');
  const [correction, setCorrection] = useState<CorrectionState | null>(null);
  const [pendingConfirmTo, setPendingConfirmTo] = useState<string | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const [rejectSeq, setRejectSeq] = useState(0);

  // Lazy-loaded Modals
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [diveLogOpen, setDiveLogOpen] = useState(false);
  const [diveLogTab, setDiveLogTab] = useState<DiveLogTab>('endless');

  // Track tab visibility + modal pause
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const isModalOpen = menuOpen || settingsOpen || wardrobeOpen || diveLogOpen;
  const paused = isModalOpen || tabHidden;
  const pausedRemainingRef = useRef<{ phase: GamePhase; ms: number } | null>(null);
  const timeoutFiredRef = useRef(false);
  const submitSeqRef = useRef(0);
  const judgeAbortRef = useRef<AbortController | null>(null);
  const roundStartedAtRef = useRef<number>(Date.now());
  const plungeDelayTimerRef = useRef<number | null>(null);

  // Latest values in refs so timeout handler doesn't re-subscribe on every keystroke
  const inputValueRef = useRef(inputValue);
  inputValueRef.current = inputValue;
  const pendingConfirmToRef = useRef(pendingConfirmTo);
  pendingConfirmToRef.current = pendingConfirmTo;
  const rejectSeqRef = useRef(rejectSeq);
  rejectSeqRef.current = rejectSeq;
  const submittingRef = useRef(submitting);
  submittingRef.current = submitting;
  const resultsRef = useRef(results);
  resultsRef.current = results;
  const deepStreakRef = useRef(deepStreak);
  deepStreakRef.current = deepStreak;
  const promptsRef = useRef(prompts);
  promptsRef.current = prompts;
  const roundIndexRef = useRef(roundIndex);
  roundIndexRef.current = roundIndex;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const polarityRef = useRef(polarity);
  polarityRef.current = polarity;

  const activeAnswerMs = mode === 'blitz' ? BLITZ_ANSWER_MS : ANSWER_MS;
  const isDaillirk = polarity === 'daillirk';

  const abortActiveJudge = useCallback(() => {
    if (judgeAbortRef.current) {
      judgeAbortRef.current.abort();
      judgeAbortRef.current = null;
    }
  }, []);

  // Keep page title synced with Krilliad vs Daillirk polarity
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title =
        polarity === 'daillirk'
          ? 'DAILLIRK — rise to the most obvious'
          : 'KRILLIAD — dive for the rarest';
    }
  }, [polarity]);

  useEffect(() => {
    const syncToday = () => {
      const cur = todayDateString();
      setTodayDate((prev) => (prev === cur ? prev : cur));
    };
    const id = window.setInterval(syncToday, 30000);
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, []);

  useEffect(() => {
    return () => {
      abortActiveJudge();
      if (plungeDelayTimerRef.current !== null) {
        clearTimeout(plungeDelayTimerRef.current);
      }
    };
  }, [abortActiveJudge]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Freeze / resume active countdowns cleanly when modal opens or tab hides
  useEffect(() => {
    if (paused) {
      if (phase === 'preview' && previewEndsAt !== null && !pausedRemainingRef.current) {
        const ms = Math.max(0, previewEndsAt - Date.now());
        pausedRemainingRef.current = { phase: 'preview', ms };
        setPausedRemainingMs(ms);
      } else if (phase === 'answering' && answerEndsAt !== null && !pausedRemainingRef.current) {
        const ms = Math.max(0, answerEndsAt - Date.now());
        pausedRemainingRef.current = { phase: 'answering', ms };
        setPausedRemainingMs(ms);
      }
      return;
    }

    const saved = pausedRemainingRef.current;
    if (saved) {
      pausedRemainingRef.current = null;
      setPausedRemainingMs(null);
      const t = Date.now();
      if (saved.phase === 'preview' && phase === 'preview') {
        setPreviewEndsAt(t + saved.ms);
      } else if (saved.phase === 'answering' && phase === 'answering') {
        setAnswerEndsAt(t + saved.ms);
      }
    }
  }, [paused, phase, previewEndsAt, answerEndsAt]);

  // Keep engine synced with preferences and mascot
  const updatePrefs = useCallback((next: UserPreferences) => {
    setPrefs(next);
    savePreferences(next);
    stageRef.current?.setMascot(next.character);
    stageRef.current?.setPreferences({
      lowPower: next.lowPowerMode,
      reducedMotion: next.reducedMotion,
      muted: next.muted,
    });
  }, []);

  const totalDives = useMemo(
    () => getTotalCompletedDivesAllPolarities(),
    [endlessHistory, dailyHistory, marathonRecords, blitzRecords],
  );

  const dailyStreak = useMemo(
    () => calculateDailyStreak(dailyHistory, todayDate),
    [dailyHistory, todayDate],
  );

  const beginRound = useCallback(
    (
      idx: number,
      roundPrompts: PromptItem[],
      activeMode: GameMode,
      activePolarity: GamePolarity = polarityRef.current,
    ) => {
      const prompt = roundPrompts[idx];
      if (!prompt) return;

      abortActiveJudge();
      seenRef.current = recordSeenPromptIds([prompt.id]);
      const roundPreviewMs = activeMode === 'blitz' ? BLITZ_PREVIEW_MS : PREVIEW_MS;
      const t = Date.now();
      setRoundIndex(idx);
      setPhase('preview');
      setPreviewEndsAt(t + roundPreviewMs);
      setAnswerEndsAt(null);
      setPausedRemainingMs(null);
      setLandedReady(false);
      setSubmitting(false);
      setInputValue('');
      setCorrection(null);
      setPendingConfirmTo(null);
      setRejectMsg(null);
      timeoutFiredRef.current = false;
      pausedRemainingRef.current = null;
      submitSeqRef.current += 1;
      if (plungeDelayTimerRef.current !== null) {
        clearTimeout(plungeDelayTimerRef.current);
        plungeDelayTimerRef.current = null;
      }

      stageRef.current?.descendToRound(
        idx,
        prompt.text,
        ROUNDS_PER_DIVE,
        roundPreviewMs,
        activeMode,
        prompt.category,
        activePolarity,
      );
    },
    [abortActiveJudge],
  );

  const loadRun = useCallback(
    (
      nextMode: GameMode,
      opts: {
        endlessNum?: number;
        shuffle?: boolean;
        category?: CanonicalCategory | null;
        dateStr?: string;
        autoBegin?: boolean;
        polarityOverride?: GamePolarity;
      } = {},
    ) => {
      const activePolarity = opts.polarityOverride ?? polarityRef.current;
      const nextNum = Math.max(1, opts.endlessNum ?? endlessNumber);
      const nextShuffle = opts.shuffle ?? false;
      const nextCategory = opts.category ?? null;
      const nextDate = opts.dateStr ?? (nextMode === 'daily' ? todayDateString() : dailyDate);
      const deck = buildInitialDeck(
        nextMode,
        nextNum,
        nextDate,
        nextShuffle,
        nextCategory,
        seenRef.current,
      );
      if (deck.resetSeen) {
        seenRef.current = recordSeenPromptIds([], true);
      }

      abortActiveJudge();
      setMode(nextMode);
      setEndlessNumber(nextNum);
      setIsShuffle(nextShuffle);
      setActiveCategory(nextCategory);
      setDailyDate(nextDate);
      setPrompts(deck.prompts);
      setRoundIndex(0);
      setResults([]);
      setDeepStreak(0);
      setMaxDeepStreak(0);
      setNewlyUnlockedBuddy(null);
      setLandedReady(false);
      setSubmitting(false);
      setPreviewEndsAt(null);
      setAnswerEndsAt(null);
      setPausedRemainingMs(null);
      setInputValue('');
      setCorrection(null);
      setPendingConfirmTo(null);
      setRejectMsg(null);
      timeoutFiredRef.current = false;
      pausedRemainingRef.current = null;
      submitSeqRef.current += 1;
      if (plungeDelayTimerRef.current !== null) {
        clearTimeout(plungeDelayTimerRef.current);
        plungeDelayTimerRef.current = null;
      }

      stageRef.current?.intro({
        mode: nextMode,
        polarity: activePolarity,
        tagline: taglineForMode(nextMode, nextShuffle, nextCategory, activePolarity),
        subline: sublineForMode(nextMode, activePolarity),
      });

      if (opts.autoBegin && deck.prompts.length > 0) {
        playSfx('begin');
        beginRound(0, deck.prompts, nextMode, activePolarity);
      } else {
        setPhase('intro');
      }
    },
    [abortActiveJudge, beginRound, dailyDate, endlessNumber],
  );

  const switchPolarity = useCallback(
    (next: GamePolarity) => {
      if (next === polarityRef.current) return;
      savePolarity(next);
      setPolarity(next);
      polarityRef.current = next;

      if (typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          if (next === 'daillirk') {
            url.searchParams.set('game', 'daillirk');
          } else {
            url.searchParams.delete('game');
          }
          window.history.replaceState(null, '', url.toString());
        } catch {
          // ignore URL history issues
        }
      }

      const nextEndless = loadEndlessHistory(next);
      const nextDaily = loadDailyHistory(next);
      const nextMarathon = loadMarathonRecords(next);
      const nextBlitz = loadBlitzRecords(next);
      setEndlessHistory(nextEndless);
      setDailyHistory(nextDaily);
      setMarathonRecords(nextMarathon);
      setBlitzRecords(nextBlitz);

      const nextNum = randomUnplayedEndlessNumber(nextEndless);
      stageRef.current?.setPolarity(next);
      loadRun(modeRef.current, {
        endlessNum: nextNum,
        shuffle: isShuffle,
        category: activeCategory,
        dateStr: modeRef.current === 'daily' ? todayDateString() : dailyDate,
        autoBegin: false,
        polarityOverride: next,
      });
    },
    [activeCategory, dailyDate, isShuffle, loadRun],
  );

  // Auto-rollover if the local calendar day advances while on Intro in Daily mode
  useEffect(() => {
    const prevToday = prevTodayRef.current;
    if (prevToday !== todayDate) {
      prevTodayRef.current = todayDate;
      if (phase === 'intro' && mode === 'daily' && dailyDate === prevToday) {
        loadRun('daily', { dateStr: todayDate });
      }
    }
  }, [dailyDate, loadRun, mode, phase, todayDate]);

  const startNextUnlimitedDive = useCallback(() => {
    if (mode === 'marathon') {
      loadRun('marathon', { autoBegin: true });
    } else if (mode === 'blitz') {
      loadRun('blitz', { autoBegin: true });
    } else if (activeCategory) {
      loadRun('endless', { category: activeCategory, autoBegin: true });
    } else if (isShuffle) {
      loadRun('endless', { shuffle: true, autoBegin: true });
    } else if (mode === 'daily') {
      loadRun('endless', {
        endlessNum: randomUnplayedEndlessNumber(endlessHistory),
        shuffle: false,
        category: null,
        autoBegin: true,
      });
    } else {
      loadRun('endless', {
        endlessNum: randomUnplayedEndlessNumber(endlessHistory),
        shuffle: false,
        category: null,
        autoBegin: true,
      });
    }
  }, [activeCategory, endlessHistory, isShuffle, loadRun, mode]);

  const finalizeDive = useCallback(
    (finalResults: RoundResult[]) => {
      const pol = polarityRef.current;
      const beforeDives = getTotalCompletedDivesAllPolarities();
      const totalScore = finalResults.reduce((sum, r) => sum + r.score, 0);
      const totalDepth = pointsToDepth(totalScore);
      const completed: CompletedDive = {
        id: `${pol}-${mode}-${Date.now()}`,
        polarity: pol,
        mode,
        gameNumber: mode === 'daily' ? dailyDiveNumber(dailyDate) : endlessNumber,
        dateStr: mode === 'daily' ? dailyDate : undefined,
        score: totalScore,
        depth: totalDepth,
        rounds: finalResults.length,
        results: finalResults,
        completedAt: Date.now(),
      };

      if (mode === 'daily') {
        const nextDaily = saveDailyDive(completed, pol);
        setDailyHistory(nextDaily);
      } else if (mode === 'blitz') {
        const nextBlitz = saveBlitzRun(completed, pol);
        setBlitzRecords(nextBlitz);
      } else if (mode === 'marathon') {
        const nextMarathon = saveMarathonRun(completed, pol);
        setMarathonRecords(nextMarathon);
      } else if (!isShuffle && !activeCategory) {
        const nextEndless = saveEndlessDive(completed, pol);
        setEndlessHistory(nextEndless);
      }

      const afterDives = getTotalCompletedDivesAllPolarities();
      if (!prefs.unlockAllBuddies && afterDives > beforeDives) {
        const unlocked = MASCOT_CHARACTERS.find(
          (c) => beforeDives < c.unlockDives && afterDives >= c.unlockDives,
        );
        if (unlocked) {
          setNewlyUnlockedBuddy(unlocked);
          playSfx('unlock');
        }
      }

      abortActiveJudge();
      setPhase('done');
      setPreviewEndsAt(null);
      setAnswerEndsAt(null);
      setPausedRemainingMs(null);
      stageRef.current?.setUrgency(0);
      stageRef.current?.finale();
    },
    [
      abortActiveJudge,
      activeCategory,
      dailyDate,
      endlessNumber,
      isShuffle,
      mode,
      prefs.unlockAllBuddies,
    ],
  );

  const handleBeginDescent = useCallback(() => {
    playSfx('begin');
    setResults([]);
    setDeepStreak(0);
    setMaxDeepStreak(0);
    setNewlyUnlockedBuddy(null);
    beginRound(0, prompts, mode, polarity);
  }, [beginRound, mode, polarity, prompts]);

  const handleTimerExpired = useCallback(() => {
    if (timeoutFiredRef.current) return;
    timeoutFiredRef.current = true;
    abortActiveJudge();
    submitSeqRef.current += 1;

    const pol = polarityRef.current;
    const activeMode = modeRef.current;
    const rIdx = roundIndexRef.current;
    const prompt = promptsRef.current[rIdx];
    if (!prompt) return;

    const t = Date.now();
    const trimmed = inputValueRef.current.trim();
    const curResults = resultsRef.current;
    const prevScore = curResults.reduce((s, r) => s + r.score, 0);
    const elapsedMs = Math.max(100, Math.min(activeAnswerMs, t - roundStartedAtRef.current));

    // Auto-evaluate typed text on timer expiry (1:1 Krillion / Daillirk behavior)
    if (trimmed && !submittingRef.current) {
      const autoOutcome = matchAnswer(
        prompt,
        trimmed,
        false,
        pendingConfirmToRef.current,
        rejectSeqRef.current,
      );
      if (autoOutcome.kind === 'match') {
        const entry = autoOutcome.entry;
        const pts = getTierScore(entry.tier, pol);
        const newScore = prevScore + pts;
        const hot = isHotTier(entry.tier, pol);
        const nextStreak = hot ? deepStreakRef.current + 1 : 0;
        setDeepStreak(nextStreak);
        setMaxDeepStreak((m) => Math.max(m, nextStreak));
        stageRef.current?.setModeHud?.(activeMode, rIdx, nextStreak, pol);
        if (nextStreak >= 2) playSfx('streak');

        const roundRes: RoundResult = {
          promptId: prompt.id,
          promptText: prompt.text,
          rawAnswer: trimmed,
          answer: entry.display,
          displayAnswer: entry.display,
          tier: entry.tier,
          score: pts,
          quip: entry.quip,
          elapsedMs,
        };
        setResults((prev) => [...prev, roundRes]);
        setPhase('feedback');
        setSubmitting(false);
        setAnswerEndsAt(null);
        setCorrection(null);
        setPendingConfirmTo(null);
        setRejectMsg(null);
        stageRef.current?.setUrgency(0);
        stageRef.current?.submitFx(
          new DOMRect(window.innerWidth / 2 - 100, window.innerHeight - 80, 200, 44),
        );
        const subline = autoOutcome.correctedFrom
          ? `autocorrected from “${autoOutcome.correctedFrom}”`
          : (entry.quip ?? getTierBlurb(entry.tier, pol));
        plungeDelayTimerRef.current = window.setTimeout(() => {
          plungeDelayTimerRef.current = null;
          stageRef.current?.plunge(
            {
              answerText: entry.display,
              tier: entry.tier,
              points: pts,
              newScore,
              sub: subline,
              polarity: pol,
            },
            () => setLandedReady(true),
          );
        }, 150);
        return;
      }
    }

    setDeepStreak(0);
    stageRef.current?.setModeHud?.(activeMode, rIdx, 0, pol);
    const missResult: RoundResult = {
      promptId: prompt.id,
      promptText: prompt.text,
      rawAnswer: trimmed,
      answer: null,
      displayAnswer: null,
      tier: null,
      score: 0,
      elapsedMs,
    };
    setResults((prev) => [...prev, missResult]);
    setPhase('feedback');
    setSubmitting(false);
    setAnswerEndsAt(null);
    setCorrection(null);
    setPendingConfirmTo(null);
    setRejectMsg(null);
    stageRef.current?.setUrgency(0);
    stageRef.current?.plunge(
      {
        answerText: trimmed,
        tier: null,
        points: 0,
        newScore: prevScore,
        sub: trimmed
          ? pol === 'daillirk'
            ? 'never left the ground.'
            : 'never made it onto the reef.'
          : 'the clock beat you to it.',
        polarity: pol,
      },
      () => setLandedReady(true),
    );
  }, [abortActiveJudge, activeAnswerMs]);

  const handleTimerExpiredRef = useRef(handleTimerExpired);
  handleTimerExpiredRef.current = handleTimerExpired;

  // Single-shot setTimeout for phase expiry + ref-only 60ms canvas urgency push (ZERO React re-renders!)
  useEffect(() => {
    if (paused) return;

    if (phase === 'preview' && previewEndsAt !== null) {
      const waitMs = Math.max(0, previewEndsAt - Date.now());
      const timerId = window.setTimeout(() => {
        const t = Date.now();
        roundStartedAtRef.current = t;
        setPhase('answering');
        setPreviewEndsAt(null);
        setAnswerEndsAt(t + activeAnswerMs);
        timeoutFiredRef.current = false;
      }, waitMs);
      return () => clearTimeout(timerId);
    }

    if (phase === 'answering' && answerEndsAt !== null) {
      const waitMs = Math.max(0, answerEndsAt - Date.now());
      const expireTimerId = window.setTimeout(() => {
        stageRef.current?.setUrgency(1);
        handleTimerExpiredRef.current();
      }, waitMs);

      const urgencyTickId = window.setInterval(() => {
        const left = Math.max(0, answerEndsAt - Date.now());
        stageRef.current?.setUrgency(1 - left / activeAnswerMs);
      }, 60);

      return () => {
        clearTimeout(expireTimerId);
        clearInterval(urgencyTickId);
      };
    }
  }, [activeAnswerMs, answerEndsAt, paused, phase, previewEndsAt]);

  // Speculative encyclopedia lookup while typing: by the time Enter is pressed the
  // verdict is usually cached, so submitting feels instant.
  useEffect(() => {
    if (phase !== 'answering' || !prefs.liveEncyclopedia) return;
    const prompt = prompts[roundIndex];
    const text = inputValue.trim();
    if (!prompt || text.length < 3) return;
    const id = window.setTimeout(() => {
      if (matchAnswer(prompt, text, prefs.answerCorrections, null, 0).kind !== 'reject') return;
      void import('./engine/wikiJudge').then((w) => w.prefetchEncyclopedia(prompt, text));
    }, 260);
    return () => clearTimeout(id);
  }, [inputValue, phase, prefs.liveEncyclopedia, prefs.answerCorrections, prompts, roundIndex]);

  const handleSubmitAnswer = useCallback(
    async (rect: DOMRect | null, overrideText?: string) => {
      if (phase !== 'answering' || paused || submitting) return;
      const prompt = prompts[roundIndex];
      if (!prompt) return;
      const rawText = (overrideText ?? inputValue).trim();
      if (!rawText) return;

      const pol = polarityRef.current;
      const reqSeq = ++submitSeqRef.current;
      const useKev = Boolean(
        prefs.kevEnabled && (prefs.kevApiKey.trim() || prefs.kevEndpoint.trim()),
      );

      // 1) Instant synchronous local matcher
      let outcome = matchAnswer(
        prompt,
        rawText,
        prefs.answerCorrections,
        pendingConfirmTo,
        rejectSeq,
      );
      let wikiVerified = false;

      let controller: AbortController | null = null;
      const getSignal = () => {
        if (!controller) {
          abortActiveJudge();
          controller = new AbortController();
          judgeAbortRef.current = controller;
        }
        return controller.signal;
      };

      // 2) Live encyclopedia verdict. A speculative lookup already started while the
      //    player typed, so this usually resolves instantly; never block for long.
      if (outcome.kind === 'reject' && prefs.liveEncyclopedia) {
        const wiki = await import('./engine/wikiJudge');
        const peek = wiki.peekEncyclopedia(prompt, rawText);
        let wikiOutcome: MatchOutcome | null = null;
        if (peek.state === 'done') {
          wikiOutcome = peek.outcome;
        } else {
          // No "scanning" state, ever: allow an imperceptible beat for a lookup that is already
          // in flight, otherwise answer now. The lookup keeps running and is cached, so pressing
          // Enter again on the same text is instant.
          setSubmitting(true);
          wikiOutcome = await wiki.verifyForSubmit(prompt, rawText, peek.state === 'pending' ? 350 : 220);
          if (submitSeqRef.current !== reqSeq || timeoutFiredRef.current) {
            setSubmitting(false);
            return;
          }
        }
        if (wikiOutcome && wikiOutcome.kind === 'match') {
          outcome = wikiOutcome;
          wikiVerified = true;
        }
      }

      // 3) Optional Kev / OpenRouter API-key judge if configured & enabled
      if (outcome.kind === 'reject' && useKev) {
        setSubmitting(true);
        const sig = getSignal();
        const { adjudicateWithKevOnly } = await import('./engine/kevJudge');
        if (submitSeqRef.current !== reqSeq || timeoutFiredRef.current || sig.aborted) {
          setSubmitting(false);
          return;
        }
        const kevResult = await adjudicateWithKevOnly(
          prompt,
          rawText,
          prefs.answerCorrections,
          pendingConfirmTo,
          {
            enabled: true,
            endpoint: prefs.kevEndpoint,
            apiKey: prefs.kevApiKey,
            model: prefs.kevModel,
            signal: sig,
          },
        );
        if (submitSeqRef.current !== reqSeq || timeoutFiredRef.current || sig.aborted) {
          setSubmitting(false);
          return;
        }
        if (kevResult.outcome) {
          outcome = kevResult.outcome;
        }
      }

      if (judgeAbortRef.current === controller) {
        judgeAbortRef.current = null;
      }

      if (outcome.kind === 'reject') {
        setSubmitting(false);
        setRejectSeq((s) => s + 1);
        setRejectMsg(outcome.reason);
        setCorrection(null);
        setPendingConfirmTo(null);
        if (prefs.clearRejectedEntry) setInputValue('');
        stageRef.current?.rejectFx();
        return;
      }

      if (outcome.kind === 'correction') {
        setSubmitting(false);
        playSfx('submit_soft');
        setInputValue(outcome.to);
        setCorrection({ from: outcome.from, to: outcome.to });
        setPendingConfirmTo(outcome.to);
        setRejectMsg(null);
        return;
      }

      // Valid match (local exact, high-certainty autocorrect, live encyclopedia, or Kev)
      setSubmitting(true);
      setCorrection(null);
      setPendingConfirmTo(null);
      setRejectMsg(null);
      setAnswerEndsAt(null);
      stageRef.current?.setUrgency(0);
      stageRef.current?.submitFx(
        rect ?? new DOMRect(window.innerWidth / 2 - 100, window.innerHeight - 80, 200, 44),
      );

      const entry = outcome.entry;
      const pts = getTierScore(entry.tier, pol);
      const prevScore = results.reduce((s, r) => s + r.score, 0);
      const newScore = prevScore + pts;
      const elapsedMs = Math.max(100, Math.min(activeAnswerMs, Date.now() - roundStartedAtRef.current));

      const hot = isHotTier(entry.tier, pol);
      const nextStreak = hot ? deepStreak + 1 : 0;
      setDeepStreak(nextStreak);
      setMaxDeepStreak((m) => Math.max(m, nextStreak));
      stageRef.current?.setModeHud?.(mode, roundIndex, nextStreak, pol);
      if (nextStreak >= 2) {
        playSfx('streak');
      }

      const roundRes: RoundResult = {
        promptId: prompt.id,
        promptText: prompt.text,
        rawAnswer: rawText,
        answer: entry.display,
        displayAnswer: entry.display,
        tier: entry.tier,
        score: pts,
        quip: entry.quip,
        elapsedMs,
        wikiVerified,
      };

      setResults((prev) => [...prev, roundRes]);
      setPhase('feedback');

      const baseSub = entry.quip ?? getTierBlurb(entry.tier, pol);
      const tags: string[] = [];
      if (outcome.correctedFrom && !wikiVerified) {
        tags.push(`autocorrected from “${outcome.correctedFrom}”`);
      }
      tags.push(baseSub);
      if (hot && elapsedMs < (mode === 'blitz' ? 3500 : 5000)) {
        tags.push(`⚡ QUICK DRAW ${(elapsedMs / 1000).toFixed(1)}s`);
      }
      if (wikiVerified) {
        tags.push(pol === 'daillirk' ? '✦ LIVE SKY VERIFIED' : '✦ LIVE REEF VERIFIED');
      }
      const landingSub = tags.join(' · ');

      plungeDelayTimerRef.current = window.setTimeout(() => {
        plungeDelayTimerRef.current = null;
        stageRef.current?.plunge(
          {
            answerText: entry.display,
            tier: entry.tier,
            points: pts,
            newScore,
            sub: landingSub,
            polarity: pol,
          },
          () => {
            setSubmitting(false);
            setLandedReady(true);
          },
        );
      }, 150);
    },
    [
      abortActiveJudge,
      activeAnswerMs,
      deepStreak,
      inputValue,
      mode,
      paused,
      pendingConfirmTo,
      phase,
      prefs.answerCorrections,
      prefs.clearRejectedEntry,
      prefs.kevApiKey,
      prefs.kevEnabled,
      prefs.kevEndpoint,
      prefs.kevModel,
      prefs.liveEncyclopedia,
      prompts,
      rejectSeq,
      results,
      roundIndex,
      submitting,
    ],
  );

  const handleNextRoundOrSurface = useCallback(() => {
    if (phase !== 'feedback' || !landedReady) return;

    if (mode === 'marathon') {
      playSfx('descend');
      const nextPick = getNextMarathonPrompt(seenRef.current, true);
      if (nextPick.resetSeen) {
        seenRef.current = recordSeenPromptIds([nextPick.prompt.id], true);
      }
      const nextPrompts = [...prompts, nextPick.prompt];
      setPrompts(nextPrompts);
      beginRound(roundIndex + 1, nextPrompts, 'marathon', polarity);
      return;
    }

    if (roundIndex < ROUNDS_PER_DIVE - 1) {
      playSfx('descend');
      beginRound(roundIndex + 1, prompts, mode, polarity);
    } else {
      finalizeDive(results);
    }
  }, [beginRound, finalizeDive, landedReady, mode, phase, polarity, prompts, results, roundIndex]);

  // Enter shortcut to continue cleanly from feedback phase
  useEffect(() => {
    if (phase !== 'feedback' || !landedReady || isModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName)) return;
      e.preventDefault();
      handleNextRoundOrSurface();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNextRoundOrSurface, isModalOpen, landedReady, phase]);

  const isFinalClassicRound = mode !== 'marathon' && roundIndex >= ROUNDS_PER_DIVE - 1;

  const engineInitOpts = useMemo(
    () => ({
      tagline: taglineForMode('endless', false, null, initialBoot.polarity),
      subline: sublineForMode('endless', initialBoot.polarity),
      polarity: initialBoot.polarity,
      mascotId: prefs.character,
      lowPower: prefs.lowPowerMode,
      reducedMotion: prefs.reducedMotion,
      muted: prefs.muted,
      onMuteToggle: (muted: boolean) => {
        setPrefs((cur) => {
          const updated = { ...cur, muted };
          savePreferences(updated);
          return updated;
        });
      },
    }),
    // Only read initial mount values via engineInitOpts; live updates go through setMascot/setPreferences/setPolarity
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <>
      <button
        type="button"
        className="kr-menu-trigger"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(true)}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 3h16v3H2zm0 6h16v3H2zm0 6h16v3H2z" />
        </svg>
      </button>

      {phase !== 'done' && (
        <div className="kr-util-right">
          <button
            type="button"
            className="kr-util-btn"
            aria-label="Open settings"
            aria-haspopup="dialog"
            onClick={() => setSettingsOpen(true)}
          >
            <svg viewBox="0 0 20 20" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M6 4H14V6H16V14H14V16H6V14H4V6H6Z M8 1H12V4H8Z M8 16H12V19H8Z M1 8H4V12H1Z M16 8H19V12H16Z M3 3H6V6H3Z M14 3H17V6H14Z M3 14H6V17H3Z M14 14H17V17H14Z M8 8H12V12H8Z"
              />
            </svg>
          </button>

          <button
            type="button"
            className="kr-util-btn"
            aria-label="Open wardrobe"
            aria-haspopup="dialog"
            onClick={() => setWardrobeOpen(true)}
          >
            <svg viewBox="0 0 20 20" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M4 3H8V5H4Z M12 3H16V5H12Z M2 5H18V9H2Z M5 9H15V17H5Z M9 5H11V7H9Z"
              />
            </svg>
          </button>
        </div>
      )}

      <DescentStage
        ref={stageRef}
        phase={phase}
        polarity={polarity}
        opts={engineInitOpts}
        lowPower={prefs.lowPowerMode}
        reducedMotion={prefs.reducedMotion}
      >
        {phase === 'intro' && (
          <div className="ds-intro">
            <div className="ds-intro-inner">
              <div className="ds-polarity-switch" role="group" aria-label="Game polarity">
                <button
                  type="button"
                  className={`ds-polarity-btn${polarity === 'krilliad' ? ' active' : ''}`}
                  onClick={() => switchPolarity('krilliad')}
                >
                  ↓ KRILLIAD
                </button>
                <button
                  type="button"
                  className={`ds-polarity-btn daillirk-opt${polarity === 'daillirk' ? ' active' : ''}`}
                  onClick={() => switchPolarity('daillirk')}
                >
                  ↑ DAILLIRK
                </button>
              </div>

              <details className="ds-howto">
                <summary>how to play</summary>
                {isDaillirk ? (
                  <ul>
                    <li>7 prompts per ascent — or no cap in Infinite Skyline.</li>
                    <li>25 seconds to name one valid answer.</li>
                    <li>most basic answers soar highest. obscure ones stall near the surface.</li>
                    <li>Plankton = 100 pts (+1,000m)! Krillion = 10 pts (+100m).</li>
                    <li>every point lifts you 10 metres. +7,000m reaches low Earth orbit.</li>
                  </ul>
                ) : (
                  <ul>
                    <li>7 prompts per dive — or no cap in Infinite Abyss.</li>
                    <li>25 seconds to name one valid answer.</li>
                    <li>rare answers sink deep. obvious ones float near the top.</li>
                    <li>the pick that feels clever? the school thought of it too.</li>
                    <li>every point sinks you 10 metres. 700 is the trench floor.</li>
                  </ul>
                )}
              </details>

              <div className="ds-mode-pills" role="group" aria-label="Game mode">
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'endless' ? ' active' : ''}`}
                  onClick={() =>
                    loadRun('endless', {
                      endlessNum: endlessNumber,
                      shuffle: false,
                      category: null,
                    })
                  }
                >
                  {isDaillirk ? '∞ Endless Ascents' : '∞ Endless Dives'}
                </button>
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'blitz' ? ' active' : ''}`}
                  onClick={() => loadRun('blitz')}
                >
                  ⚡ Blitz 10s
                </button>
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'marathon' ? ' active' : ''}`}
                  onClick={() => loadRun('marathon')}
                >
                  {isDaillirk ? '∞∞ Infinite Skyline' : '∞∞ Infinite Abyss'}
                </button>
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'daily' ? ' active' : ''}`}
                  onClick={() => loadRun('daily', { dateStr: todayDateString() })}
                >
                  {isDaillirk ? '↑' : '↓'} Daily #{dailyDiveNumber(todayDate)} · {formatShortDate(todayDate)}
                  {dailyHistory[todayDate] ? ' ✓' : ''}
                </button>
              </div>

              <button
                type="button"
                className="ds-begin-btn"
                onClick={handleBeginDescent}
              >
                {isDaillirk ? '▲ BEGIN ASCENT ▲' : '▼ BEGIN DESCENT ▼'}
              </button>

              <div className="ds-intro-meta">
                {mode === 'endless' && !isShuffle && !activeCategory ? (
                  <div className="ds-stepper-wrap">
                    <button
                      type="button"
                      className="ds-stepper-btn"
                      disabled={endlessNumber <= 1}
                      aria-label={isDaillirk ? 'Previous endless ascent' : 'Previous endless dive'}
                      onClick={() =>
                        loadRun('endless', {
                          endlessNum: Math.max(1, endlessNumber - 1),
                          shuffle: false,
                          category: null,
                        })
                      }
                    >
                      ◀
                    </button>
                    <span>
                      {isDaillirk ? `endless ascent #${endlessNumber}` : `endless dive #${endlessNumber}`}
                    </span>
                    <button
                      type="button"
                      className="ds-stepper-btn"
                      aria-label={isDaillirk ? 'Next endless ascent' : 'Next endless dive'}
                      onClick={() =>
                        loadRun('endless', {
                          endlessNum: endlessNumber + 1,
                          shuffle: false,
                          category: null,
                        })
                      }
                    >
                      ▶
                    </button>
                  </div>
                ) : (
                  <span>
                    {mode === 'daily'
                      ? `daily #${dailyDiveNumber(dailyDate)} · ${dailyDate}${dailyStreak > 0 ? ` · 🔥 ${dailyStreak}d streak` : ''}`
                      : mode === 'blitz'
                        ? `blitz 10s · best ${isDaillirk ? '+' : '-'}${blitzRecords.bestDepth.toLocaleString('en-US')}m`
                        : mode === 'marathon'
                          ? `${isDaillirk ? 'infinite skyline' : 'infinite abyss'} · best ${isDaillirk ? '+' : '-'}${marathonRecords.bestDepth.toLocaleString('en-US')}m`
                          : activeCategory
                            ? `${activeCategory.toLowerCase()} ${isDaillirk ? 'ascent' : 'dive'} ∞`
                            : 'endless shuffle ∞'}
                  </span>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setDiveLogTab('categories');
                      setDiveLogOpen(true);
                    }}
                  >
                    CATEGORIES
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiveLogTab(mode === 'daily' ? 'daily' : 'endless');
                      setDiveLogOpen(true);
                    }}
                  >
                    {isDaillirk ? 'ASCENT LOG ⟲' : 'DIVE LOG ⟲'}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadRun('endless', { shuffle: true, category: null, autoBegin: true })}
                  >
                    SHUFFLE ∞
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {(phase === 'answering' || phase === 'feedback') && deepStreak >= 2 && (
          <div className="ds-streak-pill ds-px" aria-live="polite">
            🔥 {deepStreak}× {isDaillirk ? 'BASIC STREAK' : 'DEEP STREAK'}
          </div>
        )}

        {phase === 'preview' && (
          <PreviewCountdownPill
            endsAt={previewEndsAt}
            paused={paused}
            pausedMs={pausedRemainingMs}
            polarity={polarity}
          />
        )}

        {phase === 'answering' && (
          <InputDock
            value={inputValue}
            endsAt={answerEndsAt}
            remainingMs={paused ? (pausedRemainingMs ?? activeAnswerMs) : undefined}
            paused={paused}
            totalMs={activeAnswerMs}
            submitLabel={isDaillirk ? 'RISE' : 'DIVE'}
            correction={correction}
            rejectMsg={rejectMsg}
            rejectSeq={rejectSeq}
            submitting={submitting}
            disabled={paused}
            onChange={(next) => {
              if (submitting) {
                abortActiveJudge();
                submitSeqRef.current += 1;
                setSubmitting(false);
              }
              setInputValue(next);
              setCorrection(null);
              setPendingConfirmTo(null);
              setRejectMsg(null);
            }}
            onTypeFx={(x, y) => stageRef.current?.typeFx(x, y)}
            onSubmit={(rect) => void handleSubmitAnswer(rect)}
            onConfirmCorrection={(rect) => {
              if (correction) {
                void handleSubmitAnswer(rect, correction.to);
              }
            }}
            onDismissCorrection={() => {
              if (correction) {
                setInputValue(correction.from);
                setCorrection(null);
                setPendingConfirmTo(null);
              }
            }}
          />
        )}

        {phase === 'feedback' && landedReady && (
          <div className="ds-next-wrap" style={{ flexDirection: 'column', gap: 10 }}>
            <div className="ds-feedback-controls">
              <button
                type="button"
                className="ds-next-btn"
                onClick={handleNextRoundOrSurface}
              >
                {isFinalClassicRound
                  ? isDaillirk
                    ? 'LAND ▼'
                    : 'SURFACE ▲'
                  : isDaillirk
                    ? 'ASCEND ▲'
                    : 'DESCEND ▼'}
              </button>
              {mode === 'marathon' && (
                <button
                  type="button"
                  className="ds-surface-btn"
                  onClick={() => finalizeDive(results)}
                >
                  {isDaillirk ? 'LAND & LOG' : 'SURFACE & LOG'} ({results.length})
                </button>
              )}
              {(mode === 'endless' || mode === 'blitz') && !isFinalClassicRound && (
                <button
                  type="button"
                  className="ds-surface-btn"
                  title={isDaillirk ? 'Jump straight into a fresh ascent' : 'Jump straight into a fresh dive'}
                  onClick={startNextUnlimitedDive}
                >
                  {isDaillirk ? 'NEW ASCENT ⏭' : 'NEW DIVE ⏭'}
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <ResultsScreen
            mode={mode}
            polarity={polarity}
            gameNumber={mode === 'daily' ? dailyDiveNumber(dailyDate) : endlessNumber}
            dateStr={mode === 'daily' ? dailyDate : undefined}
            results={results}
            prompts={prompts}
            isShuffle={isShuffle}
            activeCategory={activeCategory}
            includeShareLink={prefs.shareLink}
            marathonBestDepth={marathonRecords.bestDepth}
            blitzBestDepth={blitzRecords.bestDepth}
            dailyStreak={dailyStreak}
            maxDeepStreak={maxDeepStreak}
            newlyUnlockedBuddy={newlyUnlockedBuddy}
            modalOpen={isModalOpen}
            onNextDive={startNextUnlimitedDive}
            onReplay={() =>
              loadRun(mode, {
                endlessNum: endlessNumber,
                shuffle: isShuffle,
                category: activeCategory,
                dateStr: dailyDate,
                autoBegin: true,
              })
            }
            onSwitchMode={(m) => loadRun(m, { autoBegin: m === 'marathon' || m === 'blitz' })}
            onEquipBuddy={(id) => updatePrefs({ ...prefs, character: id })}
          />
        )}
      </DescentStage>

      {menuOpen && (
        <Suspense fallback={null}>
          <SiteMenu
            open={menuOpen}
            polarity={polarity}
            currentMode={mode}
            onClose={() => setMenuOpen(false)}
            onSwitchPolarity={switchPolarity}
            onSelectMode={(m) => loadRun(m)}
            onNextEndlessNow={startNextUnlimitedDive}
            onOpenDiveLog={() => {
              setDiveLogTab(mode === 'daily' ? 'daily' : 'endless');
              setDiveLogOpen(true);
            }}
            onOpenCategories={() => {
              setDiveLogTab('categories');
              setDiveLogOpen(true);
            }}
            onOpenWardrobe={() => setWardrobeOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </Suspense>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            open={settingsOpen}
            prefs={prefs}
            onChange={updatePrefs}
            onResetProgress={() => {
              resetAllProgress();
              setEndlessHistory({});
              setDailyHistory({});
              setMarathonRecords({ bestDepth: 0, bestScore: 0, bestRounds: 0, runs: [] });
              setBlitzRecords({ bestScore: 0, bestDepth: 0, runs: [] });
              setDeepStreak(0);
              setMaxDeepStreak(0);
              setNewlyUnlockedBuddy(null);
              seenRef.current = new Set();
            }}
            onClose={() => setSettingsOpen(false)}
          />
        </Suspense>
      )}

      {wardrobeOpen && (
        <Suspense fallback={null}>
          <WardrobeModal
            open={wardrobeOpen}
            prefs={prefs}
            totalDives={totalDives}
            onChangePrefs={updatePrefs}
            onClose={() => setWardrobeOpen(false)}
          />
        </Suspense>
      )}

      {diveLogOpen && (
        <Suspense fallback={null}>
          <DiveLogModal
            open={diveLogOpen}
            polarity={polarity}
            initialTab={diveLogTab}
            currentMode={mode}
            currentEndlessNumber={endlessNumber}
            currentDailyDate={dailyDate}
            activeCategory={activeCategory}
            endlessHistory={endlessHistory}
            dailyHistory={dailyHistory}
            onSelectEndless={(num) =>
              loadRun('endless', { endlessNum: num, shuffle: false, category: null, autoBegin: true })
            }
            onSelectShuffle={() =>
              loadRun('endless', { shuffle: true, category: null, autoBegin: true })
            }
            onSelectCategory={(cat) =>
              loadRun('endless', { shuffle: false, category: cat, autoBegin: true })
            }
            onSelectDaily={(dStr) => loadRun('daily', { dateStr: dStr })}
            onClose={() => setDiveLogOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}

export default App;
