import { useEffect, useRef } from 'react';
import { ANSWER_MS, MAX_ANSWER_LENGTH } from '../engine/tiers';

export interface CorrectionState {
  from: string;
  to: string;
}

interface InputDockProps {
  value: string;
  remainingMs: number;
  correction: CorrectionState | null;
  rejectMsg: string | null;
  rejectSeq: number;
  submitting: boolean;
  disabled?: boolean;
  onChange: (next: string) => void;
  onTypeFx: (x: number, y: number) => void;
  onSubmit: (rect: DOMRect | null) => void;
  onConfirmCorrection?: (rect: DOMRect | null) => void;
  onDismissCorrection?: () => void;
}

export function InputDock({
  value,
  remainingMs,
  correction,
  rejectMsg,
  rejectSeq,
  submitting,
  disabled,
  onChange,
  onTypeFx,
  onSubmit,
  onConfirmCorrection,
  onDismissCorrection,
}: InputDockProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));
  const isHot = remainingMs <= 3050;
  const fuseScale = Math.max(0, Math.min(1, remainingMs / ANSWER_MS));

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!disabled) inputRef.current?.focus();
    }, 60);
    return () => clearTimeout(id);
  }, [disabled]);

  // Keep input focused & selected cleanly after a correction auto-fills the text box
  // so Enter confirms immediately and typing any letter cleanly overwrites
  useEffect(() => {
    if (correction && !disabled) {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.select();
      }
    }
  }, [correction, disabled]);

  return (
    <>
      {correction && (
        <div
          id="answer-correction"
          className="ds-correction"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <button
            type="button"
            className="ds-preview-pill ds-px ds-correction-panel"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (disabled || submitting) return;
              if (onConfirmCorrection) {
                onConfirmCorrection(inputRef.current?.getBoundingClientRect() ?? null);
              } else {
                onSubmit(inputRef.current?.getBoundingClientRect() ?? null);
              }
            }}
          >
            <span>
              <span>“{correction.from}”</span>
              <span className="ds-correction-arrow" aria-hidden="true">
                {' '}
                →{' '}
              </span>
              <span className="sr-only"> corrects to </span>
              <b>“{correction.to}”</b>
            </span>
            <span className="ds-correction-hint">
              tap or press enter to confirm · type to edit
            </span>
          </button>
        </div>
      )}

      {rejectMsg && (
        <div key={rejectSeq} className="ds-reject ds-reject-shake" aria-live="polite">
          {rejectMsg}
        </div>
      )}

      <form
        className={`ds-dock${isHot ? ' hot' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          if (disabled || submitting || !value.trim()) return;
          onSubmit(inputRef.current?.getBoundingClientRect() ?? null);
        }}
      >
        <div className="ds-dock-inner">
          <div className="ds-sonar-wrap">
            <div className="ds-sonar-scope">
              <div className={`ds-sweep${isHot ? ' hot' : ''}`} />
            </div>
            <div className={`ds-time-digits${isHot ? ' hot' : ''}`}>{secondsLeft}</div>
          </div>

          <div className="ds-input-col">
            <input
              ref={inputRef}
              className="ds-input"
              value={value}
              aria-describedby={correction ? 'answer-correction' : undefined}
              placeholder="type one answer…"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="send"
              maxLength={MAX_ANSWER_LENGTH}
              aria-label="Your answer"
              onKeyDown={(e) => {
                if (e.key === 'Escape' && correction) {
                  e.preventDefault();
                  onDismissCorrection?.();
                }
              }}
              onChange={(e) => {
                const next = e.target.value;
                onChange(next);
                const rect = inputRef.current?.getBoundingClientRect();
                if (rect) {
                  const x = rect.left + 14 + Math.min(11 * next.length, rect.width - 28);
                  onTypeFx(x, rect.top);
                }
              }}
            />
            <div className="ds-fuse">
              <div className="ds-fuse-fill" style={{ transform: `scaleX(${fuseScale})` }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={!value.trim() || submitting || disabled}
            className="ds-dive-btn"
            onMouseDown={(e) => e.preventDefault()}
          >
            {submitting ? '…' : 'DIVE'}
          </button>
        </div>
      </form>
    </>
  );
}
