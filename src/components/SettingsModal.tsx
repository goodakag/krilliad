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
      | 'liveEncyclopedia'
      | 'clearRejectedEntry'
      | 'shareLink'
      | 'kevEnabled'
    >,
  ) => {
    onChange({ ...prefs, [key]: !prefs[key] });
  };

  const handleTestKev = async () => {
    setKevStatus({ state: 'testing', msg: 'Checking API key / server…' });
    const res = await testKevConnection({
      endpoint: prefs.kevEndpoint,
      apiKey: prefs.kevApiKey,
      model: prefs.kevModel,
    });
    if (res.ok) {
      setKevStatus({ state: 'ok', msg: `Connected · ${res.model}` });
    } else {
      setKevStatus({ state: 'err', msg: res.error ?? 'Connection failed' });
    }
  };

  const hasKevConfig = Boolean(prefs.kevApiKey.trim() || prefs.kevEndpoint.trim());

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
              <div style={{ fontSize: 19 }}>Live Encyclopedia Match</div>
              <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
                Verifies rare valid answers beyond the local bank via Wikidata &amp; Wikipedia (free, no setup)
              </div>
            </div>
            <button
              type="button"
              className={`kr-toggle-btn${prefs.liveEncyclopedia ? ' on' : ''}`}
              onClick={() => toggle('liveEncyclopedia')}
            >
              {prefs.liveEncyclopedia ? 'ON' : 'OFF'}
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
            <span>AI JUDGE / KEV API KEY (OPTIONAL)</span>
            <span style={{ fontSize: 12, color: prefs.kevEnabled && hasKevConfig ? 'var(--color-lumen-cyan)' : 'var(--color-drift)' }}>
              {prefs.kevEnabled && hasKevConfig ? 'KEV AI ON' : 'BUILT-IN ONLY'}
            </span>
          </summary>

          <div className="kr-advanced-body">
            <div className="kr-toggle-row" style={{ paddingTop: 4 }}>
              <div>
                <div style={{ fontSize: 17 }}>AI Judge / Kev (OpenRouter Ready)</div>
                <div style={{ fontSize: 13, color: 'var(--color-drift)', lineHeight: 1.3 }}>
                  Paste an OpenRouter, OpenAI, or Gemini API key — no endpoint URL needed — to verify nearly any valid trivia answer beyond the local dictionary. Optional custom{' '}
                  <a
                    href="https://github.com/jaredpalmer/kev"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--color-lumen-cyan)' }}
                  >
                    Kev
                  </a>{' '}
                  URL is also supported below.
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

            <div className="kr-kev-box">
              <label className="kr-kev-label">
                <span>API KEY (OPENROUTER / OPENAI / GEMINI)</span>
                <input
                  type="password"
                  className="kr-kev-input"
                  placeholder="sk-or-v1-... paste key — works automatically with OpenRouter"
                  value={prefs.kevApiKey}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setKevStatus({ state: 'idle' });
                    onChange({
                      ...prefs,
                      kevApiKey: nextKey,
                      kevEnabled: nextKey.trim() ? true : prefs.kevEnabled,
                    });
                  }}
                />
              </label>

              <label className="kr-kev-label">
                <span>MODEL (OPTIONAL · AUTO BY KEY)</span>
                <input
                  type="text"
                  className="kr-kev-input"
                  placeholder="openai/gpt-4o-mini (default)"
                  value={prefs.kevModel}
                  onChange={(e) => {
                    setKevStatus({ state: 'idle' });
                    onChange({ ...prefs, kevModel: e.target.value });
                  }}
                />
              </label>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  ['openai/gpt-4o-mini', 'gpt-4o-mini'],
                  ['google/gemini-2.0-flash-001', 'gemini-2.0-flash'],
                  ['meta-llama/llama-3.3-70b-instruct', 'llama-3.3-70b'],
                ].map(([modelId, label]) => (
                  <button
                    key={modelId}
                    type="button"
                    className={`ds-mode-pill${prefs.kevModel === modelId ? ' active' : ''}`}
                    style={{ fontSize: 12, padding: '3px 8px' }}
                    onClick={() => {
                      setKevStatus({ state: 'idle' });
                      onChange({ ...prefs, kevModel: modelId, kevEnabled: true });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="kr-kev-label">
                <span>CUSTOM ENDPOINT URL (OPTIONAL)</span>
                <input
                  type="url"
                  className="kr-kev-input"
                  placeholder="Leave blank for OpenRouter (automatic)"
                  value={prefs.kevEndpoint}
                  onChange={(e) => {
                    setKevStatus({ state: 'idle' });
                    onChange({ ...prefs, kevEndpoint: e.target.value });
                  }}
                />
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="kr-toggle-btn"
                  disabled={!hasKevConfig || kevStatus.state === 'testing'}
                  onClick={() => void handleTestKev()}
                >
                  {kevStatus.state === 'testing' ? 'TESTING…' : 'TEST KEY'}
                </button>
                {hasKevConfig && (
                  <button
                    type="button"
                    className="kr-toggle-btn"
                    onClick={() => {
                      setKevStatus({ state: 'idle' });
                      onChange({
                        ...prefs,
                        kevEnabled: false,
                        kevEndpoint: '',
                        kevApiKey: '',
                        kevModel: '',
                      });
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
