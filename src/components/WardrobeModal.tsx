import { useEffect, useRef, useState } from 'react';
import { playSfx } from '../engine/audio';
import { getMascotSprite } from '../engine/sprites';
import { MASCOT_CHARACTERS } from '../engine/tiers';
import type { MascotId, UserPreferences } from '../engine/types';
import { isBuddyUnlocked } from '../state/storage';

interface WardrobeModalProps {
  open: boolean;
  prefs: UserPreferences;
  totalDives: number;
  onChangePrefs: (next: UserPreferences) => void;
  onClose: () => void;
}

export function WardrobeModal({
  open,
  prefs,
  totalDives,
  onChangePrefs,
  onClose,
}: WardrobeModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const [previewGold, setPreviewGold] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  const selectBuddy = (id: MascotId) => {
    playSfx('blub');
    onChangePrefs({ ...prefs, character: id });
  };

  return (
    <dialog
      ref={ref}
      className="kr-dialog"
      aria-labelledby="kr-wardrobe-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="kr-dialog-panel">
        <div className="kr-dialog-head">
          <div>
            <p className="kr-dialog-eyebrow">WARDROBE</p>
            <h2 id="kr-wardrobe-title" className="kr-dialog-title">
              Dive Buddies
            </h2>
          </div>
          <button
            type="button"
            className="kr-dialog-close"
            onClick={onClose}
            aria-label="Close wardrobe"
          >
            ×
          </button>
        </div>

        <div className="kr-toggle-row" style={{ paddingTop: 0 }}>
          <div>
            <div style={{ fontSize: 18 }}>Unlock All Buddies (Free)</div>
            <div style={{ fontSize: 14, color: 'var(--color-drift)' }}>
              {totalDives} dives completed · toggle to swim with anyone
            </div>
          </div>
          <button
            type="button"
            className={`kr-toggle-btn${prefs.unlockAllBuddies ? ' on' : ''}`}
            onClick={() =>
              onChangePrefs({ ...prefs, unlockAllBuddies: !prefs.unlockAllBuddies })
            }
          >
            {prefs.unlockAllBuddies ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="kr-toggle-row" style={{ paddingTop: 0 }}>
          <span style={{ fontSize: 17, color: 'var(--tier-krillion)' }}>
            Gold Gilded Preview
          </span>
          <button
            type="button"
            className={`kr-toggle-btn${previewGold ? ' on' : ''}`}
            onClick={() => setPreviewGold((g) => !g)}
          >
            {previewGold ? 'GOLD' : 'STD'}
          </button>
        </div>

        <div className="kr-buddy-grid">
          {MASCOT_CHARACTERS.map((char) => {
            const unlocked = isBuddyUnlocked(char.id, totalDives, prefs);
            const selected = prefs.character === char.id;
            return (
              <button
                key={char.id}
                type="button"
                disabled={!unlocked}
                className={`kr-buddy-card${selected ? ' selected' : ''}`}
                onClick={() => selectBuddy(char.id)}
              >
                <img
                  src={getMascotSprite(char.id, previewGold)}
                  alt={char.alt}
                />
                <div style={{ fontSize: 18, color: char.color }}>{char.name}</div>
                <div style={{ fontSize: 13, color: 'var(--color-drift)' }}>
                  {selected
                    ? `EQUIPPED · “${char.blub}”`
                    : unlocked
                      ? `Tap to equip`
                      : char.unlockDesc}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
