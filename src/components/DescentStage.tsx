import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  createDescentEngine,
  type DescentEngineHandle,
  type DescentEngineOpts,
} from '../engine/descentEngine';
import type { GamePhase, GamePolarity } from '../engine/types';

interface DescentStageProps {
  phase: GamePhase;
  polarity?: GamePolarity;
  opts?: DescentEngineOpts;
  lowPower?: boolean;
  reducedMotion?: boolean;
  onReady?: () => void;
  children?: ReactNode;
}

export const DescentStage = memo(
  forwardRef<DescentEngineHandle, DescentStageProps>(
    function DescentStage(
      { phase, polarity = 'krilliad', opts, lowPower, reducedMotion, onReady, children },
      ref,
    ) {
      const mountRef = useRef<HTMLDivElement | null>(null);
      const engineRef = useRef<DescentEngineHandle | null>(null);
      const onReadyRef = useRef(onReady);
      onReadyRef.current = onReady;
      const initOptsRef = useRef<DescentEngineOpts>({ ...opts, polarity });

      // Track VisualViewport for effortless mobile virtual keyboard UX (keeps InputDock & prompt card visible)
      const [vvStyle, setVvStyle] = useState<CSSProperties | undefined>(undefined);
      const [keyboardOpen, setKeyboardOpen] = useState(false);

      useEffect(() => {
        if (typeof window === 'undefined' || !window.visualViewport) return;
        const vv = window.visualViewport;
        const syncViewport = () => {
          const shrink = window.innerHeight - vv.height;
          const isSoftKb = shrink > 110 && window.innerWidth < 900;
          setKeyboardOpen(isSoftKb);
          if (isSoftKb || vv.offsetTop > 1) {
            setVvStyle({
              top: `${Math.round(vv.offsetTop)}px`,
              height: `${Math.round(vv.height)}px`,
              bottom: 'auto',
            });
          } else {
            setVvStyle(undefined);
          }
        };

        syncViewport();
        vv.addEventListener('resize', syncViewport);
        vv.addEventListener('scroll', syncViewport);
        return () => {
          vv.removeEventListener('resize', syncViewport);
          vv.removeEventListener('scroll', syncViewport);
        };
      }, []);

      useEffect(() => {
        const el = mountRef.current;
        if (!el) return;
        const engine = createDescentEngine(el, initOptsRef.current);
        engineRef.current = engine;
        onReadyRef.current?.();
        return () => {
          engine.destroy();
          engineRef.current = null;
        };
      }, []);

      useEffect(() => {
        engineRef.current?.setPolarity(polarity);
      }, [polarity]);

      useImperativeHandle(
        ref,
        () => ({
          intro: (...args) => engineRef.current?.intro(...args),
          descendToRound: (...args) => engineRef.current?.descendToRound(...args),
          plunge: (...args) => engineRef.current?.plunge(...args),
          finale: () => engineRef.current?.finale(),
          setUrgency: (u) => engineRef.current?.setUrgency(u),
          typeFx: (x, y) => engineRef.current?.typeFx(x, y),
          submitFx: (rect) => engineRef.current?.submitFx(rect),
          rejectFx: () => engineRef.current?.rejectFx(),
          setMascot: (id, gold) => engineRef.current?.setMascot(id, gold),
          setPreferences: (p) => engineRef.current?.setPreferences(p),
          setPolarity: (p) => engineRef.current?.setPolarity(p),
          setModeHud: (m, r, s, p) => engineRef.current?.setModeHud(m, r, s, p),
          destroy: () => engineRef.current?.destroy(),
        }),
        [],
      );

      return (
        <div
          className="ds-root"
          data-phase={phase}
          data-polarity={polarity}
          data-low-power={lowPower ? 'true' : undefined}
          data-reduced-motion={reducedMotion ? 'true' : undefined}
          data-keyboard-open={keyboardOpen ? 'true' : undefined}
          style={vvStyle}
        >
          <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />
          {children}
        </div>
      );
    },
  ),
);
