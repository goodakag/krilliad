import { useEffect, useState } from 'react';
import { getMascotSprite, getTierSprite } from '../engine/sprites';
import {
  MAX_DIVE_SCORE,
  DAILLIRK_SCORE_BANDS,
  DAILLIRK_TIER_HEIGHT,
  SCORE_BANDS,
  TIERS,
  bandFor,
  buildShareText,
  marathonBandFor,
  daillirkBandFor,
  daillirkMarathonBandFor,
  pointsToDepth,
} from '../engine/tiers';
import type {
  GameMode,
  GamePolarity,
  MascotCharacter,
  MascotId,
  PromptItem,
  RoundResult,
} from '../engine/types';

interface ResultsScreenProps {
  mode: GameMode;
  polarity?: GamePolarity;
  gameNumber: number;
  dateStr?: string;
  results: RoundResult[];
  prompts: PromptItem[];
  isShuffle: boolean;
  activeCategory: string | null;
  includeShareLink: boolean;
  marathonBestDepth: number;
  blitzBestDepth?: number;
  dailyStreak?: number;
  maxDeepStreak?: number;
  newlyUnlockedBuddy?: MascotCharacter | null;
  modalOpen?: boolean;
  onNextDive: () => void;
  onReplay: () => void;
  onSwitchMode: (mode: GameMode) => void;
  onEquipBuddy?: (id: MascotId) => void;
}

