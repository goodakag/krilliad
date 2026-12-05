import { useEffect, useRef, useState } from 'react';
import { ANSWER_MS, MAX_ANSWER_LENGTH } from '../engine/tiers';

export interface CorrectionState {
  from: string;
  to: string;
}

interface InputDockProps {
  value: string;
  endsAt?: number | null;
  remainingMs?: number;
  paused?: boolean;
  totalMs?: number;
  submitLabel?: string;
  correction: CorrectionState | null;
  rejectMsg: string | null;
  rejectSeq: number;
  submitting: boolean;
  scanning?: boolean;
  disabled?: boolean;
  onChange: (next: string) => void;
  onTypeFx: (x: number, y: number) => void;
  onSubmit: (rect: DOMRect | null) => void;
  onConfirmCorrection?: (rect: DOMRect | null) => void;
  onDismissCorrection?: () => void;
}

export function InputDock({
  value,
  endsAt = null,
  remainingMs,
  paused = false,
  totalMs = ANSWER_MS,
  submitLabel = 'DIVE',
  correction,
  rejectMsg,
  rejectSeq,
  submitting,
  scanning = false,
  disabled,
  onChange,
  onTypeFx,
  onSubmit,
  onConfirmCorrection,
  onDismissCorrection,
}: InputDockProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fuseFillRef = useRef<HTMLDivElement | null>(null);
  const inputRectRef = useRef<DOMRect | null>(null);

  const hotThreshold = Math.min(3050, totalMs * 0.35);
  const initialMs =
    endsAt != null ? Math.max(0, endsAt - Date.now()) : (remainingMs ?? totalMs);

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.ceil(initialMs / 1000)),
  );
  const [isHot, setIsHot] = useState<boolean>(() => initialMs <= hotThreshold);

  const getCachedRect = (): DOMRect | null => {
    if (inputRectRef.current) return inputRectRef.current;
    const rect = inputRef.current?.getBoundingClientRect() ?? null;
    inputRectRef.current = rect;
    return rect;
  };

  // Cache input bounding rect on resize/orientation so per-keystroke onChange never forces layout reflow.
  useEffect(() => {
    const invalidate = () => {
      inputRectRef.current = null;
    };
    window.addEventListener('resize', invalidate, { passive: true });
    window.visualViewport?.addEventListener('resize', invalidate);
    return () => {
      window.removeEventListener('resize', invalidate);
      window.visualViewport?.removeEventListener('resize', invalidate);
    };
  }, []);

  // Drive fuse bar smoothly at 60fps directly on DOM style without triggering React re-renders,
  // and update React state only at 1Hz when secondsLeft or hot state changes.
  useEffect(() => {
    if (endsAt == null) {
      const ms = remainingMs ?? totalMs;
      const secs = Math.max(0, Math.ceil(ms / 1000));
      const hot = ms <= hotThreshold;
      setSecondsLeft((prev) => (prev === secs ? prev : secs));
      setIsHot((prev) => (prev === hot ? prev : hot));
      if (fuseFillRef.current) {
        const scale = Math.max(0, Math.min(1, ms / Math.max(1, totalMs)));
        fuseFillRef.current.style.transform = `scaleX(${scale})`;
      }
      return;
    }

    let rafId = 0;
    const tick = () => {
      const ms = paused ? remainingMs ?? Math.max(0, endsAt - Date.now()) : Math.max(0, endsAt - Date.now());
      const scale = Math.max(0, Math.min(1, ms / Math.max(1, totalMs)));
      if (fuseFillRef.current) {
        fuseFillRef.current.style.transform = `scaleX(${scale})`;
      }
      const secs = Math.max(0, Math.ceil(ms / 1000));
      const hot = ms <= hotThreshold;
      setSecondsLeft((prev) => (prev === secs ? prev : secs));
      setIsHot((prev) => (prev === hot ? prev : hot));
      if (!paused && ms > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [endsAt, paused, remainingMs, totalMs, hotThreshold]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!disabled) {
        inputRef.current?.focus();
        inputRectRef.current = inputRef.current?.getBoundingClientRect() ?? null;
      }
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
        inputRectRef.current = el.getBoundingClientRect();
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
              const rect = inputRef.current?.getBoundingClientRect() ?? getCachedRect();
              if (onConfirmCorrection) {
                onConfirmCorrection(rect);
              } else {
                onSubmit(rect);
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

      {scanning && (
        <div className="ds-scanning-pill ds-px" role="status" aria-live="polite">
          ✦ SCANNING…
        </div>
      )}

      {rejectMsg && !scanning && (
        <div key={rejectSeq} className="ds-reject ds-reject-shake" aria-live="polite">
          {rejectMsg}
        </div>
      )}

      <form
        className={`ds-dock${isHot ? ' hot' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          if (disabled || submitting || !value.trim()) return;
          onSubmit(inputRef.current?.getBoundingClientRect() ?? getCachedRect());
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
              onFocus={() => {
                inputRectRef.current = inputRef.current?.getBoundingClientRect() ?? null;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && correction) {
                  e.preventDefault();
                  onDismissCorrection?.();
                }
              }}
              onChange={(e) => {
                const next = e.target.value;
                onChange(next);
                const rect = getCachedRect();
                if (rect) {
                  const x = rect.left + 14 + Math.min(11 * next.length, rect.width - 28);
                  onTypeFx(x, rect.top);
                }
              }}
            />
            <div className="ds-fuse">
              <div ref={fuseFillRef} className="ds-fuse-fill" />
            </div>
          </div>

          <button
            type="submit"
            disabled={!value.trim() || submitting || disabled}
            className="ds-dive-btn"
            onMouseDown={(e) => e.preventDefault()}
          >
            {scanning ? '···' : submitting ? '…' : submitLabel}
          </button>
        </div>
      </form>
    </>
  );
}
