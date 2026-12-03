import { useEffect, useRef, useState } from 'react';
import type { UserPreferences } from '../engine/types';

interface SettingsModalProps {
  open: boolean;
  prefs: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  prefs,
  onChange,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setConfirmReset(false);
      dlg.showModal();
    }
    if (!open && dlg.open) dlg.close();
  }, [open]);

  const toggle = (
    key: keyof Pick<
      UserPreferences,
      | 'colorblindMode'
      | 'lowPowerMode'
      | 'reducedMotion'
      | 'answerCorrections'
      | 'clearRejectedEntry'
      | 'shareLink'
    >,
  ) => {
    onChange({ ...prefs, [key]: !prefs[key] });
  };

  return (
    <dialog
      ref={ref}
      className="kr-dialog"
      aria-labelledby="kr-settings-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="kr-dialog-panel">
        <div className="kr-dialog-head">
          <div>
            <p className="kr-dialog-eyebrow">KRILLIAD</p>
            <h2 id="kr-settings-title" className="kr-dialog-title">
              Settings
            </h2>
          </div>
          <button
            type="button"
            className="kr-dialog-close"
            onClick={onClose}
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <div>
          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>High-Contrast / Colorblind</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Brighter tier hues and lighter CRT scanlines
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.colorblindMode ? ' on' : ''}`}
              onClick={() => toggle('colorblindMode')}
            >
              {prefs.colorblindMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>Confirm Autocorrect</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Preview spelling &amp; phonetic autocorrections before plunging (OFF = auto-lock)
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.answerCorrections ? ' on' : ''}`}
              onClick={() => toggle('answerCorrections')}
            >
              {prefs.answerCorrections ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>Clear Rejected Entry</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Clear the text box automatically after an invalid guess
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.clearRejectedEntry ? ' on' : ''}`}
              onClick={() => toggle('clearRejectedEntry')}
            >
              {prefs.clearRejectedEntry ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>Low Power Mode</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Halves marine snow and pauses idle CSS animations
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.lowPowerMode ? ' on' : ''}`}
              onClick={() => toggle('lowPowerMode')}
            >
              {prefs.lowPowerMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>Reduced Motion</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Disables camera sway, screen shake, and flash effects
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.reducedMotion ? ' on' : ''}`}
              onClick={() => toggle('reducedMotion')}
            >
              {prefs.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="kr-toggle-row">
            <div>
              <div style={{ fontSize: 19 }}>Include Link in Share</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Append site URL when copying your emoji dive grid
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.shareLink ? ' on' : ''}`}
              onClick={() => toggle('shareLink')}
            >
              {prefs.shareLink ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div style={{ paddingTop: 6 }}>
          {!confirmReset ? (
            <button
              type="button"
              className="btn-quiet"
              style={{ width: '100%' }}
              onClick={() => setConfirmReset(true)}
            >
              RESET LOCAL DIVE HISTORY
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-descend"
                style={{ flex: 1, fontSize: 17 }}
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                CONFIRM CLEAR
              </button>
              <button
                type="button"
                className="btn-quiet"
                style={{ flex: 1 }}
                onClick={() => setConfirmReset(false)}
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
