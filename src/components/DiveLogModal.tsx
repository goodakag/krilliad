import { useEffect, useRef, useState } from 'react';
import { addDays, dailyDiveNumber, todayDateString } from '../data/promptDeck';
import type { CompletedDive, GameMode } from '../engine/types';

interface DiveLogModalProps {
  open: boolean;
  initialTab?: 'endless' | 'daily';
  currentMode: GameMode;
  currentEndlessNumber: number;
  currentDailyDate: string;
  endlessHistory: Record<number, CompletedDive>;
  dailyHistory: Record<string, CompletedDive>;
  onSelectEndless: (num: number) => void;
  onSelectShuffle: () => void;
  onSelectDaily: (dateStr: string) => void;
  onClose: () => void;
}

export function DiveLogModal({
  open,
  initialTab = 'endless',
  currentMode,
  currentEndlessNumber,
  currentDailyDate,
  endlessHistory,
  dailyHistory,
  onSelectEndless,
  onSelectShuffle,
  onSelectDaily,
  onClose,
}: DiveLogModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const [tab, setTab] = useState<'endless' | 'daily'>(initialTab);
  const [pageCount, setPageCount] = useState(42);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setTab(initialTab);
      const maxPlayed = Math.max(
        42,
        currentEndlessNumber + 12,
        ...Object.keys(endlessHistory).map(Number),
      );
      setPageCount(maxPlayed);
      dlg.showModal();
    }
    if (!open && dlg.open) dlg.close();
  }, [open, initialTab, currentEndlessNumber, endlessHistory]);

  const today = todayDateString();
  const dailyDates = Array.from({ length: 28 }, (_, i) => addDays(today, -i));
  const endlessCount = Object.keys(endlessHistory).length;

  return (
    <dialog
      ref={ref}
      className="kr-dialog"
      aria-labelledby="kr-divelog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="kr-dialog-panel">
        <div className="kr-dialog-head">
          <div>
            <p className="kr-dialog-eyebrow">DIVE LOG</p>
            <h2 id="kr-divelog-title" className="kr-dialog-title">
              {tab === 'endless' ? 'THE ENDLESS DIVE' : 'DAILY ARCHIVE'}
            </h2>
          </div>
          <button
            type="button"
            className="kr-dialog-close"
            onClick={onClose}
            aria-label="Close dive log"
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`ds-mode-pill${tab === 'endless' ? ' active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setTab('endless')}
          >
            ENDLESS ∞
          </button>
          <button
            type="button"
            className={`ds-mode-pill${tab === 'daily' ? ' active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setTab('daily')}
          >
            DAILY ARCHIVE ⟲
          </button>
        </div>

        {tab === 'endless' ? (
          <>
            <p className="fathom" style={{ margin: 0 }}>
              <span>{endlessCount} charted</span>
              <span className="fathom-depth">replays keep your best</span>
            </p>
            <div className="kr-tile-grid">
              <button
                type="button"
                className="kr-tile"
                onClick={() => {
                  onClose();
                  onSelectShuffle();
                }}
              >
                <span style={{ fontSize: 20, color: 'var(--color-lumen-cyan)' }}>∞</span>
                <span style={{ fontSize: 12, color: 'var(--color-drift)' }}>SHUFFLE</span>
              </button>

              {Array.from({ length: pageCount }, (_, i) => i + 1).map((num) => {
                const done = endlessHistory[num];
                const isCur = currentMode === 'endless' && currentEndlessNumber === num;
                return (
                  <button
                    key={num}
                    type="button"
                    className={`kr-tile${done ? ' done' : ''}${isCur ? ' current' : ''}`}
                    onClick={() => {
                      onClose();
                      onSelectEndless(num);
                    }}
                  >
                    <span style={{ fontSize: 18 }}>#{num}</span>
                    <span style={{ fontSize: 12, color: done ? 'var(--color-lumen-cyan)' : 'var(--color-drift)' }}>
                      {done ? `${done.score}` : isCur ? 'NOW' : '···'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="btn-quiet"
              style={{ width: '100%' }}
              onClick={() => setPageCount((c) => c + 35)}
            >
              LOAD MORE DIVES (+35)
            </button>
          </>
        ) : (
          <>
            <p className="fathom" style={{ margin: 0 }}>
              <span>{Object.keys(dailyHistory).length} days logged</span>
              <span className="fathom-depth">last 28 days</span>
            </p>
            <div className="kr-tile-grid">
              {dailyDates.map((dStr) => {
                const dayNum = dailyDiveNumber(dStr);
                const done = dailyHistory[dStr];
                const isCur = currentMode === 'daily' && currentDailyDate === dStr;
                return (
                  <button
                    key={dStr}
                    type="button"
                    className={`kr-tile${done ? ' done' : ''}${isCur ? ' current' : ''}`}
                    title={dStr}
                    onClick={() => {
                      onClose();
                      onSelectDaily(dStr);
                    }}
                  >
                    <span style={{ fontSize: 16 }}>#{dayNum}</span>
                    <span style={{ fontSize: 12, color: 'var(--color-drift)' }}>
                      {dStr.slice(5)}
                    </span>
                    <span style={{ fontSize: 12, color: done ? 'var(--color-lumen-cyan)' : 'var(--color-drift)' }}>
                      {done ? `${done.score}` : isCur ? 'NOW' : '···'}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
