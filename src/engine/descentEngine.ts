import { getDescentAudio } from './audio';
import {
  drawParallaxRidges,
  drawPixelSkyAndBoat,
  getCachedImage,
  getMascotSprite,
  getTierSprite,
} from './sprites';
import {
  MASCOT_CHARACTERS,
  METERS_PER_POINT,
  ROUNDS_PER_DIVE,
  TIERS,
  TIERS_ASCENDING,
  getMascotCharacter,
} from './tiers';
import type { GameMode, MascotId, PlungePayload, TierId } from './types';

const TIER_HEX: Record<TierId, string> = {
  plankton: '#8fa3c4',
  tooclever: '#ff9f43',
  schooler: '#4de3ff',
  rare: '#ff5252',
  deepcut: '#9d7bff',
  krillion: '#ffd166',
};

const DEPTH_STOPS: Array<[number, string]> = [
  [0, '#1d5580'],
  [150, '#123a5e'],
  [350, '#0b1526'],
  [800, '#081020'],
  [1400, '#050a14'],
  [2600, '#03070f'],
  [5200, '#02050b'],
];

type AmbSide = 'L' | 'R';

const BASE_AMBIENT: Array<[number, string, AmbSide, boolean?]> = [
  [60, 'light begins to fade', 'L'],
  [200, 'most sunlight stops here', 'R'],
  [332, 'deepest scuba dive ever — 332m', 'R'],
  [385, 'sperm whales hunt below here', 'L'],
  [535, 'emperor penguins dive this deep', 'R'],
  [660, 'pressure: 67x the surface', 'L'],
  [800, 'siphonophore drift zone', 'R'],
  [1040, 'THE MIDNIGHT ZONE', 'L', true],
  [1240, 'anglerfish territory', 'R'],
  [1550, 'sperm whales duel giant squid here', 'L'],
  [1850, 'giant squid territory', 'R'],
  [2150, 'colossal squid eyes: football-sized', 'L'],
  [2500, 'the water is 2°C and utterly black', 'R'],
  [3000, 'THE ABYSSAL ZONE', 'L', true],
  [3800, 'the Titanic rests here — 3,800m', 'R'],
  [4400, 'cusk eels patrol the plain', 'L'],
  [4900, 'the abyssal plain stretches out', 'R'],
  [5500, 'deeper than most submarines survive', 'L'],
  [6000, 'THE HADAL ZONE', 'R', true],
  [6500, 'named for Hades. fitting.', 'L'],
  [7000, 'the trench floor — a perfect dive ends here', 'R', true],
];

const MARATHON_MILESTONES: Array<[number, string, boolean]> = [
  [8500, 'beyond the Mariana rim', false],
  [10984, 'CHALLENGER DEEP — 10,984m', true],
  [12800, 'the earth’s crust begins to creak', false],
  [16000, 'HYDROTHERMAL RIFT ZONE', true],
  [19500, 'crushing mantle pressure', false],
  [24000, 'THE LITHOSPHERE TRENCH', true],
];

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function depthColor(depth: number): string {
  if (depth <= DEPTH_STOPS[0][0]) return DEPTH_STOPS[0][1];
  for (let i = 0; i < DEPTH_STOPS.length - 1; i++) {
    const [d0, c0] = DEPTH_STOPS[i];
    const [d1, c1] = DEPTH_STOPS[i + 1];
    if (depth <= d1) {
      const t = (depth - d0) / (d1 - d0);
      const rgb0 = hexToRgb(c0);
      const rgb1 = hexToRgb(c1);
      return `rgb(${Math.round(lerp(rgb0[0], rgb1[0], t))},${Math.round(
        lerp(rgb0[1], rgb1[1], t),
      )},${Math.round(lerp(rgb0[2], rgb1[2], t))})`;
    }
  }
  return DEPTH_STOPS[DEPTH_STOPS.length - 1][1];
}

function drawFishSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dir: number,
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, size, 0.45 * size, 0, 0, Math.PI * 2);
  ctx.moveTo(x - dir * size, y);
  ctx.lineTo(x - dir * size * 1.7, y - 0.5 * size);
  ctx.lineTo(x - dir * size * 1.7, y + 0.5 * size);
  ctx.closePath();
  ctx.fill();
}

export interface DescentEngineOpts {
  tagline?: string;
  subline?: string;
  mascotId?: MascotId;
  lowPower?: boolean;
  reducedMotion?: boolean;
  muted?: boolean;
  onMuteToggle?: (muted: boolean) => void;
}

export interface DescentEngineHandle {
  intro: (opts?: { tagline?: string; subline?: string; mode?: GameMode }) => void;
  descendToRound: (
    roundIndex: number,
    promptText: string,
    totalRounds?: number,
    durationMs?: number,
    mode?: GameMode,
    category?: string,
  ) => void;
  plunge: (payload: PlungePayload, onDone?: () => void) => void;
  finale: () => void;
  setUrgency: (urgency: number) => void;
  typeFx: (x: number, y: number) => void;
  submitFx: (rect: DOMRect) => void;
  rejectFx: () => void;
  setMascot: (id: MascotId, gold?: boolean) => void;
  setPreferences: (opts: { lowPower?: boolean; reducedMotion?: boolean; muted?: boolean }) => void;
  setModeHud: (mode: GameMode, roundIndex: number, streak?: number) => void;
  destroy: () => void;
}

interface Tween {
  t0: number;
  dur: number;
  ease: (t: number) => number;
  upd: (v: number) => void;
  done?: () => void;
}

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  par: number;
  a: number;
  ph: number;
}

interface Bubble {
  x: number;
  d: number;
  r: number;
  vd: number;
  wob: number;
  life: number;
  col: string;
}

interface Spark {
  x: number;
  d: number;
  vx: number;
  vd: number;
  r: number;
  life: number;
  t: number;
  color: string;
  grav?: boolean;
}

interface InkPuff {
  x: number;
  d: number;
  vx: number;
  vd: number;
  r: number;
  life: number;
  t: number;
}

interface RoamFish {
  x: number;
  dOff: number;
  sp: number;
  s: number;
  ph: number;
}

interface OrbitItem {
  ang: number;
  rad: number;
  w: number;
  ph: number;
  s: number;
}

interface TierLine {
  tier: TierId;
  d: number;
  passed: boolean;
  el: HTMLDivElement;
}