export function ResultsScreen({
  mode,
  polarity = 'krilliad',
  gameNumber,
  dateStr,
  results,
  prompts,
  isShuffle,
  activeCategory,
  includeShareLink,
  marathonBestDepth,
  blitzBestDepth = 0,
  dailyStreak = 0,
  maxDeepStreak = 0,
  newlyUnlockedBuddy = null,
  modalOpen = false,
  onNextDive,
  onReplay,
  onSwitchMode,
  onEquipBuddy,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [equippedNew, setEquippedNew] = useState(false);
  const isDaillirk = polarity === 'daillirk';

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  // Enter key shortcut on Results immediately launches the next round!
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
  const activeBand = isDaillirk
    ? mode === 'marathon'
      ? daillirkMarathonBandFor(totalScore, results.length)
      : daillirkBandFor(totalScore)
    : mode === 'marathon'
      ? marathonBandFor(totalScore, results.length)
      : bandFor(totalScore);

  const shareText = buildShareText(
    mode,
    gameNumber,
    totalScore,
    totalDepth,
    tierList,
    includeShareLink,
    polarity,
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
      ? `${isDaillirk ? 'Daily Ascent' : 'Daily'} #${gameNumber}${dateStr ? ` · ${dateStr}` : ''}`
      : mode === 'blitz'
        ? `⚡ ${isDaillirk ? 'Blitz Rise' : 'Blitz Dive'} · 10s`
        : mode === 'marathon'
          ? `∞ ${isDaillirk ? 'Infinite Skyline' : 'Infinite Abyss'} · ${results.length} Rounds`
          : activeCategory
            ? `∞ ${activeCategory} ${isDaillirk ? 'Ascent' : 'Dive'}`
            : isShuffle
              ? '∞ Shuffle'
              : `∞ Endless ${isDaillirk ? 'Ascent' : 'Dive'} #${gameNumber}`;

  const nextDiveLabel =
    mode === 'marathon'
      ? `${isDaillirk ? 'ASCEND AGAIN' : 'DIVE AGAIN'} ∞∞ ▶`
      : mode === 'blitz'
        ? 'NEXT BLITZ ⚡ ▶'
        : mode === 'daily'
          ? 'START ENDLESS ∞ ▶'
          : activeCategory
            ? `NEXT ${activeCategory.toUpperCase()} ▶`
            : isShuffle
              ? 'NEXT SHUFFLE ∞ ▶'
              : `NEXT ${isDaillirk ? 'ASCENT' : 'DIVE'} #${gameNumber + 1} ▶`;

  // Compute Badges
  const badges: string[] = [];
  if (isDaillirk) {
    if (results.some((r) => r.tier === 'plankton')) badges.push('☁ Plankton Purist');
    if (maxDeepStreak >= 2) badges.push(`🔥 ${maxDeepStreak}× Basic Streak`);
  } else {
    if (results.some((r) => r.tier === 'krillion')) badges.push('👑 Krillion Hunter');
    if (maxDeepStreak >= 2) badges.push(`🔥 ${maxDeepStreak}× Deep Streak`);
  }
  const timedHits = results.filter((r) => r.score > 0 && typeof r.elapsedMs === 'number');
  if (timedHits.length >= 5) {
    const avgMs = timedHits.reduce((s, r) => s + (r.elapsedMs ?? 0), 0) / timedHits.length;
    if (avgMs < 5500) badges.push(isDaillirk ? '⚡ Speed Climber' : '⚡ Speed Diver');
  }
  if (results.some((r) => r.wikiVerified)) badges.push('📚 Encyclopedia Gem');
  if (
    isDaillirk &&
    results.length >= 7 &&
    results.every((r) => r.score >= 85 && (r.tier === 'plankton' || r.tier === 'tooclever'))
  ) {
    badges.push('☁ Zero Deep Cuts');
  } else if (
    !isDaillirk &&
    results.length >= 7 &&
    results.every((r) => r.score >= 30 && r.tier !== null && r.tier !== 'plankton' && r.tier !== 'tooclever')
  ) {
    badges.push('🎯 Zero Plankton');
  }
  if (mode === 'blitz' && totalScore >= 250) badges.push('⚡ Blitz Survivor');
  if (mode === 'daily' && dailyStreak >= 1) badges.push(`🔥 ${dailyStreak}-Day Streak`);

  const depthSign = isDaillirk ? '+' : '-';
  const bandList = isDaillirk ? DAILLIRK_SCORE_BANDS : SCORE_BANDS;

  return (
    <div className={`ds-done${isDaillirk ? ' daillirk' : ''}`} data-polarity={polarity}>
      <div className="ds-done-inner">
        <div>
          <div className="ds-done-top">
            <span className="ds-done-krill">{isDaillirk ? 'DAILLIRK' : 'KRILLIAD'}</span>
            <span className="ds-done-mode">{modeLabel}</span>
          </div>

          <div className="ds-done-score-row">
            <span className="ds-done-score">{totalScore.toLocaleString('en-US')}</span>
            {mode !== 'marathon' && (
              <span className="ds-done-max">/ {MAX_DIVE_SCORE}</span>
            )}
            <span className="ds-done-depth">
              {depthSign}
              {totalDepth.toLocaleString('en-US')}m
            </span>
          </div>

          {mode === 'marathon' && (
            <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--color-drift)' }}>
              {isDaillirk ? 'All-time Infinite Skyline record:' : 'All-time Infinite Abyss record:'}{' '}
              {depthSign}
              {Math.max(marathonBestDepth, totalDepth).toLocaleString('en-US')}m
            </p>
          )}
          {mode === 'blitz' && (
            <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--color-drift)' }}>
              {isDaillirk ? 'Best Blitz altitude:' : 'Best Blitz depth:'}{' '}
              {depthSign}
              {Math.max(blitzBestDepth, totalDepth).toLocaleString('en-US')}m
            </p>
          )}

          {badges.length > 0 && (
            <div className="kr-badges-row" aria-label="Badges earned">
              {badges.map((b) => (
                <span key={b} className="kr-badge">
                  {b}
                </span>
              ))}
            </div>
          )}

          {newlyUnlockedBuddy && (
            <div className="kr-unlock-banner" role="status">
              <img
                src={getMascotSprite(newlyUnlockedBuddy.id, false)}
                alt={newlyUnlockedBuddy.alt}
                style={{ width: 34, height: 34 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, letterSpacing: '0.14em', color: 'var(--tier-krillion)' }}>
                  🎉 NEW BUDDY UNLOCKED
                </div>
                <div style={{ fontSize: 19, color: 'var(--color-foam)' }}>
                  {newlyUnlockedBuddy.name}
                </div>
              </div>
              {onEquipBuddy && (
                <button
                  type="button"
                  className="kr-toggle-btn on"
                  disabled={equippedNew}
                  onClick={() => {
                    onEquipBuddy(newlyUnlockedBuddy.id);
                    setEquippedNew(true);
                  }}
                >
                  {equippedNew ? 'EQUIPPED ✓' : 'EQUIP NOW'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Instant Top Action Bar: One-Click Next Dive/Ascent */}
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

        {/* Vertical Depth / Altitude Chart */}
        <div>
          <p className="fathom">
            <span>{isDaillirk ? 'ascent log' : 'dive log'}</span>
            <span className="fathom-depth">
              {isDaillirk
                ? 'higher = more basic · press enter for next ascent'
                : 'deeper = rarer · press enter for next dive'}
            </span>
          </p>
          <div className="kr-chart-scroll">
            <div
              className="kr-chart"
              style={{
                width:
                  results.length > 7 ? `${Math.max(100, results.length * 46)}px` : '100%',
              }}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
                const label = isDaillirk
                  ? pct === 1
                    ? '0m'
                    : `+${(1 - pct) * 100}`
                  : pct === 0
                    ? '0m'
                    : `-${pct * 100}`;
                return (
                  <div key={pct}>
                    <div
                      className="kr-chart-gridline"
                      style={{
                        top: `${pct * 100}%`,
                        opacity: (isDaillirk ? pct === 1 : pct === 0) ? 1 : 0.5,
                      }}
                    />
                    <span className="kr-chart-tick" style={{ top: `${pct * 100}%` }}>
                      {label}
                    </span>
                  </div>
                );
              })}
              <div
                className="kr-chart-cols"
                style={{ gridTemplateColumns: `repeat(${Math.max(1, results.length)}, 1fr)` }}
              >
                {results.map((r, idx) => {
                  const tDef = r.tier ? TIERS[r.tier] : null;
                  const pct = isDaillirk
                    ? r.tier
                      ? DAILLIRK_TIER_HEIGHT[r.tier]
                      : 0.04
                    : tDef
                      ? tDef.depth
                      : 0.04;
                  const colColor = tDef ? tDef.color : 'var(--tier-miss)';
                  const nodeTop = isDaillirk ? (1 - pct) * 100 : pct * 100;
                  return (
                    <div key={`${r.promptId}-${idx}`} className="kr-chart-col">
                      <div
                        className="kr-chart-dropline"
                        style={
                          isDaillirk
                            ? {
                                top: 'auto',
                                bottom: 0,
                                height: `calc(${pct * 100}% - 10px)`,
                                background: `linear-gradient(0deg, transparent, ${colColor})`,
                              }
                            : {
                                height: `calc(${pct * 100}% - 10px)`,
                                background: `linear-gradient(180deg, transparent, ${colColor})`,
                              }
                        }
                      />
                      <div
                        className="kr-chart-node"
                        style={{ top: `${nodeTop}%` }}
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
            {bandList.map((band) => {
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

        {/* Your catch: the player's own answers only. The answer bank is never revealed. */}
        <section>
          <p className="fathom">
            <span>your catch</span>
          </p>
          <ul className="kr-catch-list">
            {results.map((r, idx) => {
              const prompt = prompts[idx];
              const tColor = r.tier ? TIERS[r.tier].color : 'var(--tier-miss-lit)';
              return (
                <li key={`${r.promptId}-${idx}`}>
                  <div className="kr-catch-btn kr-catch-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, color: 'var(--color-drift)', letterSpacing: '0.1em' }}>
                        ROUND {idx + 1}
                        {prompt ? ` · ${prompt.category.toUpperCase()}` : ''} · {r.promptText}
                      </div>
                      <div style={{ fontSize: 20, marginTop: 2, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span>{r.displayAnswer ? `“${r.displayAnswer}”` : '— Nothing landed —'}</span>
                        {r.wikiVerified && <span className="kr-wiki-tag">✦ WIKI</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 18, color: tColor }}>+{r.score}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-drift)' }}>
                        {r.tier ? TIERS[r.tier].name : 'miss'}
                        {typeof r.elapsedMs === 'number' && r.score > 0
                          ? ` · ${(r.elapsedMs / 1000).toFixed(1)}s`
                          : ''}
                      </div>
                    </div>
                  </div>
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
                {isDaillirk ? 'INFINITE SKYLINE ∞∞' : 'INFINITE ABYSS ∞∞'}
              </button>
            )}
            {mode !== 'daily' && (
              <button
                type="button"
                onClick={() => onSwitchMode('daily')}
                className="btn-quiet"
                style={{ flex: 1 }}
              >
                {isDaillirk ? 'DAILY ASCENT ↑' : 'DAILY DIVE ↓'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
