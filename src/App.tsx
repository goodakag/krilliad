import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DescentStage } from './components/DescentStage';
import { DiveLogModal, type DiveLogTab } from './components/DiveLogModal';
import { InputDock, type CorrectionState } from './components/InputDock';
import { ResultsScreen } from './components/ResultsScreen';
import { SettingsModal } from './components/SettingsModal';
import { SiteMenu } from './components/SiteMenu';
import { WardrobeModal } from './components/WardrobeModal';
import type { CanonicalCategory } from './data/categoryOrganizer';
import {
  dailyDiveNumber,
  getCategoryDive,
  getDailyDive,
  getEndlessDive,
  getNextMarathonPrompt,
  getShuffleDive,
  todayDateString,
} from './data/promptDeck';
import { playSfx } from './engine/audio';
import type { DescentEngineHandle } from './engine/descentEngine';
import { adjudicateAnswer } from './engine/kevJudge';
import { matchAnswer } from './engine/matcher';
import {
  ANSWER_MS,
  PREVIEW_MS,
  ROUNDS_PER_DIVE,
  TIERS,
  pointsToDepth,
} from './engine/tiers';
import type {
  CompletedDive,
  GameMode,
  GamePhase,
  PromptItem,
  RoundResult,
  UserPreferences,
} from './engine/types';
import {
  applyDocumentPreferences,
  getTotalCompletedDives,
  loadDailyHistory,
  loadEndlessHistory,
  loadMarathonRecords,
  loadPreferences,
  loadSeenPromptIds,
  nextUnplayedEndlessNumber,
  recordSeenPromptIds,
  resetAllProgress,
  saveDailyDive,
  saveEndlessDive,
  saveMarathonRun,
  savePreferences,
} from './state/storage';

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