export function createDescentEngine(
  container: HTMLElement,
  initOpts: DescentEngineOpts = {},
): DescentEngineHandle {
  const audio = getDescentAudio();
  const releaseAudio = audio.acquire();

  let mascotId: MascotId = initOpts.mascotId ?? 'krill';
  let mascotChar = getMascotCharacter(mascotId);
  let isGoldMascot = false;
  let lowPower = !!initOpts.lowPower;
  let reducedMotion = !!initOpts.reducedMotion;
  if (typeof initOpts.muted === 'boolean') {
    audio.setMuted(initOpts.muted);
  }

  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);

  // Build exact DOM layer stack inside container
  container.innerHTML = `
    <div class="ds-stage">
      <canvas class="ds-sea"></canvas>
      <div class="ds-world">
        <div class="ds-surface">
          <div class="ds-title"></div>
          <div class="ds-tagline"></div>
          <div class="ds-subline"></div>
        </div>
      </div>
      <canvas class="ds-fore"></canvas>
      <div class="ds-dim"></div>
      <div class="ds-vignette"></div>
      <div class="ds-edge"></div>
      <div class="ds-flash"></div>
      <div class="ds-hud">
        <div class="ds-pod ds-px"><div class="label">DEPTH</div><div class="ds-depth-num">0m</div></div>
        <div class="ds-hud-mid"><div class="ds-dots"></div><div class="ds-prompt-count">SURFACE</div></div>
        <div class="ds-pod ds-px ds-score-pod"><div class="label">SCORE</div><div class="ds-score-num">0</div></div>
      </div>
      <div class="ds-mascot" title="poke your buddy" role="button" tabindex="0" aria-label="Poke mascot buddy">
        <span class="ds-mascot-sprite">
          <img alt="">
        </span>
        <span class="ds-blub">blub!</span>
      </div>
      <div class="ds-crt"></div>
      <button class="ds-mute" type="button" aria-label="Toggle sound" aria-pressed="false"></button>
    </div>
  `;

  const stageEl = container.querySelector('.ds-stage') as HTMLDivElement;
  const seaCanvas = container.querySelector('.ds-sea') as HTMLCanvasElement;
  const foreCanvas = container.querySelector('.ds-fore') as HTMLCanvasElement;
  const worldEl = container.querySelector('.ds-world') as HTMLDivElement;
  const surfaceEl = container.querySelector('.ds-surface') as HTMLDivElement;
  const titleEl = container.querySelector('.ds-title') as HTMLDivElement;
  const taglineEl = container.querySelector('.ds-tagline') as HTMLDivElement;
  const sublineEl = container.querySelector('.ds-subline') as HTMLDivElement;
  const dimEl = container.querySelector('.ds-dim') as HTMLDivElement;
  const vignetteEl = container.querySelector('.ds-vignette') as HTMLDivElement;
  const edgeEl = container.querySelector('.ds-edge') as HTMLDivElement;
  const flashEl = container.querySelector('.ds-flash') as HTMLDivElement;
  const depthNumEl = container.querySelector('.ds-depth-num') as HTMLDivElement;
  const dotsEl = container.querySelector('.ds-dots') as HTMLDivElement;
  const promptCountEl = container.querySelector('.ds-prompt-count') as HTMLDivElement;
  const scoreNumEl = container.querySelector('.ds-score-num') as HTMLDivElement;
  const mascotEl = container.querySelector('.ds-mascot') as HTMLDivElement;
  const mascotImg = mascotEl.querySelector('img') as HTMLImageElement;
  const blubEl = mascotEl.querySelector('.ds-blub') as HTMLSpanElement;
  const crtEl = container.querySelector('.ds-crt') as HTMLDivElement;
  const muteBtn = container.querySelector('.ds-mute') as HTMLButtonElement;

  const seaCtx = seaCanvas.getContext('2d')!;
  const foreCtx = foreCanvas.getContext('2d')!;

  // Set title letters ("KRILLIAD") with wave animation
  const TITLE_WORD = 'KRILLIAD';
  titleEl.innerHTML = '';
  for (let i = 0; i < TITLE_WORD.length; i++) {
    const sp = document.createElement('span');
    sp.textContent = TITLE_WORD[i];
    sp.style.animationDelay = `${(i * 0.18).toFixed(2)}s`;
    titleEl.appendChild(sp);
  }
  taglineEl.textContent = initOpts.tagline ?? 'THE ENDLESS DIVE';
  sublineEl.textContent =
    initOpts.subline ?? '7 prompts · 25 seconds each · rarer answers sink deeper';

  // HUD dots (7 default)
  const renderDots = (count: number) => {
    dotsEl.innerHTML = '';
    for (let i = 0; i < count; i++) {
      dotsEl.appendChild(document.createElement('i'));
    }
  };
  renderDots(ROUNDS_PER_DIVE);

  // Mute button SVG & sync
  const speakerSvg = (muted: boolean) =>
    muted
      ? `<svg viewBox="0 0 20 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M2 6h3l4-4v12l-4-4H2z"/><path d="M12 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z"/></svg>`
      : `<svg viewBox="0 0 20 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M2 6h3l4-4v12l-4-4H2z"/><rect x="11" y="6" width="2" height="4"/><rect x="15" y="3" width="2" height="10"/></svg>`;

  const syncMuteUi = (muted: boolean) => {
    muteBtn.classList.toggle('off', muted);
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
    muteBtn.innerHTML = speakerSvg(muted);
  };
  syncMuteUi(audio.isMuted());
  const unsubMute = audio.subscribeMute(syncMuteUi);

  const onMuteClick = () => {
    const next = !audio.isMuted();
    audio.setMuted(next);
    initOpts.onMuteToggle?.(next);
  };
  muteBtn.addEventListener('click', onMuteClick);

  // Mascot styling & sprite helper
  const applyMascotVisuals = () => {
    mascotChar = getMascotCharacter(mascotId);
    mascotEl.style.setProperty('--dsm-color', mascotChar.color);
    mascotEl.style.setProperty('--dsm-glow', `${mascotChar.color}b3`);
    mascotEl.style.setProperty('--dsm-shadow', `${mascotChar.color}73`);
    mascotImg.src = getMascotSprite(mascotId, isGoldMascot);
    mascotImg.alt = mascotChar.alt;
    blubEl.textContent = mascotChar.blub;
    mascotEl.classList.toggle('gold', isGoldMascot);
  };
  applyMascotVisuals();

  // Cached sprites
  const krillImg = getCachedImage(getMascotSprite('krill', false));
  const krillGoldImg = getCachedImage(getMascotSprite('krill', true));
  const schoolerFishImg = getCachedImage(getTierSprite('schooler'));

  // Ambient depth labels + dynamic marathon extension
  let maxSpawnedAmbientDepth = 7000;
  const addAmbientMarker = (depth: number, label: string, side: AmbSide, major = false) => {
    const div = document.createElement('div');
    div.className = `ds-amb ${side}${major ? ' major' : ''}`;
    div.innerHTML =
      side === 'L'
        ? `<span class="dash">──</span> ${label}`
        : `${label} <span class="dash">──</span>`;
    div.style.top = `${2 * depth - 9}px`;
    worldEl.appendChild(div);
  };

  for (const [d, text, side, major] of BASE_AMBIENT) {
    addAmbientMarker(d, text, side, major);
  }

  const ensureWorldDepth = (targetDepth: number) => {
    const requiredHeight = Math.max(14800, Math.round((targetDepth + 2000) * 2));
    if (parseFloat(worldEl.style.height || '14800') < requiredHeight) {
      worldEl.style.height = `${requiredHeight}px`;
    }
    while (maxSpawnedAmbientDepth < targetDepth + 1500) {
      const nextBase = maxSpawnedAmbientDepth;
      let spawnedAny = false;
      for (const [md, mLabel, mMajor] of MARATHON_MILESTONES) {
        if (md > nextBase && md <= targetDepth + 2500) {
          addAmbientMarker(md, mLabel, md % 2 === 0 ? 'R' : 'L', mMajor);
          maxSpawnedAmbientDepth = Math.max(maxSpawnedAmbientDepth, md);
          spawnedAny = true;
        }
      }
      if (!spawnedAny) {
        const nextD = Math.max(25000, Math.floor(maxSpawnedAmbientDepth / 2500) * 2500 + 2500);
        const isMajor = nextD % 5000 === 0;
        const label = isMajor
          ? `ABYSSAL SECTOR ${(nextD / 1000).toFixed(0)}KM`
          : `uncharted rift — ${nextD.toLocaleString('en-US')}m`;
        addAmbientMarker(nextD, label, nextD % 5000 === 0 ? 'R' : 'L', isMajor);
        maxSpawnedAmbientDepth = nextD;
      }
    }
  };

  // Camera & state variables
  let phase: 'intro' | 'descend' | 'round' | 'plunge' | 'landed' | 'finale' = 'intro';
  let targetCamDepth = -45;
  let camDepth = -45;
  let bobCamDepth = -45;
  let prevBobCamDepth = -45;
  let playerDepth = 0;
  let displayDepth = 0;
  let roundCount = 0;
  let plungeDepth = 0;
  let chipOffsetX = 0;
  let cardOffsetBottom = 210;
  let activeMode: GameMode = 'endless';
  let layoutDirty = true;

  let cardEl: HTMLDivElement | null = null;
  let tierLines: TierLine[] | null = null;
  let activeTweens: Tween[] = [];
  let timers: number[] = [];
  let lastTickSec = -1;
  let destroyed = false;

  // Orbiting creatures & particles
  let orbitItems: OrbitItem[] | null = null;
  let orbitMode: 'follow' | 'hold' | null = null;
  let orbitSpread = 0;
  let orbitCenter: { x: number; d: number } | null = null;
  let mascotOrbit: { x: number; d: number } | null = null;
  let perchedIconEl: HTMLElement | null = null;
  let activePlungeTier: TierId | null = null;
  let plunging = false;

  const bubbles: Bubble[] = [];
  const sparks: Spark[] = [];
  const inkPuffs: InkPuff[] = [];

  // Marine snow particles
  const seaSnow: SnowFlake[] = [];
  const foreSnow: SnowFlake[] = [];
  const initSnow = () => {
    seaSnow.length = 0;
    foreSnow.length = 0;
    const seaCount = lowPower ? 36 : 78;
    const foreCount = lowPower ? 18 : 40;
    for (let i = 0; i < seaCount; i++) {
      seaSnow.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1, 2.4),
        par: rand(0.25, 0.55),
        a: rand(0.14, 0.45),
        ph: rand(0, 9),
      });
    }
    for (let i = 0; i < foreCount; i++) {
      foreSnow.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1.4, 3),
        par: rand(0.75, 1.2),
        a: rand(0.18, 0.55),
        ph: rand(0, 9),
      });
    }
  };

  // Roaming silhouette fish
  const roamFish: RoamFish[] = [];
  for (let i = 0; i < 4; i++) {
    roamFish.push({
      x: Math.random() * (width || 400),
      dOff: rand(-180, 180),
      sp: rand(14, 34) * (Math.random() < 0.5 ? -1 : 1),
      s: rand(7, 14),
      ph: rand(0, 9),
    });
  }

  // Coordinate helpers
  const centerX = () => width / 2 - 24 * (width < 700 ? 1 : 0);
  const ey = (depth: number) => height / 2 + (depth - bobCamDepth) * 2;
  const invY = (screenY: number) => bobCamDepth + (screenY - height / 2) / 2;
  const visibleDepth = (depth: number, margin: number) => {
    const sy = ey(depth);
    return sy > -margin && sy < height + margin;
  };
  const cardTopY = () => (height / 2 - cardOffsetBottom) / 2;

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const addTween = (
    dur: number,
    ease: (t: number) => number,
    upd: (v: number) => void,
    done?: () => void,
  ) => {
    activeTweens.push({ t0: performance.now(), dur, ease, upd, done });
  };

  const spawnBubble = (x: number, screenY: number, r: number, col = '200,235,255') => {
    if (bubbles.length > 90) return;
    bubbles.push({
      x: x + rand(-3, 3),
      d: invY(screenY),
      r,
      vd: 14 + 18 * Math.random(),
      wob: 9 * Math.random(),
      life: 4,
      col,
    });
  };

  const spawnSlowBubble = (x: number, screenY: number) => {
    spawnBubble(x, screenY, 1.2 + 1.8 * Math.random(), '143,163,196');
    const b = bubbles[bubbles.length - 1];
    if (b) b.vd = 5 + 6 * Math.random();
  };

  const spawnSparks = (
    x: number,
    screenY: number,
    color: string,
    count: number,
    speedScale: number,
  ) => {
    const d = invY(screenY);
    for (let i = 0; i < count && sparks.length < 260; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (30 + 130 * Math.random()) * speedScale;
      sparks.push({
        x,
        d,
        vx: Math.cos(ang) * spd,
        vd: (Math.sin(ang) * spd) / 2,
        r: 1.5 + 2.5 * Math.random(),
        life: 0.6 + 0.8 * Math.random(),
        t: 0,
        color,
      });
    }
  };

  const spawnInk = (x: number, screenY: number, count: number) => {
    const d = invY(screenY);
    for (let i = 0; i < count && inkPuffs.length < 30; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(6, 60);
      inkPuffs.push({
        x,
        d,
        vx: Math.cos(ang) * spd,
        vd: (Math.sin(ang) * spd) / 2,
        r: rand(12, 44),
        life: rand(1.2, 2.2),
        t: 0,
      });
    }
  };

  const triggerShake = () => {
    if (reducedMotion) return;
    stageEl.classList.remove('ds-shake');
    void stageEl.offsetWidth;
    stageEl.classList.add('ds-shake');
  };

  const triggerCrtZap = () => {
    if (reducedMotion) return;
    crtEl.classList.remove('zap');
    void crtEl.offsetWidth;
    crtEl.classList.add('zap');
  };

  const triggerFlash = (color: string, count: number, durMs: number) => {
    if (reducedMotion) return;
    let i = 0;
    const step = () => {
      flashEl.style.transition = 'none';
      flashEl.style.background = color;
      flashEl.style.opacity = '0.42';
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          flashEl.style.transition = `opacity ${durMs}ms ease-out`;
          flashEl.style.opacity = '0';
        }),
      );
      if (++i < count) {
        scheduleTimeout(step, 2.1 * durMs);
      }
    };
    step();
  };

  const updateSpotlight = (x: number, y: number, radius = 66) => {
    dimEl.style.background = `radial-gradient(circle at ${x}px ${y}px, transparent ${radius}px, rgba(2,4,10,.72) ${
      radius + 90
    }px, rgba(2,4,10,.96) ${radius + 260}px)`;
  };

  const triggerMascotAnim = (cls: string, ms?: number) => {
    mascotImg.classList.remove(
      'celebrate',
      'faint',
      'sad',
      'roll',
      'dart',
      'jet',
      'chomp',
      'punch',
    );
    void mascotImg.offsetWidth;
    if (cls) mascotImg.classList.add(cls);
    if (cls && ms) {
      scheduleTimeout(() => mascotImg.classList.remove(cls), ms);
    }
  };

  // Mascot spring state
  let mx = width * 0.72;
  let my = height * 0.4;
  let mRot = 0;
  let lastBubbleTime = 0;
  let lastGoldSparkTime = 0;

  const pokeMascot = () => {
    audio.eventFromGesture('blub');
    triggerMascotAnim(mascotChar.poke, mascotChar.pokeMs);
    blubEl.textContent = mascotChar.blub;
    blubEl.classList.remove('show');
    void blubEl.offsetWidth;
    blubEl.classList.add('show');
    for (let i = 0; i < 6; i++) {
      spawnBubble(mx + rand(-16, 26), my - 16, 1 + 3 * Math.random());
    }
    spawnSparks(mx, my, isGoldMascot ? '#ffd166' : mascotChar.color, 10, 0.5);
  };

  mascotEl.addEventListener('click', pokeMascot);
  const onMascotKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pokeMascot();
    }
  };
  mascotEl.addEventListener('keydown', onMascotKey);

  // Bioluminescent mouse sparkle below 550m
  let lastPointerSpark = 0;
  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (reducedMotion || lowPower || bobCamDepth <= 550 || now - lastPointerSpark <= 50) return;
    if (sparks.length >= 250) return;
    lastPointerSpark = now;
    const rect = container.getBoundingClientRect();
    sparks.push({
      x: e.clientX - rect.left + rand(-6, 6),
      d: invY(e.clientY - rect.top) + rand(-4, 4),
      vx: rand(-14, 14),
      vd: rand(-10, 10) / 2,
      r: 1.6,
      life: 0.9,
      t: 0,
      color: '#4de3ff',
    });
  };
  container.addEventListener('pointermove', onPointerMove);

  const computeCardOffset = () => {
    if (!cardEl) return;
    const dockEl = container.parentElement?.querySelector('.ds-dock') as HTMLElement | null;
    const dockTop = dockEl && dockEl.offsetTop > 0 ? dockEl.offsetTop : Math.max(240, height - 92);
    const cardH = cardEl.offsetHeight || 136;
    // Leave safe top clearance below HUD (78px) especially when mobile virtual keyboard shrinks viewport
    const maxBottom = Math.max(12, Math.min(width < 700 ? 175 : 210, (dockTop - cardH) / 2));
    const minTopClearance = height < 540 ? 74 : 88;
    const desiredTopFromDock = Math.max(minTopClearance, (dockTop - cardH) / 2);
    cardOffsetBottom = Math.max(8, Math.min(maxBottom, desiredTopFromDock));
    layoutDirty = false;
  };

  const resize = () => {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);

    seaCanvas.width = Math.round(width * dpr);
    seaCanvas.height = Math.round(height * dpr);
    seaCanvas.style.width = `${width}px`;
    seaCanvas.style.height = `${height}px`;
    seaCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    foreCanvas.width = Math.round(width * dpr);
    foreCanvas.height = Math.round(height * dpr);
    foreCanvas.style.width = `${width}px`;
    foreCanvas.style.height = `${height}px`;
    foreCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    surfaceEl.style.top = `${Math.round(-height * 0.42)}px`;
    layoutDirty = true;
    initSnow();
  };

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  window.addEventListener('resize', resize);

  const updateHudDots = (mode: GameMode, roundIdx: number, streak = 0) => {
    activeMode = mode;
    if (mode === 'marathon') {
      const activeIdx = roundIdx % ROUNDS_PER_DIVE;
      if (dotsEl.children.length !== ROUNDS_PER_DIVE) renderDots(ROUNDS_PER_DIVE);
      Array.from(dotsEl.children).forEach((el, idx) => {
        el.className = idx < activeIdx ? 'done' : idx === activeIdx ? 'cur' : '';
      });
      promptCountEl.textContent =
        streak > 0 ? `ABYSS ROUND ${roundIdx + 1} · STREAK ${streak}` : `ABYSS ROUND ${roundIdx + 1}`;
      return;
    }

    if (dotsEl.children.length !== ROUNDS_PER_DIVE) renderDots(ROUNDS_PER_DIVE);
    Array.from(dotsEl.children).forEach((el, idx) => {
      el.className = idx < roundIdx ? 'done' : idx === roundIdx ? 'cur' : '';
    });
    promptCountEl.textContent = `PROMPT ${roundIdx + 1} OF ${ROUNDS_PER_DIVE}`;
  };

  const removeTierLines = (immediate = false) => {
    if (!tierLines) return;
    for (const tl of tierLines) {
      if (immediate) {
        tl.el.remove();
      } else {
        const el = tl.el;
        el.style.transition = 'opacity 0.6s';
        el.style.opacity = '0';
        window.setTimeout(() => el.remove(), 650);
      }
    }
    tierLines = null;
  };

  const updateScoreHud = (newScore: number, slam: boolean) => {
    scoreNumEl.textContent = newScore.toLocaleString('en-US');
    if (slam) {
      scoreNumEl.classList.remove('slam');
      void scoreNumEl.offsetWidth;
      scoreNumEl.classList.add('slam');
    }
  };

  // Main 60fps animation loop
  let rafId = 0;
  let lastFrameTime = performance.now();

  const renderFrame = (now: number) => {
    if (destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const tSec = now / 1000;

    // Step tweens
    for (let i = activeTweens.length - 1; i >= 0; i--) {
      const tw = activeTweens[i];
      const u = (now - tw.t0) / tw.dur;
      if (u >= 1) {
        tw.upd(tw.ease(1));
        activeTweens.splice(i, 1);
        tw.done?.();
      } else {
        tw.upd(tw.ease(Math.max(0, u)));
      }
    }

    // Update prompt card vertical offset only when layout changed (avoids per-frame reflow jank)
    if (cardEl && (phase === 'round' || phase === 'descend') && layoutDirty) {
      computeCardOffset();
      if (phase === 'round') {
        targetCamDepth = playerDepth + cardTopY();
      }
    }

    // Camera exponential tracking + subtle underwater breathing bob
    camDepth += (targetCamDepth - camDepth) * (1 - Math.exp(-6.5 * dt));
    prevBobCamDepth = bobCamDepth;
    bobCamDepth = camDepth + (reducedMotion ? 0 : 2.2 * Math.sin(0.45 * tSec));

    worldEl.style.transform = `translate3d(0,${(height / 2 - 2 * bobCamDepth).toFixed(2)}px,0)`;

    const depthLabel = `${Math.round(displayDepth).toLocaleString('en-US')}m`;
    if (depthNumEl.textContent !== depthLabel) {
      depthNumEl.textContent = depthLabel;
    }

    vignetteEl.style.opacity = Math.min(0.72, 0.25 + Math.max(0, bobCamDepth) / 2400).toFixed(3);

    // 1) Draw sea canvas
    const topDepth = bobCamDepth - height / 4;
    const botDepth = bobCamDepth + height / 4;
    const bgGrad = seaCtx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, depthColor(Math.max(0, topDepth)));
    bgGrad.addColorStop(0.5, depthColor(Math.max(0, bobCamDepth)));
    bgGrad.addColorStop(1, depthColor(Math.max(0, botDepth)));
    seaCtx.fillStyle = bgGrad;
    seaCtx.fillRect(0, 0, width, height);

    drawParallaxRidges(seaCtx, width, height, bobCamDepth, ey, tSec, reducedMotion);

    const surfaceScreenY = ey(0);
    if (surfaceScreenY > -40) {
      drawPixelSkyAndBoat(seaCtx, width, surfaceScreenY, tSec, 0);

      // Wave silhouette filling ocean surface top
      seaCtx.beginPath();
      seaCtx.moveTo(0, surfaceScreenY);
      for (let x = 0; x <= width; x += 8) {
        const wy =
          surfaceScreenY + 3 * Math.sin(0.02 * x + 1.6 * tSec) + 2.4 * Math.sin(0.011 * x - tSec);
        seaCtx.lineTo(x, wy);
      }
      seaCtx.lineTo(width, surfaceScreenY + 36);
      seaCtx.lineTo(0, surfaceScreenY + 36);
      seaCtx.closePath();
      seaCtx.fillStyle = depthColor(0);
      seaCtx.fill();

      // White foam line along wave crest
      seaCtx.beginPath();
      for (let x = 0; x <= width; x += 8) {
        const wy =
          surfaceScreenY + 3 * Math.sin(0.02 * x + 1.6 * tSec) + 2.4 * Math.sin(0.011 * x - tSec);
        if (x === 0) seaCtx.moveTo(x, wy);
        else seaCtx.lineTo(x, wy);
      }
      seaCtx.strokeStyle = 'rgba(232,241,255,.6)';
      seaCtx.lineWidth = 2;
      seaCtx.stroke();
    }

    // Background marine snow
    const scrollPx = (bobCamDepth - prevBobCamDepth) * 2;
    for (const s of seaSnow) {
      s.y -= scrollPx * s.par - 7.2 * dt;
      s.x += 9 * Math.sin(0.6 * tSec + s.ph) * dt;
      if (s.y > height + 10) s.y -= height + 20;
      if (s.y < -10) s.y += height + 20;
      if (s.x > width + 10) s.x = -10;
      if (s.x < -10) s.x = width + 10;
      seaCtx.fillStyle = `rgba(200,220,255,${s.a})`;
      seaCtx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Depth-specific ocean wildlife silhouettes
    const silColor = 'rgba(4,9,18,0.85)';
    if (visibleDepth(85, 80)) {
      seaCtx.fillStyle = silColor;
      for (let i = 0; i < 9; i++) {
        const fx = ((26 * tSec + 46 * i + i * i * 7) % (width + 360)) - 180;
        const fy = ey(85) + 12 * Math.sin(2 * tSec + i) + (i % 3) * 14;
        drawFishSilhouette(seaCtx, fx, fy, 8, 1);
      }
    }
    if (visibleDepth(800, 120)) {
      for (let i = 0; i < 22; i++) {
        const sx = 0.12 * width + 0.034 * width * i;
        const sy = ey(800) + 22 * Math.sin(0.7 * tSec + 0.55 * i);
        const alpha = Math.max(0.06, 0.25 + 0.2 * Math.sin(3 * tSec + i));
        seaCtx.fillStyle = `rgba(77,227,255,${alpha})`;
        seaCtx.beginPath();
        seaCtx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        seaCtx.fill();
      }
    }
    if (visibleDepth(980, 80)) {
      for (let i = 0; i < 6; i++) {
        const lx = ((14 * tSec + 110 * i) % (width + 200)) - 100;
        const ly = ey(980) + 20 * Math.sin(tSec + 2 * i) + 8 * i;
        seaCtx.fillStyle = silColor;
        drawFishSilhouette(seaCtx, lx, ly, 5, -1);
        seaCtx.fillStyle = `rgba(232,241,255,${0.25 + 0.25 * Math.sin(5 * tSec + i)})`;
        seaCtx.fillRect(lx - 1, ly - 1, 2, 2);
      }
    }
    if (visibleDepth(3800, 160)) {
      // Titanic hull silhouette at 3,800m
      const tx = 0.5 * width;
      const ty = ey(3800);
      seaCtx.fillStyle = 'rgba(4,9,18,0.9)';
      seaCtx.save();
      seaCtx.translate(tx, ty);
      seaCtx.rotate(0.06);
      seaCtx.fillRect(-110, -8, 140, 22);
      seaCtx.beginPath();
      seaCtx.moveTo(-110, -8);
      seaCtx.lineTo(-132, 14);
      seaCtx.lineTo(-110, 14);
      seaCtx.closePath();
      seaCtx.fill();
      for (let f = 0; f < 3; f++) {
        seaCtx.fillRect(-92 + 34 * f, -22, 8, 14);
      }
      seaCtx.fillRect(58, -4, 60, 18);
      seaCtx.restore();
    }
    if (visibleDepth(4400, 80)) {
      for (let i = 0; i < 8; i++) {
        const px = (0.13 * i + 0.05) * width + 14 * Math.sin(0.8 * tSec + 2 * i);
        const py = ey(4400) + 18 * Math.sin(1.3 * tSec + i) + (i % 3) * 10;
        seaCtx.fillStyle = `rgba(255,93,143,${0.15 + 0.2 * Math.sin(4 * tSec + 3 * i)})`;
        seaCtx.fillRect(px, py, 2, 2);
      }
    }

    // Roaming silhouette fish
    seaCtx.fillStyle = 'rgba(4,9,18,0.7)';
    const motionDt = reducedMotion ? 0 : dt;
    for (const f of roamFish) {
      f.x += f.sp * motionDt;
      if (f.sp > 0 && f.x > width + 60) {
        f.x = -60;
        f.dOff = rand(-200, 200);
      }
      if (f.sp < 0 && f.x < -60) {
        f.x = width + 60;
        f.dOff = rand(-200, 200);
      }
      const fy = ey(bobCamDepth + f.dOff) + 10 * Math.sin(tSec + f.ph);
      if (bobCamDepth + f.dOff > 20) {
        drawFishSilhouette(seaCtx, f.x, fy, f.s, Math.sign(f.sp));
      }
    }

    // 2) Draw foreground canvas
    foreCtx.clearRect(0, 0, width, height);

    for (const s of foreSnow) {
      s.y -= scrollPx * s.par - 12 * dt;
      s.x += 13.2 * Math.sin(0.5 * tSec + s.ph) * dt;
      if (s.y > height + 12) s.y -= height + 24;
      if (s.y < -12) s.y += height + 24;
      if (s.x > width + 12) s.x = -12;
      if (s.x < -12) s.x = width + 12;
      foreCtx.fillStyle = `rgba(220,235,255,${s.a})`;
      foreCtx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Active plunge glow + orbiting schooler fish
    if (plunging) {
      const px = centerX() + chipOffsetX;
      const py = ey(plungeDepth);
      const glow = foreCtx.createRadialGradient(px, py - 32, 6, px, py - 32, 80);
      glow.addColorStop(0, 'rgba(77,227,255,.14)');
      glow.addColorStop(1, 'rgba(77,227,255,0)');
      foreCtx.fillStyle = glow;
      foreCtx.beginPath();
      foreCtx.arc(px, py - 32, 80, 0, Math.PI * 2);
      foreCtx.fill();

      if (activePlungeTier === 'schooler' && schoolerFishImg.complete) {
        const offsets = [
          [-64, -26],
          [-88, 10],
          [64, -18],
          [88, 18],
          [-40, 34],
          [44, 38],
        ];
        for (let i = 0; i < offsets.length; i++) {
          const ox = px + offsets[i][0];
          const oy = py + offsets[i][1] + 6 * Math.sin(4 * tSec + i);
          const dir = offsets[i][0] > 0 ? 1 : -1;
          foreCtx.save();
          foreCtx.translate(ox, oy);
          foreCtx.scale(dir, 1);
          foreCtx.drawImage(schoolerFishImg, -18, -18, 36, 36);
          foreCtx.restore();
        }
      }
    }

    // Orbiting Krill swarm for Krillion tier
    if (orbitItems && krillImg.complete) {
      const ox =
        orbitMode === 'follow' && plunging
          ? centerX() + chipOffsetX
          : orbitCenter
            ? orbitCenter.x
            : centerX();
      const oy =
        orbitMode === 'follow' && plunging
          ? ey(plungeDepth)
          : orbitCenter
            ? ey(orbitCenter.d)
            : height / 2;
      const scaleMul = orbitMode === 'hold' ? 0.62 : 1;
      for (const it of orbitItems) {
        const rad = it.rad * scaleMul * (1 + 7 * orbitSpread);
        const ix = ox + Math.cos(it.ang + tSec * it.w) * rad * 1.12;
        const iy = oy + Math.sin(it.ang + tSec * it.w) * rad * 0.62 + 4 * Math.sin(2.2 * tSec + it.ph);
        const facing = -Math.sin(it.ang + tSec * it.w) * it.w > 0 ? 1 : -1;
        foreCtx.globalAlpha = Math.max(0, 0.92 - 1.15 * orbitSpread);
        foreCtx.save();
        foreCtx.translate(ix, iy);
        foreCtx.scale(facing, 1);
        foreCtx.drawImage(isGoldMascot ? krillGoldImg : krillImg, -it.s / 2, -it.s / 2, it.s, it.s);
        foreCtx.restore();
      }
      foreCtx.globalAlpha = 1;
    }

    // Rising bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.d -= b.vd * dt;
      b.life -= dt;
      const by = ey(b.d);
      if (b.life <= 0 || by < -30 || by > height + 60) {
        bubbles.splice(i, 1);
        continue;
      }
      const bx = b.x + 3 * Math.sin(3 * tSec + b.wob);
      const alpha = Math.min(0.7, 0.5 * b.life);
      foreCtx.strokeStyle = `rgba(${b.col},${alpha})`;
      foreCtx.lineWidth = 1.2;
      foreCtx.beginPath();
      foreCtx.arc(bx, by, b.r, 0, Math.PI * 2);
      foreCtx.stroke();
    }

    // Rare squid ink puffs
    for (let i = inkPuffs.length - 1; i >= 0; i--) {
      const p = inkPuffs[i];
      p.t += dt;
      const ratio = p.t / p.life;
      if (ratio >= 1) {
        inkPuffs.splice(i, 1);
        continue;
      }
      p.vx *= 1 - 1.6 * dt;
      p.vd *= 1 - 1.6 * dt;
      p.x += p.vx * dt;
      p.d += p.vd * dt;
      const py = ey(p.d);
      const pr = p.r * (0.4 + ratio);
      foreCtx.globalAlpha = 0.55 * (1 - ratio);
      const g = foreCtx.createRadialGradient(p.x, py, 0, p.x, py, pr);
      g.addColorStop(0, 'rgba(60,4,14,.95)');
      g.addColorStop(1, 'rgba(20,0,6,0)');
      foreCtx.fillStyle = g;
      foreCtx.beginPath();
      foreCtx.arc(p.x, py, pr, 0, Math.PI * 2);
      foreCtx.fill();
    }
    foreCtx.globalAlpha = 1;

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.t += dt;
      if (sp.t > sp.life) {
        sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.d += sp.vd * dt;
      sp.vx *= 1 - 2.4 * dt;
      sp.vd *= 1 - 2.4 * dt;
      sp.vd += (sp.grav ? 26 : -8) * dt;
      foreCtx.globalAlpha = 1 - sp.t / sp.life;
      foreCtx.fillStyle = sp.color;
      foreCtx.fillRect(sp.x - sp.r / 2, ey(sp.d) - sp.r / 2, sp.r, sp.r);
    }
    foreCtx.globalAlpha = 1;

    // Right-edge Depth Ruler + YOU marker
    const rulerX = width - 14;
    const minTickD = Math.max(0, 10 * Math.floor(topDepth / 10));
    const maxTickD = botDepth;
    const zeroY = Math.max(0, ey(0));

    foreCtx.strokeStyle = 'rgba(125,147,184,.55)';
    foreCtx.lineWidth = 2;
    foreCtx.font = '13px "VT323", monospace';
    foreCtx.textAlign = 'right';

    if (zeroY < height) {
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX, zeroY);
      foreCtx.lineTo(rulerX, height);
      foreCtx.stroke();
    }

    const youY = ey(roundCount > 0 ? playerDepth : -100);
    for (let td = minTickD; td <= maxTickD; td += 10) {
      const ty = ey(td);
      if (ty < -4 || ty > height + 4) continue;
      const tickW = td % 100 === 0 ? 16 : td % 50 === 0 ? 10 : 5;
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX - tickW, ty);
      foreCtx.lineTo(rulerX, ty);
      foreCtx.stroke();
      if (td % 100 === 0 && !(roundCount > 0 && Math.abs(ty - youY) < 14)) {
        foreCtx.fillStyle = 'rgba(125,147,184,.95)';
        foreCtx.fillText(
          td === 0 ? '0m' : `-${td.toLocaleString('en-US')}m`,
          rulerX - tickW - 5,
          ty + 4,
        );
      }
    }

    if (roundCount > 0 && youY > -20 && youY < height + 20) {
      foreCtx.fillStyle = '#ff5d8f';
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX + 4, youY);
      foreCtx.lineTo(rulerX + 12, youY - 5);
      foreCtx.lineTo(rulerX + 12, youY + 5);
      foreCtx.closePath();
      foreCtx.fill();
      foreCtx.strokeStyle = 'rgba(255,93,143,.85)';
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX - 20, youY);
      foreCtx.lineTo(rulerX + 4, youY);
      foreCtx.stroke();
      foreCtx.font = '12px "VT323", monospace';
      foreCtx.fillText('YOU', rulerX - 24, youY + 4);
    }

    // 3) Spring-follow Mascot Buddy
    if (perchedIconEl && !perchedIconEl.isConnected) {
      perchedIconEl = null;
      mascotEl.classList.remove('perched');
    }

    let targetM: { x: number; y: number; rot: number };
    if (mascotOrbit) {
      targetM = {
        x: mascotOrbit.x + 44 * Math.cos(1.5 * tSec) * (1 + 3.5 * orbitSpread),
        y: ey(mascotOrbit.d) + 24 * Math.sin(1.5 * tSec) * (1 + 3.5 * orbitSpread),
        rot: 18 * Math.sin(1.5 * tSec),
      };
    } else if (perchedIconEl) {
      const iRect = perchedIconEl.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      targetM = {
        x: iRect.left - cRect.left + iRect.width / 2,
        y: iRect.top - cRect.top + iRect.height / 2,
        rot: 0,
      };
      mascotEl.classList.add('perched');
    } else if (phase === 'intro') {
      targetM = { x: 0.72 * width, y: ey(0) + 105, rot: 0 };
    } else if (phase === 'plunge') {
      targetM = { x: Math.min(centerX() + 95, width - 44), y: ey(plungeDepth) - 14, rot: 24 };
    } else if (phase === 'landed') {
      targetM = { x: 0.16 * width, y: 0.28 * height, rot: -8 };
    } else if (phase === 'round' || phase === 'descend') {
      targetM = { x: 48, y: Math.max(120, height - 168), rot: 0 };
    } else if (phase === 'finale') {
      targetM = { x: 0.82 * width, y: 0.16 * height, rot: -6 };
    } else {
      targetM = { x: 0.72 * width, y: 0.4 * height, rot: 6 };
    }

    const followAlpha = 1 - Math.exp((mascotOrbit ? -4.6 : perchedIconEl ? -3.4 : -2.6) * dt);
    mx += (targetM.x - mx) * followAlpha;
    my += (targetM.y - my) * followAlpha;
    mRot += (targetM.rot - mRot) * followAlpha;

    const bobAmp = reducedMotion ? 0 : Math.sin(1.7 * tSec) * (perchedIconEl ? 3 : 6);
    const halfM = (mascotEl.offsetWidth || 64) / 2;
    const swayRot = reducedMotion ? 0 : Math.sin(1.1 * tSec) * (perchedIconEl ? 1.5 : 4);
    mascotEl.style.transform = `translate3d(${mx - halfM}px,${
      my - halfM + bobAmp
    }px,0) rotate(${mRot + swayRot}deg)`;

    if (!reducedMotion && tSec - lastBubbleTime > 2.2 + Math.random()) {
      lastBubbleTime = tSec;
      spawnBubble(mx + 20, my + bobAmp - 8, 1.5 + 2 * Math.random());
    }
    if (!reducedMotion && isGoldMascot && tSec - lastGoldSparkTime > 0.55 && sparks.length < 200) {
      lastGoldSparkTime = tSec;
      sparks.push({
        x: mx + rand(-10, 10),
        d: invY(my + bobAmp + rand(-4, 12)),
        vx: rand(-10, 10),
        vd: rand(-14, 6) / 2,
        r: 1.2 + 1.6 * Math.random(),
        life: 0.6 + 0.5 * Math.random(),
        t: 0,
        color: Math.random() < 0.5 ? '#ffd166' : '#ffe9a8',
      });
    }

    rafId = requestAnimationFrame(renderFrame);
  };

  rafId = requestAnimationFrame(renderFrame);

  // Public Engine Methods
  return {
    intro(opts) {
      if (opts?.tagline !== undefined) taglineEl.textContent = opts.tagline;
      if (opts?.subline !== undefined) sublineEl.textContent = opts.subline;
      if (opts?.mode) activeMode = opts.mode;

      worldEl.querySelectorAll('.ds-landed,.ds-card,.ds-tierline,.ds-chip').forEach((el) => el.remove());
      removeTierLines(true);
      cardEl = null;
      worldEl.classList.remove('ds-reveal');
      dimEl.classList.remove('on');
      edgeEl.classList.remove('danger');
      activeTweens.length = 0;
      orbitItems = null;
      orbitMode = null;
      orbitSpread = 0;
      orbitCenter = null;
      mascotOrbit = null;
      perchedIconEl = null;
      mascotEl.classList.remove('perched', 'gold', 'gilding');
      isGoldMascot = false;
      applyMascotVisuals();

      playerDepth = 0;
      displayDepth = 0;
      roundCount = 0;
      updateScoreHud(0, false);
      promptCountEl.textContent = 'SURFACE';
      renderDots(ROUNDS_PER_DIVE);
      phase = 'intro';
      targetCamDepth = -45;
    },

    descendToRound(
      roundIndex,
      promptText,
      totalRounds = ROUNDS_PER_DIVE,
      durationMs = 2400,
      mode = activeMode,
      category?: string,
    ) {
      activeMode = mode;
      const startDepth = playerDepth;
      ensureWorldDepth(startDepth + 1500);

      // Smoothly fade out prior landed banners (matching Krillion)
      worldEl.querySelectorAll('.ds-landed').forEach((el) => {
        const div = el as HTMLDivElement;
        div.style.transition = 'opacity 0.6s ease-out';
        div.style.opacity = '0';
        scheduleTimeout(() => div.remove(), 650);
      });
      worldEl.querySelectorAll('.ds-card,.ds-chip').forEach((el) => el.remove());
      removeTierLines(false);
      perchedIconEl = null;
      mascotOrbit = null;
      mascotEl.classList.remove('perched');
      mascotImg.classList.remove('sad', 'faint');
      worldEl.classList.remove('ds-reveal');
      phase = 'descend';
      triggerCrtZap();

      updateHudDots(mode, roundIndex, roundCount);

      const card = document.createElement('div');
      card.className = 'ds-card ds-px';
      card.style.top = `${2 * startDepth}px`;
      card.style.animationDelay = '0.45s';
      const roundLabel =
        mode === 'marathon' ? `ABYSS ROUND ${roundIndex + 1}` : `PROMPT ${roundIndex + 1} OF ${totalRounds}`;
      card.innerHTML = `<div class="rnd"></div><div class="prompt"></div><div class="hint">▼ rarer answers sink deeper ▼</div>`;
      card.querySelector('.rnd')!.textContent = category
        ? `${roundLabel} · ${category.toUpperCase()}`
        : roundLabel;
      card.querySelector('.prompt')!.textContent = promptText;
      worldEl.appendChild(card);
      cardEl = card;
      computeCardOffset();

      // Smooth cubic ease-in-out descent tween to the prompt card depth
      const fromCam = targetCamDepth;
      const goalDepth = startDepth + cardTopY();
      const tweenMs = reducedMotion ? 180 : Math.max(600, durationMs);
      addTween(
        tweenMs,
        easeInOutCubic,
        (u) => {
          targetCamDepth = lerp(fromCam, goalDepth, u);
        },
        () => {
          if (phase === 'descend') {
            phase = 'round';
            layoutDirty = true;
          }
        },
      );
    },

    plunge(payload, onDone) {
      const startDepth = playerDepth;
      const deltaDepth = payload.tier ? payload.points * METERS_PER_POINT : 40;
      const destDepth = startDepth + deltaDepth;
      ensureWorldDepth(destDepth + 600);
      worldEl.classList.add('ds-reveal');

      // Dissolve prompt card with cyan spark burst
      if (cardEl) {
        const dying = cardEl;
        spawnSparks(centerX(), ey(startDepth + 60), '#4de3ff', 12, 0.6);
        dying.classList.add('gone');
        scheduleTimeout(() => dying.remove(), 650);
        cardEl = null;
      }

      if (!payload.tier) {
        // Timeout / Miss (1:1 Krillion choreography: shake + CRT zap + miss sfx + slate flash + sad mascot)
        phase = 'plunge';
        triggerShake();
        triggerCrtZap();
        audio.event('miss');
        triggerFlash('rgba(61,79,110,.5)', 1, 200);
        triggerMascotAnim('sad', 2600);

        scheduleTimeout(() => {
          phase = 'landed';
          const landed = document.createElement('div');
          landed.className = 'ds-landed miss';
          landed.style.top = `${2 * destDepth}px`;
          landed.style.setProperty('--tc', 'var(--tier-miss)');
          landed.innerHTML = `<div class="tname">NOTHING LANDED</div><div class="tans"></div><div class="tpts"><b>+0 PTS</b></div><div class="tsub"></div>`;
          landed.querySelector('.tans')!.textContent = payload.answerText
            ? `“${payload.answerText}”`
            : '—';
          landed.querySelector('.tsub')!.textContent = payload.sub;
          worldEl.appendChild(landed);
          playerDepth = startDepth;
          displayDepth = startDepth;
          roundCount += 1;
          targetCamDepth = destDepth + 30;
          updateScoreHud(payload.newScore, false);
          scheduleTimeout(() => worldEl.classList.remove('ds-reveal'), 900);
          onDone?.();
        }, 900);
        return;
      }

      const tier = payload.tier;
      phase = 'plunge';
      plunging = true;
      activePlungeTier = tier;
      const launchDepth = startDepth + 90;
      plungeDepth = launchDepth;
      chipOffsetX = 0;

      // Spawn 6 tier lines with staggered fade-in (matching Krillion)
      removeTierLines(true);
      tierLines = TIERS_ASCENDING.map((tDef, idx) => {
        const lineD = startDepth + tDef.score * METERS_PER_POINT;
        const lineEl = document.createElement('div');
        lineEl.className = 'ds-tierline';
        lineEl.style.top = `${2 * lineD}px`;
        lineEl.style.setProperty('--tc', TIER_HEX[tDef.id]);
        lineEl.style.opacity = '0';
        lineEl.innerHTML = `<div class="tag"><img src="${getTierSprite(
          tDef.id,
        )}" alt=""><span>${tDef.name.toUpperCase()}</span><span style="opacity:.75">· ${
          tDef.score
        }</span></div>`;
        worldEl.appendChild(lineEl);
        const stagger = 90 * idx;
        requestAnimationFrame(() => {
          lineEl.style.transition = `opacity 0.55s ease-out ${stagger}ms`;
          lineEl.style.opacity = '1';
        });
        return { tier: tDef.id, d: lineD, passed: false, el: lineEl };
      });

      // Spawn falling answer chip (uppercase smart-quoted, matching Krillion)
      const chip = document.createElement('div');
      chip.className = 'ds-chip ds-px';
      chip.textContent = `“${payload.answerText.toUpperCase()}”`;
      chip.style.setProperty('--cc', TIER_HEX[tier]);
      chip.style.transform = `translate3d(-50%, ${2 * launchDepth}px, 0)`;
      worldEl.appendChild(chip);

      audio.event('sink');

      const plungeTiming: Record<TierId, { dur: number; ease: (t: number) => number }> = {
        plankton: { dur: 3400, ease: easeInOutSine },
        tooclever: { dur: 3000, ease: easeInOutCubic },
        schooler: { dur: 3000, ease: easeInOutCubic },
        rare: { dur: 3400, ease: easeInOutCubic },
        deepcut: { dur: 4300, ease: easeInOutCubic },
        krillion: { dur: 4600, ease: easeInOutCubic },
      };

      const cfg = plungeTiming[tier];

      // Initial tier-specific choreography (1:1 with Krillion)
      if (tier === 'plankton') {
        triggerMascotAnim('sad', cfg.dur + 800);
      } else if (tier === 'tooclever') {
        triggerFlash('rgba(255,159,67,.7)', 3, 130);
        triggerShake();
        triggerMascotAnim('faint', 2400);
        // Everyone reached for it — school of fish swarms across the viewport!
        const swarmCount = width < 700 ? 8 : 11;
        for (let i = 0; i < swarmCount; i++) {
          const fish = document.createElement('img');
          fish.src = getTierSprite('schooler');
          fish.alt = '';
          fish.className = 'ds-swarm-fish';
          stageEl.appendChild(fish);
          const leftToRight = i % 2 === 0;
          const x0 = leftToRight ? -70 : width + 70;
          const x1 = leftToRight ? width + 70 : -70;
          const y0 = 0.42 * height + rand(-130, 130);
          const delay = 110 * i;
          const dur = rand(1300, 2000);
          fish.animate(
            [
              { transform: `translate(${x0}px,${y0}px) scaleX(${leftToRight ? -1 : 1})` },
              {
                transform: `translate(${(x0 + x1) / 2}px,${0.42 * height + rand(-30, 30)}px) scaleX(${
                  leftToRight ? -1 : 1
                }) rotate(${rand(-14, 14)}deg)`,
                offset: 0.5,
              },
              { transform: `translate(${x1}px,${y0 + rand(-60, 60)}px) scaleX(${leftToRight ? -1 : 1})` },
            ],
            { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' },
          );
          scheduleTimeout(() => fish.remove(), Math.min(delay + dur + 100, cfg.dur + 1400));
        }
      } else if (tier === 'rare') {
        triggerFlash('rgba(255,82,82,.4)', 1, 220);
        spawnInk(centerX(), ey(launchDepth), 10);
      } else if (tier === 'deepcut') {
        updateSpotlight(centerX(), ey(launchDepth));
        dimEl.classList.add('on');
      } else if (tier === 'krillion') {
        triggerFlash('rgba(255,209,102,.45)', 1, 180);
        chip.classList.add('gold');
        orbitMode = 'follow';
        orbitSpread = 0;
        orbitItems = [];
        const swarmTotal = width < 700 ? 14 : 20;
        for (let i = 0; i < swarmTotal; i++) {
          orbitItems.push({
            ang: Math.random() * Math.PI * 2,
            rad: 30 + 48 * Math.random(),
            w: (0.7 + 1.5 * Math.random()) * (Math.random() < 0.5 ? -1 : 1),
            ph: rand(0, 9),
            s: 15 + 13 * Math.random(),
          });
        }
      }

      const startDisplayDepth = displayDepth;

      addTween(
        cfg.dur,
        cfg.ease,
        (u) => {
          plungeDepth = lerp(launchDepth, destDepth, u);
          let rot = 0;
          if (tier === 'plankton') {
            chipOffsetX = 36 * Math.sin(7 * u) * (1 - 0.25 * u);
            rot = 0.55 * chipOffsetX;
          } else if (tier === 'tooclever') {
            chipOffsetX = 7 * Math.sin(42 * u) + rand(-2, 2);
            rot = rand(-3, 3);
          } else if (tier === 'krillion') {
            chipOffsetX = Math.sin(24 * u) * (1 - u) * 26;
            rot = 0.5 * chipOffsetX;
          } else {
            chipOffsetX = Math.sin(16 * u) * (1 - u) * 14;
            rot = 0.4 * chipOffsetX;
          }

          chip.style.transform = `translate3d(calc(-50% + ${chipOffsetX}px),${
            2 * plungeDepth
          }px,0) rotate(${rot}deg)`;
          targetCamDepth = plungeDepth + 30;
          if (tier !== 'krillion') {
            displayDepth = lerp(startDisplayDepth, destDepth, u);
          }

          const sx = centerX() + chipOffsetX;
          const sy = ey(plungeDepth);
          if (tier === 'plankton' && Math.random() < 0.25) {
            spawnSlowBubble(sx + rand(-30, 30), sy);
          } else if (tier === 'rare' && Math.random() < 0.09) {
            spawnInk(sx + rand(-20, 20), sy - 10, 3);
          } else if (tier === 'krillion' && Math.random() < 0.5) {
            spawnBubble(sx + rand(-30, 30), sy, 1.5 + 2 * Math.random());
          } else if (tier === 'deepcut') {
            updateSpotlight(sx, sy);
            if (Math.random() < 0.3) spawnBubble(sx + rand(-20, 20), sy, 1 + 2 * Math.random());
          } else if (Math.random() < 0.6) {
            spawnBubble(sx + rand(-34, 34), sy + rand(-8, 4), 1.5 + 2.5 * Math.random());
          }

          if (tierLines) {
            for (const tl of tierLines) {
              if (!tl.passed && plungeDepth > tl.d - 4) {
                tl.passed = true;
                tl.el.classList.add('passed');
                audio.event('tierline');
                if (tl.tier !== tier) {
                  spawnSparks(centerX(), ey(tl.d), TIER_HEX[tl.tier], 7, 0.5);
                }
              }
            }
          }
        },
        () => {
          plunging = false;
          activePlungeTier = null;
          chip.remove();
          phase = 'landed';

          // Fade out the matching tierline so it doesn't bisect the landed tier banner
          if (tierLines) {
            for (const tl of tierLines) {
              if (tl.tier === tier) {
                tl.el.style.transition = 'opacity 0.5s';
                tl.el.style.opacity = '0';
              }
            }
          }

          audio.event(
            tier === 'krillion'
              ? 'krillion'
              : tier === 'plankton' || tier === 'tooclever'
                ? 'land_small'
                : 'land_big',
          );

          // Render Landed Card
          const landed = document.createElement('div');
          landed.className = 'ds-landed';
          landed.style.top = `${2 * destDepth}px`;
          landed.style.setProperty('--tc', `var(--tier-${tier})`);
          landed.innerHTML = `<img class="icon" src="${getTierSprite(
            tier,
          )}" alt=""><div class="tname">${TIERS[
            tier
          ].name.toUpperCase()}</div><div class="tans"></div><div class="tpts"><b>+${
            payload.points
          } PTS</b> · sink ${(payload.points * METERS_PER_POINT).toLocaleString('en-US')}m</div><div class="tsub"></div>`;
          landed.querySelector('.tans')!.textContent = `“${payload.answerText}”`;
          landed.querySelector('.tsub')!.textContent = payload.sub;
          worldEl.appendChild(landed);

          playerDepth = destDepth;
          roundCount += 1;
          targetCamDepth = destDepth + 30;

          const landX = centerX();
          const landY = ey(destDepth);
          const hex = TIER_HEX[tier];

          switch (tier) {
            case 'plankton':
              spawnSparks(landX, landY, '#8fa3c4', 8, 0.4);
              displayDepth = destDepth;
              updateScoreHud(payload.newScore, false);
              break;
            case 'tooclever':
              triggerFlash('rgba(255,159,67,.6)', 2, 130);
              triggerShake();
              spawnSparks(landX, landY, hex, 18, 0.7);
              displayDepth = destDepth;
              updateScoreHud(payload.newScore, false);
              break;
            case 'schooler':
              spawnSparks(landX, landY, hex, 22, 0.8);
              displayDepth = destDepth;
              updateScoreHud(payload.newScore, false);
              break;
            case 'rare':
              spawnInk(landX, landY, 22);
              spawnSparks(landX, landY, hex, 26, 0.9);
              triggerShake();
              triggerFlash('rgba(255,82,82,.45)', 1, 240);
              displayDepth = destDepth;
              updateScoreHud(payload.newScore, false);
              break;
            case 'deepcut':
              updateSpotlight(landX, landY, 200);
              spawnSparks(landX, landY, hex, 18, 0.7);
              displayDepth = destDepth;
              updateScoreHud(payload.newScore, false);
              scheduleTimeout(() => dimEl.classList.remove('on'), 2300);
              break;
            case 'krillion': {
              orbitMode = 'hold';
              orbitCenter = { x: landX, d: destDepth };
              landed.classList.add('perched');
              triggerFlash('rgba(255,209,102,.35)', 1, 220);
              triggerMascotAnim('celebrate', 1250);
              mascotOrbit = { x: landX, d: destDepth };

              scheduleTimeout(() => {
                // Gild mascot gold + 16 gold sparks + 12 festive confetti sparks (1:1 Krillion)
                isGoldMascot = true;
                applyMascotVisuals();
                mascotEl.classList.remove('gilding');
                void mascotEl.offsetWidth;
                mascotEl.classList.add('gilding');
                scheduleTimeout(() => mascotEl.classList.remove('gilding'), 1200);
                spawnSparks(mx, my, '#ffd166', 16, 0.7);
                const confettiColors = ['#ffd166', '#ffe9a8', '#ff5d8f', '#4de3ff'];
                for (let c = 0; c < 12 && sparks.length < 255; c++) {
                  sparks.push({
                    x: mx + rand(-18, 18),
                    d: invY(my + rand(-18, 18)),
                    vx: rand(-24, 24),
                    vd: rand(-8, 20) / 2,
                    r: 1.6 + 2.6 * Math.random(),
                    life: 0.5 + 0.7 * Math.random(),
                    t: 0,
                    color: confettiColors[(Math.random() * 4) | 0],
                    grav: true,
                  });
                }

                addTween(
                  1500,
                  easeOutCubic,
                  (v) => {
                    orbitSpread = v;
                  },
                  () => {
                    orbitItems = null;
                    orbitMode = null;
                    orbitSpread = 0;
                  },
                );
                updateScoreHud(payload.newScore, true);

                // 8-step depth odometer cranking
                scheduleTimeout(() => {
                  const d0 = displayDepth;
                  let step = 0;
                  const iv = window.setInterval(() => {
                    step += 1;
                    displayDepth = Math.round(
                      d0 + (destDepth - d0) * (1 - Math.pow(1 - step / 8, 2)),
                    );
                    depthNumEl.classList.remove('crank');
                    void depthNumEl.offsetWidth;
                    depthNumEl.classList.add('crank');
                    if (step >= 8) {
                      clearInterval(iv);
                      displayDepth = destDepth;
                    }
                  }, 110);
                  timers.push(iv);
                }, 350);

                scheduleTimeout(() => {
                  mascotOrbit = null;
                  if (phase === 'landed') {
                    perchedIconEl = landed.querySelector('.icon');
                  }
                }, 900);
              }, 1000);
              break;
            }
          }

          removeTierLines(false);
          worldEl.classList.remove('ds-reveal');
          onDone?.();
        },
      );
    },

    finale() {
      worldEl.querySelectorAll('.ds-landed,.ds-card,.ds-tierline,.ds-chip').forEach((el) => el.remove());
      removeTierLines(true);
      cardEl = null;
      worldEl.classList.remove('ds-reveal');
      dimEl.classList.remove('on');
      orbitItems = null;
      orbitMode = null;
      orbitSpread = 0;
      orbitCenter = null;
      mascotOrbit = null;
      perchedIconEl = null;
      mascotEl.classList.remove('perched');
      phase = 'finale';
      activeTweens.length = 0;

      const fromD = targetCamDepth;
      const dur = Math.min(9000, Math.max(2500, 3 * fromD));
      addTween(dur, easeOutCubic, (v) => {
        targetCamDepth = lerp(fromD, -45, v);
      });
      audio.event('surface');
    },

    setUrgency(u) {
      stageEl.style.setProperty('--ds-urgency', u.toFixed(3));
      edgeEl.classList.toggle('danger', u > 0.8);
      if (u > 0.8 && u < 1) {
        const sec = Math.ceil((1 - u) * 15);
        if (sec !== lastTickSec) {
          lastTickSec = sec;
          audio.event('tick');
        }
      } else {
        lastTickSec = -1;
      }
    },

    typeFx(x, y) {
      const rect = container.getBoundingClientRect();
      const lx = x - rect.left;
      const ly = y - rect.top;
      spawnBubble(lx + rand(-3, 3), ly + rand(4, 12), 1 + 2 * Math.random());
      if (Math.random() < 0.3) {
        spawnBubble(lx + rand(-8, 8), ly + rand(2, 10), 1 + 1.6 * Math.random());
      }
    },

    submitFx(rect) {
      triggerCrtZap();
      audio.event('submit');
      const cRect = container.getBoundingClientRect();
      for (let i = 0; i < 12; i++) {
        spawnBubble(
          rect.left - cRect.left + rand(0, rect.width),
          rect.top - cRect.top + rand(0, rect.height),
          2 + 3 * Math.random(),
        );
      }
      edgeEl.classList.remove('danger');
      stageEl.style.setProperty('--ds-urgency', '0');
    },

    rejectFx() {
      triggerCrtZap();
      audio.event('reject');
      spawnSlowBubble(centerX() + rand(-40, 40), height - 120);
      spawnSlowBubble(centerX() + rand(-40, 40), height - 130);
    },

    setMascot(id, gold) {
      mascotId = id;
      if (typeof gold === 'boolean') isGoldMascot = gold;
      applyMascotVisuals();
    },

    setPreferences(opts) {
      if (typeof opts.lowPower === 'boolean') lowPower = opts.lowPower;
      if (typeof opts.reducedMotion === 'boolean') reducedMotion = opts.reducedMotion;
      if (typeof opts.muted === 'boolean') audio.setMuted(opts.muted);
    },

    setModeHud(mode, roundIndex, streak = 0) {
      updateHudDots(mode, roundIndex, streak);
    },

    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => {
        clearTimeout(id);
        clearInterval(id);
      });
      timers = [];
      activeTweens.length = 0;
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      container.removeEventListener('pointermove', onPointerMove);
      mascotEl.removeEventListener('click', pokeMascot);
      mascotEl.removeEventListener('keydown', onMascotKey);
      muteBtn.removeEventListener('click', onMuteClick);
      unsubMute();
      releaseAudio();
      container.innerHTML = '';
    },
  };
}

export { MASCOT_CHARACTERS };
