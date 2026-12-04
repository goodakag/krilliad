import { useEffect, useRef, useState } from 'react';
import { testKevConnection } from '../engine/kevJudge';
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
  const [kevStatus, setKevStatus] = useState<{
    state: 'idle' | 'testing' | 'ok' | 'err';
    msg?: string;
  }>({ state: 'idle' });

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setConfirmReset(false);
      setKevStatus({ state: 'idle' });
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
      | 'kevEnabled'
    >,
  ) => {
    onChange({ ...prefs, [key]: !prefs[key] });
  };

  const handleTestKev = async () => {
    setKevStatus({ state: 'testing', msg: 'Pinging /v1/models…' });
    const res = await testKevConnection({
      endpoint: prefs.kevEndpoint,
      apiKey: prefs.kevApiKey,
    });
    if (res.ok) {
      setKevStatus({ state: 'ok', msg: `Connected · ${res.model}` });
    } else {
      setKevStatus({ state: 'err', msg: res.error ?? 'Connection failed' });
    }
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
              <div style={{ fontSize: 19 }}>Confirm Every Autocorrect</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                OFF = auto-accept clear typos &amp; confirm borderline ones · ON = confirm all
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

        {/* 100% Optional Advanced Drawer (Collapsed by Default) */}
        <details className="kr-advanced-drawer">
          <summary className="kr-advanced-summary">
            <span>ADVANCED (OPTIONAL)</span>
            <span style={{ fontSize: 12, color: prefs.kevEnabled ? 'var(--color-lumen-cyan)' : 'var(--color-drift)' }}>
              {prefs.kevEnabled && prefs.kevEndpoint.trim() ? 'KEV ON' : 'BUILT-IN ONLY'}
            </span>
          </summary>

          <div className="kr-advanced-body">
            <div className="kr-toggle-row" style={{ paddingTop: 4 }}>
              <div>
                <div style={{ fontSize: 17 }}>Kev Decision Model (Optional)</div>
                <div style={{ fontSize: 13, color: 'var(--color-drift)', lineHeight: 1.3 }}>
                  Built-in local autocorrect works automatically for everyone. Optionally connect a{' '}
                  <a
                    href="https://github.com/jaredpalmer/kev"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--color-lumen-cyan)' }}
                  >
                    Kev
                  </a>{' '}
                  <code>/v1/systemone</code> server for AI judging of off-chart answers.
                </div>
              </div>
              <button
                type="button"
                className={`kr-toggle-btn${prefs.kevEnabled ? ' on' : ''}`}
                onClick={() => toggle('kevEnabled')}
              >
                {prefs.kevEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {prefs.kevEnabled && (
              <div className="kr-kev-box">
                <label className="kr-kev-label">
                  <span>ENDPOINT URL</span>
                  <input
                    type="url"
                    className="kr-kev-input"
                    placeholder="http://127.0.0.1:8009"
                    value={prefs.kevEndpoint}
                    onChange={(e) => {
                      setKevStatus({ state: 'idle' });
                      onChange({ ...prefs, kevEndpoint: e.target.value });
                    }}
                  />
                </label>

                <label className="kr-kev-label">
                  <span>BEARER KEY (OPTIONAL)</span>
                  <input
                    type="password"
                    className="kr-kev-input"
                    placeholder="Leave blank for local server"
                    value={prefs.kevApiKey}
                    onChange={(e) => {
                      setKevStatus({ state: 'idle' });
                      onChange({ ...prefs, kevApiKey: e.target.value });
                    }}
                  />
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="kr-toggle-btn"
                    disabled={!prefs.kevEndpoint.trim() || kevStatus.state === 'testing'}
                    onClick={() => void handleTestKev()}
                  >
                    {kevStatus.state === 'testing' ? 'TESTING…' : 'TEST KEV'}
                  </button>
                  {prefs.kevEndpoint.trim() && (
                    <button
                      type="button"
                      className="kr-toggle-btn"
                      onClick={() => {
                        setKevStatus({ state: 'idle' });
                        onChange({ ...prefs, kevEnabled: false, kevEndpoint: '', kevApiKey: '' });
                      }}
                    >
                      CLEAR
                    </button>
                  )}
                  {kevStatus.msg && (
                    <span
                      style={{
                        fontSize: 14,
                        color:
                          kevStatus.state === 'ok'
                            ? 'var(--color-lumen-cyan)'
                            : kevStatus.state === 'err'
                              ? 'var(--tier-tooclever)'
                              : 'var(--color-drift)',
                      }}
                    >
                      {kevStatus.msg}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </details>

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
