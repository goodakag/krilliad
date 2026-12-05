import { useEffect, useRef } from 'react';
import type { GameMode, GamePolarity } from '../engine/types';

interface SiteMenuProps {
  open: boolean;
  polarity: GamePolarity;
  currentMode: GameMode;
  onClose: () => void;
  onSwitchPolarity: (polarity: GamePolarity) => void;
  onSelectMode: (mode: GameMode) => void;
  onNextEndlessNow: () => void;
  onOpenDiveLog: () => void;
  onOpenCategories: () => void;
  onOpenWardrobe: () => void;
  onOpenSettings: () => void;
}

export function SiteMenu({
  open,
  polarity,
  currentMode,
  onClose,
  onSwitchPolarity,
  onSelectMode,
  onNextEndlessNow,
  onOpenDiveLog,
  onOpenCategories,
  onOpenWardrobe,
  onOpenSettings,
}: SiteMenuProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const isDaillirk = polarity === 'daillirk';

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`kr-dialog${isDaillirk ? ' daillirk' : ''}`}
      data-polarity={polarity}
      aria-labelledby="kr-menu-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="kr-dialog-panel">
        <div className="kr-dialog-head">
          <div>
            <p className="kr-dialog-eyebrow">{isDaillirk ? 'DAILLIRK' : 'KRILLIAD'}</p>
            <h2 id="kr-menu-title" className="kr-dialog-title">
              Menu
            </h2>
          </div>
          <button
            type="button"
            className="kr-dialog-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="ds-polarity-switch" role="group" aria-label="Game polarity">
          <button
            type="button"
            className={`ds-polarity-btn${polarity === 'krilliad' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSwitchPolarity('krilliad');
            }}
          >
            ↓ KRILLIAD
          </button>
          <button
            type="button"
            className={`ds-polarity-btn daillirk-opt${polarity === 'daillirk' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSwitchPolarity('daillirk');
            }}
          >
            ↑ DAILLIRK
          </button>
        </div>

        <p className="fathom" style={{ margin: 0 }}>
          <span>{isDaillirk ? 'Rise up · pick the most obvious' : 'Dive in · find the deepest'}</span>
        </p>

        <nav className="kr-nav-list" aria-label="Main navigation">
          <button
            type="button"
            className="kr-nav-item"
            style={{ borderColor: 'rgba(116, 240, 232, 0.45)', color: 'var(--color-lumen-cyan)' }}
            onClick={() => {
              onClose();
              onNextEndlessNow();
            }}
          >
            <span aria-hidden="true">▶</span>
            <span>{isDaillirk ? 'Next Unlimited Ascent' : 'Next Unlimited Dive'}</span>
          </button>

          <button
            type="button"
            className={`kr-nav-item${currentMode === 'endless' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSelectMode('endless');
            }}
          >
            <span aria-hidden="true">∞</span>
            <span>{isDaillirk ? 'Endless Ascents' : 'Endless Dives'}</span>
          </button>

          <button
            type="button"
            className={`kr-nav-item${currentMode === 'blitz' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSelectMode('blitz');
            }}
          >
            <span aria-hidden="true">⚡</span>
            <span>{isDaillirk ? 'Blitz Rise (10s)' : 'Blitz Dive (10s)'}</span>
          </button>

          <button
            type="button"
            className={`kr-nav-item${currentMode === 'marathon' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSelectMode('marathon');
            }}
          >
            <span aria-hidden="true">∞∞</span>
            <span>{isDaillirk ? 'Infinite Skyline (No Cap)' : 'Infinite Abyss (No Cap)'}</span>
          </button>

          <button
            type="button"
            className={`kr-nav-item${currentMode === 'daily' ? ' active' : ''}`}
            onClick={() => {
              onClose();
              onSelectMode('daily');
            }}
          >
            <span aria-hidden="true">{isDaillirk ? '↑' : '↓'}</span>
            <span>{isDaillirk ? 'Daily Ascent' : 'Daily Dive'}</span>
          </button>

          <button
            type="button"
            className="kr-nav-item"
            onClick={() => {
              onClose();
              onOpenCategories();
            }}
          >
            <span aria-hidden="true">🧭</span>
            <span>Browse Categories (12)</span>
          </button>

          <button
            type="button"
            className="kr-nav-item"
            onClick={() => {
              onClose();
              onOpenDiveLog();
            }}
          >
            <span aria-hidden="true">⟲</span>
            <span>{isDaillirk ? 'Ascent Log & Archive' : 'Dive Log & Archive'}</span>
          </button>

          <button
            type="button"
            className="kr-nav-item"
            onClick={() => {
              onClose();
              onOpenWardrobe();
            }}
          >
            <span aria-hidden="true">🦐</span>
            <span>Buddy Wardrobe</span>
          </button>

          <button
            type="button"
            className="kr-nav-item"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
          >
            <span aria-hidden="true">⚙</span>
            <span>Settings</span>
          </button>
        </nav>

        <div
          style={{
            borderTop: '1px solid var(--hairline)',
            paddingTop: 10,
            fontSize: 15,
            color: 'var(--color-drift)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{isDaillirk ? 'basic to the stratosphere.' : 'one in a krilliad.'}</span>
          <span>100% free &amp; ad-free</span>
        </div>
      </div>
    </dialog>
  );
}
