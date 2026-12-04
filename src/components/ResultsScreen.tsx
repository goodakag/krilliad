import { useEffect, useState } from 'react';
import { getTierSprite } from '../engine/sprites';
import {
  MAX_DIVE_SCORE,
  SCORE_BANDS,
  TIERS,
  TIERS_BY_DEPTH,
  bandFor,
  buildShareText,
  marathonBandFor,
  pointsToDepth,
} from '../engine/tiers';
import type { AnswerEntry, GameMode, PromptItem, RoundResult, TierId } from '../engine/types';

interface ResultsScreenProps {
  mode: GameMode;
  gameNumber: number;
  dateStr?: string;
  results: RoundResult[];
  prompts: PromptItem[];
  isShuffle: boolean;
  activeCategory: string | null;
  includeShareLink: boolean;
  marathonBestDepth: number;
  modalOpen?: boolean;
  onNextDive: () => void;
  onReplay: () => void;
  onSwitchMode: (mode: GameMode) => void;
}

export function ResultsScreen({
  mode,
  gameNumber,
  dateStr,
  results,
  prompts,
  isShuffle,
  activeCategory,
  includeShareLink,
  marathonBestDepth,
  modalOpen = false,
  onNextDive,
  onReplay,
  onSwitchMode,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [expandedRound, setExpandedRound] = useState<number | null>(null);

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  // Enter key shortcut on Results immediately launches the next dive!
  useEffect(() => {
    if (modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName)) return;
      e.preventDefault();
      onNextDive();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, onNextDive]);

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const totalDepth = pointsToDepth(totalScore);
  const tierList = results.map((r) => r.tier);
  const activeBand =
    mode === 'marathon' ? marathonBandFor(totalScore, results.length) : bandFor(totalScore);

  const shareText = buildShareText(
    mode,
    gameNumber,
    totalScore,
    totalDepth,
    tierList,
    includeShareLink,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareText;
      ta.readOnly = true;
      ta.style.cssText = 'position:fixed;left:0;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        ta.remove();
      }
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ text: shareText });
    } catch {
      // user cancelled share sheet
    }
  };

  const modeLabel =
    mode === 'daily'
      ? `Daily #${gameNumber}${dateStr ? ` · ${dateStr}` : ''}`
      : mode === 'marathon'
        ? `∞ Infinite Abyss · ${results.length} Rounds`
        : activeCategory
          ? `∞ ${activeCategory} Dive`
          : isShuffle
            ? '∞ Shuffle'
            : `∞ Endless Dive #${gameNumber}`;

  const nextDiveLabel =
    mode === 'marathon'
      ? 'DIVE AGAIN ∞∞ ▶'
      : mode === 'daily'
        ? 'START ENDLESS ∞ ▶'
        : activeCategory
          ? `NEXT ${activeCategory.toUpperCase()} ▶`
          : isShuffle
            ? 'NEXT SHUFFLE ∞ ▶'
            : `NEXT DIVE #${gameNumber + 1} ▶`;

  return (
    <div className="ds-done">
      <div className="ds-done-inner">
        <div>
          <div className="ds-done-top">
            <span className="ds-done-krill">KRILLIAD</span>
            <span className="ds-done-mode">{modeLabel}</span>
          </div>

          <div className="ds-done-score-row">
            <span className="ds-done-score">{totalScore.toLocaleString('en-US')}</span>
            {mode !== 'marathon' && (
              <span className="ds-done-max">/ {MAX_DIVE_SCORE}</span>
            )}
            <span className="ds-done-depth">-{totalDepth.toLocaleString('en-US')}m</span>
          </div>

          {mode === 'marathon' && (
            <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--color-drift)' }}>
              All-time Infinite Abyss record: -{Math.max(marathonBestDepth, totalDepth).toLocaleString('en-US')}m
            </p>
          )}
        </div>

        {/* Instant Top Action Bar: One-Click Next Dive (No Scrolling Needed!) */}
        <div className="ds-done-cta-row">
          <button
            type="button"
            onClick={onNextDive}
            className="btn-descend"
            style={{ flex: 1.5 }}
          >
            {nextDiveLabel}
          </button>
          <button type="button" onClick={handleCopy} className="btn-quiet" style={{ flex: 0.9 }}>
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
          {canShare && (
            <button type="button" onClick={handleNativeShare} className="btn-quiet">
              Share
            </button>
          )}
        </div>

        {/* Dive Log Vertical Depth Chart */}
        <div>
          <p className="fathom">
            <span>dive log</span>
            <span className="fathom-depth">deeper = rarer · press enter for next dive</span>
          </p>
          <div className="kr-chart-scroll">
            <div
              className="kr-chart"
              style={{
                width:
                  results.length > 7 ? `${Math.max(100, results.length * 46)}px` : '100%',
              }}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
                <div key={pct}>
                  <div
                    className="kr-chart-gridline"
                    style={{ top: `${pct * 100}%`, opacity: pct === 0 ? 1 : 0.5 }}
                  />
                  <span className="kr-chart-tick" style={{ top: `${pct * 100}%` }}>
                    {pct === 0 ? '0m' : `-${pct * 100}`}
                  </span>
                </div>
              ))}
              <div
                className="kr-chart-cols"
                style={{ gridTemplateColumns: `repeat(${Math.max(1, results.length)}, 1fr)` }}
              >
                {results.map((r, idx) => {
                  const tDef = r.tier ? TIERS[r.tier] : null;
                  const depthPct = tDef ? tDef.depth : 0.04;
                  const colColor = tDef ? tDef.color : 'var(--tier-miss)';
                  return (
                    <div key={`${r.promptId}-${idx}`} className="kr-chart-col">
                      <div
                        className="kr-chart-dropline"
                        style={{
                          height: `calc(${depthPct * 100}% - 10px)`,
                          background: `linear-gradient(180deg, transparent, ${colColor})`,
                        }}
                      />
                      <div
                        className="kr-chart-node"
                        style={{ top: `${depthPct * 100}%` }}
                        title={`Round ${idx + 1}: ${r.displayAnswer ?? 'Miss'}, +${r.score} pts`}
                      >
                        {r.tier ? (
                          <img src={getTierSprite(r.tier)} alt={TIERS[r.tier].name} />
                        ) : (
                          <span className="kr-chart-missdot" />
                        )}
                      </div>
                      <span className="kr-chart-roundnum">{idx + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div style={{ height: 18 }} />
        </div>

        {/* Score Band Bearing Ladder */}
        <section>
          <p className="fathom">
            <span>{mode === 'marathon' ? 'average bearing' : 'your bearing'}</span>
          </p>
          <ul className="kr-bands">
            {SCORE_BANDS.map((band) => {
              const hit = activeBand.min === band.min;
              return (
                <li key={band.min} className="kr-band">
                  <img
                    src={getTierSprite(band.tier)}
                    alt=""
                    style={{ width: 18, height: 18 }}
                  />
                  <span className="kr-band-range" style={{ color: TIERS[band.tier].color }}>
                    {band.range}
                  </span>
                  <span className={`kr-band-verdict${hit ? ' hit' : ''}`}>
                    {band.verdict}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Expandable Catch / Answer Sheet */}
        <section>
          <p className="fathom">
            <span>your catch</span>
            <span className="fathom-depth">tap a round for every answer</span>
          </p>
          <ul className="kr-catch-list">
            {results.map((r, idx) => {
              const prompt = prompts[idx];
              const isOpen = expandedRound === idx;
              const tColor = r.tier ? TIERS[r.tier].color : 'var(--tier-miss-lit)';
              const grouped = new Map<TierId, AnswerEntry[]>();
              if (prompt) {
                for (const ans of prompt.answers) {
                  const arr = grouped.get(ans.tier) ?? [];
                  arr.push(ans);
                  grouped.set(ans.tier, arr);
                }
              }

              return (
                <li key={`${r.promptId}-${idx}`}>
                  <button
                    type="button"
                    className="kr-catch-btn"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedRound(isOpen ? null : idx)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, color: 'var(--color-drift)', letterSpacing: '0.1em' }}>
                        ROUND {idx + 1}
                        {prompt ? ` · ${prompt.category.toUpperCase()}` : ''} · {r.promptText}
                      </div>
                      <div style={{ fontSize: 20, marginTop: 2 }}>
                        {r.displayAnswer ? `“${r.displayAnswer}”` : '— Nothing landed —'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 18, color: tColor }}>+{r.score}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-drift)' }}>
                        {isOpen ? '▲' : '▼'}
                      </div>
                    </div>
                  </button>

                  {isOpen && prompt && (
                    <div className="kr-catch-sheet">
                      {TIERS_BY_DEPTH.map((tDef) => {
                        const list = grouped.get(tDef.id);
                        if (!list || list.length === 0) return null;
                        return (
                          <div key={tDef.id} className="kr-sheet-group">
                            <div className="kr-sheet-tier" style={{ color: tDef.color }}>
                              {tDef.name} (+{tDef.score})
                            </div>
                            <div className="kr-sheet-chips">
                              {list.map((ans) => {
                                const picked =
                                  r.displayAnswer?.toLowerCase() === ans.display.toLowerCase();
                                return (
                                  <span
                                    key={ans.display}
                                    className={`kr-sheet-chip${picked ? ' picked' : ''}`}
                                  >
                                    {ans.display}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Bottom Next / Replay / Mode Switch */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button type="button" onClick={onNextDive} className="btn-descend" style={{ width: '100%' }}>
            {nextDiveLabel}
          </button>

          {mode !== 'marathon' && (
            <button type="button" onClick={onReplay} className="btn-quiet" style={{ width: '100%' }}>
              PLAY THIS ONE AGAIN ↻
            </button>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            {mode !== 'marathon' && (
              <button
                type="button"
                onClick={() => onSwitchMode('marathon')}
                className="btn-quiet"
                style={{ flex: 1 }}
              >
                INFINITE ABYSS ∞∞
              </button>
            )}
            {mode !== 'daily' && (
              <button
                type="button"
                onClick={() => onSwitchMode('daily')}
                className="btn-quiet"
                style={{ flex: 1 }}
              >
                DAILY DIVE ↓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