export function App() {
  const stageRef = useRef<DescentEngineHandle | null>(null);

  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    const p = loadPreferences();
    applyDocumentPreferences(p);
    return p;
  });

  const [endlessHistory, setEndlessHistory] = useState(() => loadEndlessHistory());
  const [dailyHistory, setDailyHistory] = useState(() => loadDailyHistory());
  const [marathonRecords, setMarathonRecords] = useState(() => loadMarathonRecords());

  const seenRef = useRef<Set<string>>(loadSeenPromptIds());

  const [mode, setMode] = useState<GameMode>('endless');
  const [endlessNumber, setEndlessNumber] = useState(() =>
    nextUnplayedEndlessNumber(loadEndlessHistory()),
  );
  const [isShuffle, setIsShuffle] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CanonicalCategory | null>(null);
  const [dailyDate, setDailyDate] = useState(() => todayDateString());

  const [prompts, setPrompts] = useState<PromptItem[]>(() => {
    const init = buildInitialDeck(
      'endless',
      nextUnplayedEndlessNumber(loadEndlessHistory()),
      todayDateString(),
      false,
      null,
      seenRef.current,
    );
    return init.prompts;
  });

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [roundIndex, setRoundIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [landedReady, setLandedReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [now, setNow] = useState(() => Date.now());
  const [previewEndsAt, setPreviewEndsAt] = useState<number | null>(null);
  const [answerEndsAt, setAnswerEndsAt] = useState<number | null>(null);

  const [inputValue, setInputValue] = useState('');
  const [correction, setCorrection] = useState<CorrectionState | null>(null);
  const [pendingConfirmTo, setPendingConfirmTo] = useState<string | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const [rejectSeq, setRejectSeq] = useState(0);

  // Modals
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
  const plungeDelayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (plungeDelayTimerRef.current !== null) {
        clearTimeout(plungeDelayTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Freeze / resume active countdowns cleanly when modal opens or tab hides
  useEffect(() => {
    if (paused) {
      if (phase === 'preview' && previewEndsAt !== null && !pausedRemainingRef.current) {
        pausedRemainingRef.current = {
          phase: 'preview',
          ms: Math.max(0, previewEndsAt - Date.now()),
        };
      } else if (phase === 'answering' && answerEndsAt !== null && !pausedRemainingRef.current) {
        pausedRemainingRef.current = {
          phase: 'answering',
          ms: Math.max(0, answerEndsAt - Date.now()),
        };
      }
      return;
    }

    const saved = pausedRemainingRef.current;
    if (saved) {
      pausedRemainingRef.current = null;
      const t = Date.now();
      setNow(t);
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
    () => getTotalCompletedDives(endlessHistory, dailyHistory, marathonRecords),
    [endlessHistory, dailyHistory, marathonRecords],
  );

  const taglineForMode = (
    m: GameMode,
    shuffleFlag: boolean,
    category: CanonicalCategory | null,
  ) => {
    if (m === 'daily') return 'THE DAILY DIVE';
    if (m === 'marathon') return 'THE INFINITE ABYSS';
    if (category) return `${category.toUpperCase()} DIVE`;
    return shuffleFlag ? 'ENDLESS SHUFFLE' : 'THE ENDLESS DIVE';
  };

  const sublineForMode = (m: GameMode) => {
    if (m === 'marathon') {
      return 'unlimited rounds · zero ceiling · sink as deep as your brain goes';
    }
    return '7 prompts · 25 seconds each · rarer answers sink deeper';
  };

  const beginRound = useCallback(
    (idx: number, roundPrompts: PromptItem[], activeMode: GameMode) => {
      const prompt = roundPrompts[idx];
      if (!prompt) return;

      seenRef.current = recordSeenPromptIds([prompt.id]);
      const t = Date.now();
      setNow(t);
      setRoundIndex(idx);
      setPhase('preview');
      setPreviewEndsAt(t + PREVIEW_MS);
      setAnswerEndsAt(null);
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
        PREVIEW_MS,
        activeMode,
        prompt.category,
      );
    },
    [],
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
      } = {},
    ) => {
      const nextNum = Math.max(1, opts.endlessNum ?? endlessNumber);
      const nextShuffle = opts.shuffle ?? false;
      const nextCategory = opts.category ?? null;
      const nextDate = opts.dateStr ?? dailyDate;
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

      setMode(nextMode);
      setEndlessNumber(nextNum);
      setIsShuffle(nextShuffle);
      setActiveCategory(nextCategory);
      setDailyDate(nextDate);
      setPrompts(deck.prompts);
      setRoundIndex(0);
      setResults([]);
      setLandedReady(false);
      setSubmitting(false);
      setPreviewEndsAt(null);
      setAnswerEndsAt(null);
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
        tagline: taglineForMode(nextMode, nextShuffle, nextCategory),
        subline: sublineForMode(nextMode),
      });

      if (opts.autoBegin && deck.prompts.length > 0) {
        playSfx('begin');
        beginRound(0, deck.prompts, nextMode);
      } else {
        setPhase('intro');
      }
    },
    [beginRound, dailyDate, endlessNumber],
  );

  const startNextUnlimitedDive = useCallback(() => {
    if (mode === 'marathon') {
      loadRun('marathon', { autoBegin: true });
    } else if (activeCategory) {
      loadRun('endless', { category: activeCategory, autoBegin: true });
    } else if (isShuffle) {
      loadRun('endless', { shuffle: true, autoBegin: true });
    } else if (mode === 'daily') {
      loadRun('endless', {
        endlessNum: nextUnplayedEndlessNumber(endlessHistory),
        shuffle: false,
        category: null,
        autoBegin: true,
      });
    } else {
      loadRun('endless', {
        endlessNum: endlessNumber + 1,
        shuffle: false,
        category: null,
        autoBegin: true,
      });
    }
  }, [activeCategory, endlessHistory, endlessNumber, isShuffle, loadRun, mode]);

  const finalizeDive = useCallback(
    (finalResults: RoundResult[]) => {
      const totalScore = finalResults.reduce((sum, r) => sum + r.score, 0);
      const totalDepth = pointsToDepth(totalScore);
      const completed: CompletedDive = {
        id: `${mode}-${Date.now()}`,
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
        setDailyHistory(saveDailyDive(completed));
      } else if (mode === 'marathon') {
        setMarathonRecords(saveMarathonRun(completed));
      } else if (!isShuffle && !activeCategory) {
        setEndlessHistory(saveEndlessDive(completed));
      }

      setPhase('done');
      setPreviewEndsAt(null);
      setAnswerEndsAt(null);
      stageRef.current?.setUrgency(0);
      stageRef.current?.finale();
    },
    [activeCategory, dailyDate, endlessNumber, isShuffle, mode],
  );

  const handleBeginDescent = useCallback(() => {
    playSfx('begin');
    setResults([]);
    beginRound(0, prompts, mode);
  }, [beginRound, mode, prompts]);

  // 50ms clock tick for preview countdown, answer sonar, urgency, and timeout
  useEffect(() => {
    if (paused) return;
    if (phase !== 'preview' && phase !== 'answering') return;

    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);

      if (phase === 'preview' && previewEndsAt !== null && t >= previewEndsAt) {
        setPhase('answering');
        setPreviewEndsAt(null);
        setAnswerEndsAt(t + ANSWER_MS);
        timeoutFiredRef.current = false;
        return;
      }

      if (phase === 'answering' && answerEndsAt !== null) {
        const left = Math.max(0, answerEndsAt - t);
        stageRef.current?.setUrgency(1 - left / ANSWER_MS);

        if (left <= 0 && !timeoutFiredRef.current) {
          timeoutFiredRef.current = true;
          const prompt = prompts[roundIndex];
          if (!prompt) return;
          const trimmed = inputValue.trim();
          const prevScore = results.reduce((s, r) => s + r.score, 0);

          // Auto-evaluate typed text on timer expiry (1:1 Krillion behavior)
          if (trimmed && !submitting) {
            const autoOutcome = matchAnswer(prompt, trimmed, false, pendingConfirmTo, rejectSeq);
            if (autoOutcome.kind === 'match') {
              const entry = autoOutcome.entry;
              const pts = TIERS[entry.tier].score;
              const newScore = prevScore + pts;
              const roundRes: RoundResult = {
                promptId: prompt.id,
                promptText: prompt.text,
                rawAnswer: trimmed,
                answer: entry.display,
                displayAnswer: entry.display,
                tier: entry.tier,
                score: pts,
                quip: entry.quip,
              };
              setResults((prev) => [...prev, roundRes]);
              setPhase('feedback');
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
                : (entry.quip ?? TIERS[entry.tier].blurb);
              plungeDelayTimerRef.current = window.setTimeout(() => {
                plungeDelayTimerRef.current = null;
                stageRef.current?.plunge(
                  {
                    answerText: entry.display,
                    tier: entry.tier,
                    points: pts,
                    newScore,
                    sub: subline,
                  },
                  () => setLandedReady(true),
                );
              }, 150);
              return;
            }
          }

          const missResult: RoundResult = {
            promptId: prompt.id,
            promptText: prompt.text,
            rawAnswer: trimmed,
            answer: null,
            displayAnswer: null,
            tier: null,
            score: 0,
          };
          setResults((prev) => [...prev, missResult]);
          setPhase('feedback');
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
              sub: trimmed ? 'never made it onto the reef.' : 'the clock beat you to it.',
            },
            () => setLandedReady(true),
          );
        }
      }
    }, 50);

    return () => clearInterval(id);
  }, [
    answerEndsAt,
    inputValue,
    paused,
    pendingConfirmTo,
    phase,
    previewEndsAt,
    prompts,
    rejectSeq,
    results,
    roundIndex,
    submitting,
  ]);

  const handleSubmitAnswer = useCallback(
    async (rect: DOMRect | null, overrideText?: string) => {
      if (phase !== 'answering' || paused || submitting) return;
      const prompt = prompts[roundIndex];
      if (!prompt) return;
      const rawText = (overrideText ?? inputValue).trim();
      if (!rawText) return;

      const reqSeq = ++submitSeqRef.current;
      const useKev = Boolean(prefs.kevEnabled && prefs.kevEndpoint.trim());

      // Run instant synchronous local matcher first; only call optional Advanced Kev if enabled & local rejected
      let outcome = matchAnswer(
        prompt,
        rawText,
        prefs.answerCorrections,
        pendingConfirmTo,
        rejectSeq,
      );

      if (outcome.kind === 'reject' && useKev) {
        setSubmitting(true);
        outcome = await adjudicateAnswer(
          prompt,
          rawText,
          prefs.answerCorrections,
          pendingConfirmTo,
          rejectSeq,
          { enabled: true, endpoint: prefs.kevEndpoint, apiKey: prefs.kevApiKey },
        );
        if (submitSeqRef.current !== reqSeq || timeoutFiredRef.current) {
          setSubmitting(false);
          return;
        }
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

      // Valid match (exact or auto-accepted high-certainty typo)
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
      const pts = TIERS[entry.tier].score;
      const prevScore = results.reduce((s, r) => s + r.score, 0);
      const newScore = prevScore + pts;

      const roundRes: RoundResult = {
        promptId: prompt.id,
        promptText: prompt.text,
        rawAnswer: rawText,
        answer: entry.display,
        displayAnswer: entry.display,
        tier: entry.tier,
        score: pts,
        quip: entry.quip,
      };

      setResults((prev) => [...prev, roundRes]);
      setPhase('feedback');

      const baseSub = entry.quip ?? TIERS[entry.tier].blurb;
      const landingSub = outcome.correctedFrom
        ? `autocorrected from “${outcome.correctedFrom}” · ${baseSub}`
        : baseSub;

      plungeDelayTimerRef.current = window.setTimeout(() => {
        plungeDelayTimerRef.current = null;
        stageRef.current?.plunge(
          {
            answerText: entry.display,
            tier: entry.tier,
            points: pts,
            newScore,
            sub: landingSub,
          },
          () => {
            setSubmitting(false);
            setLandedReady(true);
          },
        );
      }, 150);
    },
    [
      inputValue,
      paused,
      pendingConfirmTo,
      phase,
      prefs.answerCorrections,
      prefs.clearRejectedEntry,
      prefs.kevApiKey,
      prefs.kevEnabled,
      prefs.kevEndpoint,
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
      beginRound(roundIndex + 1, nextPrompts, 'marathon');
      return;
    }

    if (roundIndex < ROUNDS_PER_DIVE - 1) {
      playSfx('descend');
      beginRound(roundIndex + 1, prompts, mode);
    } else {
      finalizeDive(results);
    }
  }, [beginRound, finalizeDive, landedReady, mode, phase, prompts, results, roundIndex]);

  // Enter shortcut to descend cleanly from feedback phase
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

  const previewSeconds =
    phase === 'preview' && previewEndsAt !== null
      ? Math.max(1, Math.ceil((previewEndsAt - now) / 1000))
      : 0;
  const answerRemainingMs =
    phase === 'answering' && answerEndsAt !== null
      ? Math.max(0, answerEndsAt - now)
      : ANSWER_MS;

  const isFinalClassicRound = mode !== 'marathon' && roundIndex >= ROUNDS_PER_DIVE - 1;

  const engineInitOpts = useMemo(
    () => ({
      tagline: taglineForMode('endless', false, null),
      subline: sublineForMode('endless'),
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
    // Only read initial mount values via engineInitOpts; live updates go through setMascot/setPreferences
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
        opts={engineInitOpts}
        lowPower={prefs.lowPowerMode}
        reducedMotion={prefs.reducedMotion}
      >
        {phase === 'intro' && (
          <div className="ds-intro">
            <div className="ds-intro-inner">
              <details className="ds-howto">
                <summary>how to play</summary>
                <ul>
                  <li>7 prompts per dive — or no cap in Infinite Abyss.</li>
                  <li>25 seconds to name one valid answer.</li>
                  <li>rare answers sink deep. obvious ones float near the top.</li>
                  <li>the pick that feels clever? the school thought of it too.</li>
                  <li>every point sinks you 10 metres. 700 is the trench floor.</li>
                </ul>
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
                  ∞ Endless Dives
                </button>
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'marathon' ? ' active' : ''}`}
                  onClick={() => loadRun('marathon')}
                >
                  ∞∞ Infinite Abyss
                </button>
                <button
                  type="button"
                  className={`ds-mode-pill${mode === 'daily' ? ' active' : ''}`}
                  onClick={() => loadRun('daily', { dateStr: todayDateString() })}
                >
                  ↓ Daily #{dailyDiveNumber(todayDateString())}
                </button>
              </div>

              <button
                type="button"
                className="ds-begin-btn"
                onClick={handleBeginDescent}
              >
                ▼ BEGIN DESCENT ▼
              </button>

              <div className="ds-intro-meta">
                {mode === 'endless' && !isShuffle && !activeCategory ? (
                  <div className="ds-stepper-wrap">
                    <button
                      type="button"
                      className="ds-stepper-btn"
                      disabled={endlessNumber <= 1}
                      aria-label="Previous endless dive"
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
                    <span>endless dive #{endlessNumber}</span>
                    <button
                      type="button"
                      className="ds-stepper-btn"
                      aria-label="Next endless dive"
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
                      ? `daily #${dailyDiveNumber(dailyDate)} · ${dailyDate}`
                      : mode === 'marathon'
                        ? `infinite abyss · best ${marathonRecords.bestDepth.toLocaleString('en-US')}m`
                        : activeCategory
                          ? `${activeCategory.toLowerCase()} dive ∞`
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
                    DIVE LOG ⟲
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

        {phase === 'preview' && (
          <div className="ds-preview-pill ds-px">
            descending · the clock starts in <b>{previewSeconds}</b>
          </div>
        )}

        {phase === 'answering' && (
          <InputDock
            value={inputValue}
            remainingMs={answerRemainingMs}
            correction={correction}
            rejectMsg={rejectMsg}
            rejectSeq={rejectSeq}
            submitting={submitting}
            disabled={paused}
            onChange={(next) => {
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
          <div className="ds-next-wrap">
            <button
              type="button"
              className="ds-next-btn"
              onClick={handleNextRoundOrSurface}
            >
              {isFinalClassicRound ? 'SURFACE ▲' : 'DESCEND ▼'}
            </button>
            {mode === 'marathon' && (
              <button
                type="button"
                className="ds-surface-btn"
                onClick={() => finalizeDive(results)}
              >
                SURFACE &amp; LOG ({results.length})
              </button>
            )}
            {mode === 'endless' && !isFinalClassicRound && (
              <button
                type="button"
                className="ds-surface-btn"
                title="Jump straight into a fresh dive"
                onClick={startNextUnlimitedDive}
              >
                NEW DIVE ⏭
              </button>
            )}
          </div>
        )}

        {phase === 'done' && (
          <ResultsScreen
            mode={mode}
            gameNumber={mode === 'daily' ? dailyDiveNumber(dailyDate) : endlessNumber}
            dateStr={mode === 'daily' ? dailyDate : undefined}
            results={results}
            prompts={prompts}
            isShuffle={isShuffle}
            activeCategory={activeCategory}
            includeShareLink={prefs.shareLink}
            marathonBestDepth={marathonRecords.bestDepth}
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
            onSwitchMode={(m) => loadRun(m, { autoBegin: m === 'marathon' })}
          />
        )}
      </DescentStage>

      <SiteMenu
        open={menuOpen}
        currentMode={mode}
        onClose={() => setMenuOpen(false)}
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

      <SettingsModal
        open={settingsOpen}
        prefs={prefs}
        onChange={updatePrefs}
        onResetProgress={() => {
          resetAllProgress();
          setEndlessHistory({});
          setDailyHistory({});
          setMarathonRecords({ bestDepth: 0, bestScore: 0, bestRounds: 0, runs: [] });
          seenRef.current = new Set();
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <WardrobeModal
        open={wardrobeOpen}
        prefs={prefs}
        totalDives={totalDives}
        onChangePrefs={updatePrefs}
        onClose={() => setWardrobeOpen(false)}
      />

      <DiveLogModal
        open={diveLogOpen}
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
    </>
  );
}
export default App;
