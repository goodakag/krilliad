import { getDescentAudio } from './audio';
import {
  drawDaillirkLaunchField,
  drawDaillirkSkyWorld,
  drawParallaxRidges,
  drawPixelSkyAndBoat,
  getCachedImage,
  getMascotSprite,
  getPlayerBalloonSprite,
  getTierSprite,
} from './sprites';
import {
  MASCOT_CHARACTERS,
  METERS_PER_POINT,
  ROUNDS_PER_DIVE,
  TIERS,
  TIERS_ASCENDING,
  TIERS_DAILLIRK_ASCENDING,
  getMascotCharacter,
} from './tiers';
import type { GameMode, GamePolarity, MascotId, PlungePayload, TierId } from './types';

const TIER_HEX: Record<TierId, string> = {
  plankton: '#8fa3c4',
  tooclever: '#ff9f43',
  schooler: '#4de3ff',
  rare: '#ff5252',
  deepcut: '#9d7bff',
  krillion: '#ffd166',
};

const DAILLIRK_FX_MAP: Record<TierId, TierId> = {
  plankton: 'krillion',
  tooclever: 'deepcut',
  schooler: 'rare',
  rare: 'schooler',
  deepcut: 'tooclever',
  krillion: 'plankton',
};

type RgbStop = readonly [number, number, number, number];

const DEPTH_STOPS_RGB: readonly RgbStop[] = [
  [0, 29, 85, 128],     // #1d5580
  [150, 18, 58, 94],    // #123a5e
  [350, 11, 21, 38],    // #0b1526
  [800, 8, 16, 32],     // #081020
  [1400, 5, 10, 20],    // #050a14
  [2600, 3, 7, 15],     // #03070f
  [5200, 2, 5, 11],     // #02050b
];

const DAILLIRK_SKY_STOPS_RGB: readonly RgbStop[] = [
  [0, 123, 198, 230],   // #7bc6e6 meadow morning
  [700, 108, 184, 236], // bright fair-weather blue
  [1600, 84, 152, 226], // above the cloud deck
  [2700, 62, 112, 204], // cobalt
  [3500, 104, 106, 192], // periwinkle
  [4100, 186, 116, 152], // rose-gold dusk band
  [4800, 92, 58, 138],  // violet
  [5800, 34, 24, 82],   // stratosphere indigo
  [6800, 10, 8, 30],    // karman midnight
  [8000, 3, 3, 13],     // orbit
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

const BASE_SKY_AMBIENT: Array<[number, string, AmbSide, boolean?]> = [
  [60, 'the meadow falls away below', 'L'],
  [220, 'kites tug at their strings', 'R'],
  [520, 'swallows ride the updrafts', 'L'],
  [900, 'drifting past fair-weather cumulus', 'R'],
  [1300, 'THE CLOUD DECK', 'L', true],
  [1900, 'sunlight on a sea of clouds', 'R'],
  [2500, 'a jetliner hums past', 'L'],
  [3200, 'cirrus feathers streak by', 'R'],
  [4100, 'THE DUSK BAND', 'L', true],
  [4700, 'weather balloons drift up here', 'R'],
  [5200, 'THE STRATOSPHERE', 'L', true],
  [6000, 'aurora curtains shimmer', 'R'],
  [6400, 'THE KARMAN LINE', 'L', true],
  [7000, 'low orbit, peak basic perfection!', 'L', true],
];

const DAILLIRK_MARATHON_MILESTONES: Array<[number, string, boolean]> = [
  [8500, 'beyond weather satellites', false],
  [11000, 'THERMOSPHERE DRIFT — 11,000m', true],
  [14000, 'geostationary arc ahead', false],
  [17500, 'SOLAR WIND RIBBONS', true],
  [22000, 'deep exosphere shimmer', false],
  [26000, 'THE LUNAR CORRIDOR', true],
];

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

function stopColor(depth: number, stops: readonly RgbStop[]): string {
  const first = stops[0];
  if (depth <= first[0]) return `rgb(${first[1]},${first[2]},${first[3]})`;
  for (let i = 0; i < stops.length - 1; i++) {
    const s0 = stops[i];
    const s1 = stops[i + 1];
    if (depth <= s1[0]) {
      const t = (depth - s0[0]) / (s1[0] - s0[0]);
      return `rgb(${Math.round(s0[1] + (s1[1] - s0[1]) * t)},${Math.round(
        s0[2] + (s1[2] - s0[2]) * t,
      )},${Math.round(s0[3] + (s1[3] - s0[3]) * t)})`;
    }
  }
  const last = stops[stops.length - 1];
  return `rgb(${last[1]},${last[2]},${last[3]})`;
}

let cachedCyanGlowStamp: HTMLCanvasElement | null = null;
let cachedRoseGlowStamp: HTMLCanvasElement | null = null;
let cachedInkStamp: HTMLCanvasElement | null = null;

function getGlowStamp(isDaillirk: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (isDaillirk && cachedRoseGlowStamp) return cachedRoseGlowStamp;
  if (!isDaillirk && cachedCyanGlowStamp) return cachedCyanGlowStamp;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(80, 80, 6, 80, 80, 80);
    g.addColorStop(0, isDaillirk ? 'rgba(255,209,102,.18)' : 'rgba(77,227,255,.14)');
    g.addColorStop(1, isDaillirk ? 'rgba(255,93,143,0)' : 'rgba(77,227,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 160, 160);
  }
  if (isDaillirk) cachedRoseGlowStamp = c;
  else cachedCyanGlowStamp = c;
  return c;
}

function getInkStamp(): HTMLCanvasElement | null {
  if (cachedInkStamp || typeof document === 'undefined') return cachedInkStamp;
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(60,4,14,.95)');
    g.addColorStop(1, 'rgba(20,0,6,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
  }
  cachedInkStamp = c;
  return c;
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
  polarity?: GamePolarity;
  mascotId?: MascotId;
  lowPower?: boolean;
  reducedMotion?: boolean;
  muted?: boolean;
  onMuteToggle?: (muted: boolean) => void;
}

export interface DescentEngineHandle {
  intro: (opts?: {
    tagline?: string;
    subline?: string;
    mode?: GameMode;
    polarity?: GamePolarity;
  }) => void;
  descendToRound: (
    roundIndex: number,
    promptText: string,
    totalRounds?: number,
    durationMs?: number,
    mode?: GameMode,
    category?: string,
    polarity?: GamePolarity,
  ) => void;
  plunge: (payload: PlungePayload, onDone?: () => void) => void;
  finale: () => void;
  setUrgency: (urgency: number) => void;
  typeFx: (x: number, y: number) => void;
  submitFx: (rect: DOMRect) => void;
  rejectFx: () => void;
  setMascot: (id: MascotId, gold?: boolean) => void;
  setPolarity: (polarity: GamePolarity) => void;
  setPreferences: (opts: { lowPower?: boolean; reducedMotion?: boolean; muted?: boolean }) => void;
  setModeHud: (mode: GameMode, roundIndex: number, streak?: number, polarity?: GamePolarity) => void;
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

  let polarity: GamePolarity = initOpts.polarity ?? 'krilliad';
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
    <div class="ds-stage" data-polarity="${polarity}">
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
        <div class="ds-pod ds-px"><div class="label">${polarity === 'daillirk' ? 'ALTITUDE' : 'DEPTH'}</div><div class="ds-depth-num">0m</div></div>
        <div class="ds-hud-mid"><div class="ds-dots"></div><div class="ds-prompt-count">SURFACE</div></div>
        <div class="ds-pod ds-px ds-score-pod"><div class="label">SCORE</div><div class="ds-score-num">0</div></div>
      </div>
      <div class="ds-mascot" title="poke your buddy" role="button" tabindex="0" aria-label="Poke mascot buddy">
        <span class="ds-balloon" aria-hidden="true"><img alt=""></span>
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
  const depthLabelEl = container.querySelector('.ds-pod .label') as HTMLDivElement;
  const depthNumEl = container.querySelector('.ds-depth-num') as HTMLDivElement;
  const dotsEl = container.querySelector('.ds-dots') as HTMLDivElement;
  const promptCountEl = container.querySelector('.ds-prompt-count') as HTMLDivElement;
  const scoreNumEl = container.querySelector('.ds-score-num') as HTMLDivElement;
  const mascotEl = container.querySelector('.ds-mascot') as HTMLDivElement;
  const mascotImg = mascotEl.querySelector('.ds-mascot-sprite img') as HTMLImageElement;
  const balloonImg = mascotEl.querySelector('.ds-balloon img') as HTMLImageElement;
  balloonImg.src = getPlayerBalloonSprite();
  const blubEl = mascotEl.querySelector('.ds-blub') as HTMLSpanElement;
  const crtEl = container.querySelector('.ds-crt') as HTMLDivElement;
  const muteBtn = container.querySelector('.ds-mute') as HTMLButtonElement;

  const seaCtx = seaCanvas.getContext('2d')!;
  const foreCtx = foreCanvas.getContext('2d')!;

  const dir = () => (polarity === 'daillirk' ? -1 : 1);
  const worldY = (d: number) => dir() * 2 * d;

  const rebuildTitle = () => {
    const word = polarity === 'daillirk' ? 'DAILLIRK' : 'KRILLIAD';
    titleEl.innerHTML = '';
    for (let i = 0; i < word.length; i++) {
      const sp = document.createElement('span');
      sp.textContent = word[i];
      sp.style.animationDelay = `${(i * 0.18).toFixed(2)}s`;
      titleEl.appendChild(sp);
    }
  };
  rebuildTitle();
  taglineEl.textContent =
    initOpts.tagline ?? (polarity === 'daillirk' ? 'THE ENDLESS ASCENT' : 'THE ENDLESS DIVE');
  sublineEl.textContent =
    initOpts.subline ??
    (polarity === 'daillirk'
      ? '7 prompts · 25 seconds each · basic answers float higher'
      : '7 prompts · 25 seconds each · rarer answers sink deeper');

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

  let cachedMascotHalfW = 32;
  let cachedContainerRect: DOMRect | null = null;
  let waveHeights = new Float32Array(256);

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
    cachedMascotHalfW = (mascotEl.offsetWidth || 64) / 2;
  };
  applyMascotVisuals();

  // Cached sprites
  const krillImg = getCachedImage(getMascotSprite('krill', false));
  const krillGoldImg = getCachedImage(getMascotSprite('krill', true));
  const schoolerFishImg = getCachedImage(getTierSprite('schooler'));

  // Ambient depth / sky labels + dynamic marathon extension
  let maxSpawnedAmbientDepth = 7000;
  const addAmbientMarker = (depth: number, label: string, side: AmbSide, major = false) => {
    const div = document.createElement('div');
    div.className = `ds-amb ${side}${major ? ' major' : ''}`;
    div.innerHTML =
      side === 'L'
        ? `<span class="dash">──</span> ${label}`
        : `${label} <span class="dash">──</span>`;
    div.style.top = `${worldY(depth) - 9}px`;
    worldEl.appendChild(div);
  };

  const rebuildAmbientMarkers = () => {
    worldEl.querySelectorAll('.ds-amb').forEach((el) => el.remove());
    maxSpawnedAmbientDepth = 7000;
    const baseList = polarity === 'daillirk' ? BASE_SKY_AMBIENT : BASE_AMBIENT;
    for (const [d, text, side, major] of baseList) {
      addAmbientMarker(d, text, side, major);
    }
  };
  rebuildAmbientMarkers();

  const ensureWorldDepth = (targetDepth: number) => {
    const requiredHeight = Math.max(14800, Math.round((targetDepth + 2000) * 2));
    if (polarity === 'krilliad' && parseFloat(worldEl.style.height || '14800') < requiredHeight) {
      worldEl.style.height = `${requiredHeight}px`;
    }
    const milestones =
      polarity === 'daillirk' ? DAILLIRK_MARATHON_MILESTONES : MARATHON_MILESTONES;
    while (maxSpawnedAmbientDepth < targetDepth + 1500) {
      const nextBase = maxSpawnedAmbientDepth;
      let spawnedAny = false;
      for (const [md, mLabel, mMajor] of milestones) {
        if (md > nextBase && md <= targetDepth + 2500) {
          addAmbientMarker(md, mLabel, md % 2 === 0 ? 'R' : 'L', mMajor);
          maxSpawnedAmbientDepth = Math.max(maxSpawnedAmbientDepth, md);
          spawnedAny = true;
        }
      }
      if (!spawnedAny) {
        const nextD = Math.max(26000, Math.floor(maxSpawnedAmbientDepth / 2500) * 2500 + 2500);
        const isMajor = nextD % 5000 === 0;
        const label =
          polarity === 'daillirk'
            ? isMajor
              ? `EXOSPHERE LAYER ${(nextD / 1000).toFixed(0)}KM`
              : `deep orbital drift — +${nextD.toLocaleString('en-US')}m`
            : isMajor
              ? `ABYSSAL SECTOR ${(nextD / 1000).toFixed(0)}KM`
              : `uncharted rift — ${nextD.toLocaleString('en-US')}m`;
        addAmbientMarker(nextD, label, nextD % 5000 === 0 ? 'R' : 'L', isMajor);
        maxSpawnedAmbientDepth = nextD;
      }
    }
  };

  // Camera & state variables
  const restCamDepth = () => (polarity === 'daillirk' ? 45 : -45);
  let phase: 'intro' | 'descend' | 'round' | 'plunge' | 'landed' | 'finale' = 'intro';
  let targetCamDepth = restCamDepth();
  let camDepth = restCamDepth();
  let bobCamDepth = restCamDepth();
  let prevBobCamDepth = restCamDepth();
  let playerDepth = 0;
  let displayDepth = 0;
  let lastDisplayDepthInt = -1;
  let lastDepthLabel = '';
  let lastVignetteKey = -1;
  let roundCount = 0;
  /** Daillirk: consecutive peak landings. The full jackpot is saved for a perfect 7-for-7 climb. */
  let peakStreak = 0;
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

  // Marine snow particles (4 quantized alpha buckets for batched fills)
  const seaSnow: SnowFlake[] = [];
  const foreSnow: SnowFlake[] = [];
  const SNOW_BUCKETS_SEA: SnowFlake[][] = [[], [], [], []];
  const SNOW_BUCKETS_FORE: SnowFlake[][] = [[], [], [], []];
  const SNOW_FILLS_SEA = [
    'rgba(200,220,255,0.16)',
    'rgba(200,220,255,0.24)',
    'rgba(200,220,255,0.34)',
    'rgba(200,220,255,0.44)',
  ];
  const SNOW_FILLS_FORE = [
    'rgba(220,235,255,0.2)',
    'rgba(220,235,255,0.3)',
    'rgba(220,235,255,0.42)',
    'rgba(220,235,255,0.54)',
  ];

  const initSnow = () => {
    seaSnow.length = 0;
    foreSnow.length = 0;
    for (let b = 0; b < 4; b++) {
      SNOW_BUCKETS_SEA[b].length = 0;
      SNOW_BUCKETS_FORE[b].length = 0;
    }
    const seaCount = lowPower ? 36 : 78;
    const foreCount = lowPower ? 18 : 40;
    for (let i = 0; i < seaCount; i++) {
      const a = rand(0.14, 0.45);
      const fl: SnowFlake = {
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1, 2.4),
        par: rand(0.25, 0.55),
        a,
        ph: rand(0, 9),
      };
      seaSnow.push(fl);
      SNOW_BUCKETS_SEA[Math.min(3, Math.floor((a - 0.14) / 0.08))].push(fl);
    }
    for (let i = 0; i < foreCount; i++) {
      const a = rand(0.18, 0.55);
      const fl: SnowFlake = {
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1.4, 3),
        par: rand(0.75, 1.2),
        a,
        ph: rand(0, 9),
      };
      foreSnow.push(fl);
      SNOW_BUCKETS_FORE[Math.min(3, Math.floor((a - 0.18) / 0.095))].push(fl);
    }
  };

  // Roaming silhouette fish / high-altitude birds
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
  const ey = (depth: number) => height / 2 + dir() * (depth - bobCamDepth) * 2;
  const invY = (screenY: number) => bobCamDepth + dir() * ((screenY - height / 2) / 2);
  const visibleDepth = (depth: number, margin: number) => {
    const sy = ey(depth);
    return sy > -margin && sy < height + margin;
  };
  const cardTopY = () => (height / 2 - cardOffsetBottom) / 2;
  /** Daillirk hangs the prompt card in the sky ABOVE the player, where the answer will rise. */
  const placeSkyCard = () => {
    if (cardEl) cardEl.style.top = `${worldY(playerDepth + 2 * cardTopY())}px`;
  };

  /** The top-tier payoff: slam banner, sun rays, confetti rain, double flash, haptics. */
  const celebrateJackpot = (sky: boolean, answer: string, points: number) => {
    const banner = document.createElement('div');
    banner.className = 'ds-jackpot';
    banner.innerHTML = `<div class="jp-rays"></div><div class="jp-card ds-px"><div class="jp-kicker">★ ★ ★</div><div class="jp-title"></div><div class="jp-ans"></div><div class="jp-pts"></div></div>`;
    banner.querySelector('.jp-title')!.textContent = sky ? 'PERFECT CLIMB' : 'ONE IN A KRILLIAD';
    banner.querySelector('.jp-ans')!.textContent = `“${answer}”`;
    banner.querySelector('.jp-pts')!.textContent = `+${points} PTS`;
    stageEl.appendChild(banner);
    scheduleTimeout(() => banner.classList.add('out'), 2600);
    scheduleTimeout(() => banner.remove(), 3200);

    const count = reducedMotion ? 0 : lowPower ? 28 : width < 700 ? 46 : 72;
    const colors = ['#ffd166', '#ffe9a8', '#ff5d8f', '#4de3ff', '#9bf27a', '#ffffff'];
    const layer = document.createElement('div');
    layer.className = 'ds-confetti-layer';
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('i');
      bit.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--d', `${(1.6 + Math.random() * 1.6).toFixed(2)}s`);
      bit.style.setProperty('--delay', `${(Math.random() * 0.6).toFixed(2)}s`);
      bit.style.setProperty('--x', `${(Math.random() * 160 - 80).toFixed(0)}px`);
      bit.style.setProperty('--r', `${(Math.random() * 900 - 450).toFixed(0)}deg`);
      layer.appendChild(bit);
    }
    stageEl.appendChild(layer);
    scheduleTimeout(() => layer.remove(), 4200);

    triggerFlash('rgba(255,255,255,.75)', 1, 90);
    scheduleTimeout(() => triggerFlash('rgba(255,209,102,.55)', 2, 160), 120);
    if (!reducedMotion) {
      triggerShake();
      scheduleTimeout(() => triggerShake(), 260);
    }
    try {
      navigator.vibrate?.([30, 40, 60, 40, 140]);
    } catch {
      /* haptics are optional */
    }
  };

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

  // Bioluminescent mouse sparkle in deep/high zones
  let lastPointerSpark = 0;
  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (reducedMotion || lowPower || bobCamDepth <= 550 || now - lastPointerSpark <= 50) return;
    if (sparks.length >= 250) return;
    lastPointerSpark = now;
    const rect = cachedContainerRect ?? container.getBoundingClientRect();
    sparks.push({
      x: e.clientX - rect.left + rand(-6, 6),
      d: invY(e.clientY - rect.top) + rand(-4, 4),
      vx: rand(-14, 14),
      vd: rand(-10, 10) / 2,
      r: 1.6,
      life: 0.9,
      t: 0,
      color: polarity === 'daillirk' ? '#ff9ebb' : '#4de3ff',
    });
  };
  container.addEventListener('pointermove', onPointerMove);

  const computeCardOffset = () => {
    if (!cardEl) return;
    const dockEl = container.parentElement?.querySelector('.ds-dock') as HTMLElement | null;
    const dockTop = dockEl && dockEl.offsetTop > 0 ? dockEl.offsetTop : Math.max(240, height - 92);
    const cardH = cardEl.offsetHeight || 136;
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

    const neededWavePts = Math.ceil(width / 8) + 2;
    if (waveHeights.length < neededWavePts) {
      waveHeights = new Float32Array(neededWavePts);
    }
    cachedContainerRect = container.getBoundingClientRect();
    cachedMascotHalfW = (mascotEl.offsetWidth || 64) / 2;

    surfaceEl.style.top = `${Math.round(-height * 0.42)}px`;
    layoutDirty = true;
    initSnow();
  };

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  window.addEventListener('resize', resize);

  const updateHudDots = (mode: GameMode, roundIdx: number, streak = 0, pol: GamePolarity = polarity) => {
    activeMode = mode;
    if (mode === 'marathon') {
      const activeIdx = roundIdx % ROUNDS_PER_DIVE;
      if (dotsEl.children.length !== ROUNDS_PER_DIVE) renderDots(ROUNDS_PER_DIVE);
      Array.from(dotsEl.children).forEach((el, idx) => {
        el.className = idx < activeIdx ? 'done' : idx === activeIdx ? 'cur' : '';
      });
      const prefix = pol === 'daillirk' ? 'SKY ROUND' : 'ABYSS ROUND';
      promptCountEl.textContent =
        streak > 0 ? `${prefix} ${roundIdx + 1} · STREAK ${streak}` : `${prefix} ${roundIdx + 1}`;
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

  const rulerLabelCache = new Map<string, string>();
  const getRulerLabel = (td: number, isDaillirk: boolean): string => {
    if (td === 0) return '0m';
    const key = `${isDaillirk ? '+' : '-'}${td}`;
    let lbl = rulerLabelCache.get(key);
    if (!lbl) {
      lbl = `${isDaillirk ? '+' : '-'}${td.toLocaleString('en-US')}m`;
      if (rulerLabelCache.size < 400) rulerLabelCache.set(key, lbl);
    }
    return lbl;
  };

  // Main 60fps animation loop (pauses automatically when document is hidden)
  let rafId = 0;
  let lastFrameTime = performance.now();

  const renderFrame = (now: number) => {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) {
      rafId = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const tSec = now / 1000;
    const curDir = dir();
    const isDaillirk = curDir === -1;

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

    // Update prompt card vertical offset only when layout changed (avoids per-frame reflow)
    if (cardEl && (phase === 'round' || phase === 'descend') && layoutDirty) {
      computeCardOffset();
      if (curDir === -1) placeSkyCard();
      if (phase === 'round') {
        // Same formula for both worlds: the player line sits at the top of the screen in
        // Krilliad (sinking below) and at the bottom in Daillirk (rising above).
        targetCamDepth = playerDepth + cardTopY();
      }
    }

    // Camera exponential tracking + gentle breathing bob
    camDepth += (targetCamDepth - camDepth) * (1 - Math.exp(-6.5 * dt));
    prevBobCamDepth = bobCamDepth;
    bobCamDepth = camDepth + (reducedMotion ? 0 : 2.2 * Math.sin(0.45 * tSec));

    worldEl.style.transform = `translate3d(0,${(height / 2 - curDir * 2 * bobCamDepth).toFixed(2)}px,0)`;

    const depthInt = Math.round(displayDepth);
    if (depthInt !== lastDisplayDepthInt) {
      lastDisplayDepthInt = depthInt;
      const depthLabel = isDaillirk
        ? depthInt === 0
          ? '0m'
          : `+${depthInt.toLocaleString('en-US')}m`
        : `${depthInt.toLocaleString('en-US')}m`;
      if (depthLabel !== lastDepthLabel) {
        lastDepthLabel = depthLabel;
        depthNumEl.textContent = depthLabel;
      }
    }

    const vig = Math.min(0.72, 0.25 + Math.max(0, bobCamDepth) / 2400);
    const vigKey = Math.round(vig * 200);
    if (vigKey !== lastVignetteKey) {
      lastVignetteKey = vigKey;
      vignetteEl.style.opacity = vig.toFixed(3);
    }

    // 1) Draw sea / sky canvas
    const topDepth = bobCamDepth - curDir * (height / 4);
    const botDepth = bobCamDepth + curDir * (height / 4);
    const activeStops = isDaillirk ? DAILLIRK_SKY_STOPS_RGB : DEPTH_STOPS_RGB;
    const bgGrad = seaCtx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, stopColor(Math.max(0, topDepth), activeStops));
    bgGrad.addColorStop(0.5, stopColor(Math.max(0, bobCamDepth), activeStops));
    bgGrad.addColorStop(1, stopColor(Math.max(0, botDepth), activeStops));
    seaCtx.fillStyle = bgGrad;
    seaCtx.fillRect(0, 0, width, height);

    if (isDaillirk) {
      drawDaillirkSkyWorld(seaCtx, width, height, bobCamDepth, ey, tSec, reducedMotion);
    } else {
      drawParallaxRidges(seaCtx, width, height, bobCamDepth, ey, tSec, reducedMotion);
    }

    const surfaceScreenY = ey(0);
    if (isDaillirk) {
      drawDaillirkLaunchField(seaCtx, width, height, surfaceScreenY, tSec, reducedMotion);
    }
    const showSurface = !isDaillirk && surfaceScreenY > -40;
    if (showSurface) {
      drawPixelSkyAndBoat(seaCtx, width, surfaceScreenY, tSec, 0);

      // Compute wave heights once per column step and share for both water fill & foam crest stroke
      let wi = 0;
      for (let x = 0; x <= width; x += 8) {
        waveHeights[wi++] =
          surfaceScreenY + 3 * Math.sin(0.02 * x + 1.6 * tSec) + 2.4 * Math.sin(0.011 * x - tSec);
      }

      seaCtx.beginPath();
      seaCtx.moveTo(0, surfaceScreenY);
      wi = 0;
      for (let x = 0; x <= width; x += 8) {
        seaCtx.lineTo(x, waveHeights[wi++]);
      }
      const waterBottomY = isDaillirk ? Math.max(height, surfaceScreenY + 40) : surfaceScreenY + 36;
      seaCtx.lineTo(width, waterBottomY);
      seaCtx.lineTo(0, waterBottomY);
      seaCtx.closePath();
      seaCtx.fillStyle = stopColor(0, DEPTH_STOPS_RGB);
      seaCtx.fill();

      seaCtx.beginPath();
      wi = 0;
      for (let x = 0; x <= width; x += 8) {
        const wy = waveHeights[wi++];
        if (x === 0) seaCtx.moveTo(x, wy);
        else seaCtx.lineTo(x, wy);
      }
      seaCtx.strokeStyle = 'rgba(232,241,255,.6)';
      seaCtx.lineWidth = 2;
      seaCtx.stroke();
    }

    // Background marine snow / sky motes (batched by 4 alpha buckets)
    const scrollPx = curDir * (bobCamDepth - prevBobCamDepth) * 2;
    const sinSlow = Math.sin(0.6 * tSec);
    for (let b = 0; b < 4; b++) {
      const bucket = SNOW_BUCKETS_SEA[b];
      if (bucket.length === 0) continue;
      seaCtx.fillStyle = SNOW_FILLS_SEA[b];
      for (let i = 0; i < bucket.length; i++) {
        const s = bucket[i];
        s.y -= scrollPx * s.par - 7.2 * dt;
        s.x += (9 * Math.sin(0.6 * tSec + s.ph) + sinSlow * 0.5) * dt;
        if (s.y > height + 10) s.y -= height + 20;
        else if (s.y < -10) s.y += height + 20;
        if (s.x > width + 10) s.x = -10;
        else if (s.x < -10) s.x = width + 10;
        seaCtx.fillRect(s.x, s.y, s.r, s.r);
      }
    }

    // Depth- or altitude-specific wildlife silhouettes
    const silColor = 'rgba(4,9,18,0.85)';
    if (!isDaillirk) {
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
          seaCtx.fillStyle = `rgba(77,227,255,${alpha.toFixed(2)})`;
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
          seaCtx.fillStyle = `rgba(232,241,255,${(0.25 + 0.25 * Math.sin(5 * tSec + i)).toFixed(2)})`;
          seaCtx.fillRect(lx - 1, ly - 1, 2, 2);
        }
      }
      if (visibleDepth(3800, 160)) {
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
          seaCtx.fillStyle = `rgba(255,93,143,${(0.15 + 0.2 * Math.sin(4 * tSec + 3 * i)).toFixed(2)})`;
          seaCtx.fillRect(px, py, 2, 2);
        }
      }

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
    } else if (visibleDepth(210, 120)) {
      // Gliding crisp seagull silhouettes in lower sky
      seaCtx.strokeStyle = 'rgba(232,241,255,0.78)';
      seaCtx.lineWidth = 2;
      seaCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const bx = ((28 * tSec + 95 * i) % (width + 180)) - 90;
        const by = ey(210) + Math.sin(2.4 * tSec + i * 1.4) * 14 + (i % 3) * 16;
        const flap = Math.sin(6.5 * tSec + i * 1.7) * 4;
        seaCtx.moveTo(bx - 8, by - flap);
        seaCtx.lineTo(bx, by);
        seaCtx.lineTo(bx + 8, by - flap);
      }
      seaCtx.stroke();
    }

    // 2) Draw foreground canvas
    foreCtx.clearRect(0, 0, width, height);

    for (let b = 0; b < 4; b++) {
      const bucket = SNOW_BUCKETS_FORE[b];
      if (bucket.length === 0) continue;
      foreCtx.fillStyle = SNOW_FILLS_FORE[b];
      for (let i = 0; i < bucket.length; i++) {
        const s = bucket[i];
        s.y -= scrollPx * s.par - 12 * dt;
        s.x += 13.2 * Math.sin(0.5 * tSec + s.ph) * dt;
        if (s.y > height + 12) s.y -= height + 24;
        else if (s.y < -12) s.y += height + 24;
        if (s.x > width + 12) s.x = -12;
        else if (s.x < -12) s.x = width + 12;
        foreCtx.fillRect(s.x, s.y, s.r, s.r);
      }
    }

    // Active plunge glow (pre-baked stamp) + orbiting schooler fish
    if (plunging) {
      const px = centerX() + chipOffsetX;
      const py = ey(plungeDepth);
      const glowStamp = getGlowStamp(isDaillirk);
      if (glowStamp) {
        foreCtx.drawImage(glowStamp, Math.round(px - 80), Math.round(py - 112));
      }

      const activeFxTier = isDaillirk && activePlungeTier ? DAILLIRK_FX_MAP[activePlungeTier] : activePlungeTier;
      if (activeFxTier === 'schooler' && schoolerFishImg.complete) {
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
          const fishDir = offsets[i][0] > 0 ? 1 : -1;
          foreCtx.save();
          foreCtx.translate(ox, oy);
          foreCtx.scale(fishDir, 1);
          foreCtx.drawImage(schoolerFishImg, -18, -18, 36, 36);
          foreCtx.restore();
        }
      }
    }

    // Orbiting Krill swarm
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
      foreCtx.globalAlpha = Math.max(0, 0.92 - 1.15 * orbitSpread);
      for (const it of orbitItems) {
        const rad = it.rad * scaleMul * (1 + 7 * orbitSpread);
        const ix = ox + Math.cos(it.ang + tSec * it.w) * rad * 1.12;
        const iy = oy + Math.sin(it.ang + tSec * it.w) * rad * 0.62 + 4 * Math.sin(2.2 * tSec + it.ph);
        const facing = -Math.sin(it.ang + tSec * it.w) * it.w > 0 ? 1 : -1;
        foreCtx.save();
        foreCtx.translate(ix, iy);
        foreCtx.scale(facing, 1);
        foreCtx.drawImage(isGoldMascot ? krillGoldImg : krillImg, -it.s / 2, -it.s / 2, it.s, it.s);
        foreCtx.restore();
      }
      foreCtx.globalAlpha = 1;
    }

    // Rising bubbles (O(1) swap-and-pop)
    foreCtx.lineWidth = 1.2;
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.d -= curDir * b.vd * dt;
      b.life -= dt;
      const by = ey(b.d);
      if (b.life <= 0 || by < -30 || by > height + 60) {
        bubbles[i] = bubbles[bubbles.length - 1];
        bubbles.pop();
        continue;
      }
      const bx = b.x + 3 * Math.sin(3 * tSec + b.wob);
      const alpha = Math.min(0.7, 0.5 * b.life);
      if (isDaillirk) {
        // Sky: tiny pixel wind puffs instead of underwater bubbles
        const r = Math.max(2, Math.round(b.r));
        foreCtx.fillStyle = `rgba(255,255,255,${(alpha * 0.9).toFixed(2)})`;
        foreCtx.fillRect(Math.round(bx - r), Math.round(by), r * 2, r);
        foreCtx.fillRect(Math.round(bx - r / 2), Math.round(by - r / 2), r, r * 2);
        continue;
      }
      foreCtx.strokeStyle = `rgba(${b.col},${alpha.toFixed(2)})`;
      foreCtx.beginPath();
      foreCtx.arc(bx, by, b.r, 0, Math.PI * 2);
      foreCtx.stroke();
    }

    // Ink puffs via pre-baked stamp (O(1) swap-and-pop)
    const inkStamp = inkPuffs.length > 0 ? getInkStamp() : null;
    for (let i = inkPuffs.length - 1; i >= 0; i--) {
      const p = inkPuffs[i];
      p.t += dt;
      const ratio = p.t / p.life;
      if (ratio >= 1) {
        inkPuffs[i] = inkPuffs[inkPuffs.length - 1];
        inkPuffs.pop();
        continue;
      }
      p.vx *= 1 - 1.6 * dt;
      p.vd *= 1 - 1.6 * dt;
      p.x += p.vx * dt;
      p.d += curDir * p.vd * dt;
      if (inkStamp) {
        const py = ey(p.d);
        const pr = p.r * (0.4 + ratio);
        foreCtx.globalAlpha = 0.55 * (1 - ratio);
        foreCtx.drawImage(inkStamp, p.x - pr, py - pr, pr * 2, pr * 2);
      }
    }
    foreCtx.globalAlpha = 1;

    // Sparks (O(1) swap-and-pop)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.t += dt;
      if (sp.t > sp.life) {
        sparks[i] = sparks[sparks.length - 1];
        sparks.pop();
        continue;
      }
      sp.x += sp.vx * dt;
      sp.d += curDir * sp.vd * dt;
      sp.vx *= 1 - 2.4 * dt;
      sp.vd *= 1 - 2.4 * dt;
      sp.vd += curDir * (sp.grav ? 26 : -8) * dt;
      foreCtx.globalAlpha = 1 - sp.t / sp.life;
      foreCtx.fillStyle = sp.color;
      foreCtx.fillRect(sp.x - sp.r / 2, ey(sp.d) - sp.r / 2, sp.r, sp.r);
    }
    foreCtx.globalAlpha = 1;

    // Right-edge Depth / Altitude Ruler + YOU marker (batched into ONE path stroke!)
    const rulerX = width - 14;
    const minTickD = Math.max(0, 10 * Math.floor(Math.min(topDepth, botDepth) / 10));
    const maxTickD = Math.max(0, Math.max(topDepth, botDepth));
    const zeroY = ey(0);
    const youY = ey(roundCount > 0 ? playerDepth : -100);

    foreCtx.strokeStyle = isDaillirk ? 'rgba(255,158,187,.5)' : 'rgba(125,147,184,.55)';
    foreCtx.lineWidth = 2;
    foreCtx.beginPath();

    if (!isDaillirk && zeroY < height) {
      foreCtx.moveTo(rulerX, Math.max(0, zeroY));
      foreCtx.lineTo(rulerX, height);
    } else if (isDaillirk && zeroY > 0) {
      foreCtx.moveTo(rulerX, 0);
      foreCtx.lineTo(rulerX, Math.min(height, zeroY));
    }

    for (let td = minTickD; td <= maxTickD; td += 10) {
      const ty = ey(td);
      if (ty < -4 || ty > height + 4) continue;
      const tickW = td % 100 === 0 ? 16 : td % 50 === 0 ? 10 : 5;
      foreCtx.moveTo(rulerX - tickW, ty);
      foreCtx.lineTo(rulerX, ty);
    }
    foreCtx.stroke();

    foreCtx.font = '13px "VT323", monospace';
    foreCtx.textAlign = 'right';
    foreCtx.fillStyle = isDaillirk ? 'rgba(255,214,232,.92)' : 'rgba(125,147,184,.95)';
    for (let td = minTickD - (minTickD % 100); td <= maxTickD; td += 100) {
      if (td < 0) continue;
      const ty = ey(td);
      if (ty < -4 || ty > height + 4) continue;
      if (roundCount > 0 && Math.abs(ty - youY) < 14) continue;
      foreCtx.fillText(getRulerLabel(td, isDaillirk), rulerX - 21, ty + 4);
    }

    if (roundCount > 0 && youY > -20 && youY < height + 20) {
      foreCtx.fillStyle = isDaillirk ? '#ffd166' : '#ff5d8f';
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX + 4, youY);
      foreCtx.lineTo(rulerX + 12, youY - 5);
      foreCtx.lineTo(rulerX + 12, youY + 5);
      foreCtx.closePath();
      foreCtx.fill();
      foreCtx.strokeStyle = isDaillirk ? 'rgba(255,209,102,.88)' : 'rgba(255,93,143,.85)';
      foreCtx.beginPath();
      foreCtx.moveTo(rulerX - 20, youY);
      foreCtx.lineTo(rulerX + 4, youY);
      foreCtx.stroke();
      foreCtx.font = '12px "VT323", monospace';
      foreCtx.fillText('YOU', rulerX - 24, youY + 4);
    }

    // 3) Spring-follow Mascot Buddy (cached halfM avoids per-frame reflow!)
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
      const cRect = cachedContainerRect ?? container.getBoundingClientRect();
      targetM = {
        x: iRect.left - cRect.left + iRect.width / 2,
        y: iRect.top - cRect.top + iRect.height / 2,
        rot: 0,
      };
      mascotEl.classList.add('perched');
    } else if (phase === 'intro') {
      targetM = {
        x: 0.72 * width,
        y: isDaillirk ? Math.max(120, ey(0) - 52) : ey(0) + 105,
        rot: 0,
      };
    } else if (phase === 'plunge') {
      targetM = { x: Math.min(centerX() + 95, width - 44), y: ey(plungeDepth) - 14, rot: isDaillirk ? -24 : 24 };
    } else if (phase === 'landed') {
      targetM = { x: 0.16 * width, y: 0.28 * height, rot: -8 };
    } else if ((phase === 'round' || phase === 'descend') && isDaillirk) {
      targetM = {
        x: Math.max(52, width * (width < 520 ? 0.14 : 0.2)),
        y: Math.min(height - 150, Math.max(150, ey(playerDepth) - 40)),
        rot: 0,
      };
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
    const halfM = cachedMascotHalfW;
    const swayRot = reducedMotion ? 0 : Math.sin(1.1 * tSec) * (perchedIconEl ? 1.5 : 4);
    mascotEl.style.transform = `translate3d(${(mx - halfM).toFixed(1)}px,${(
      my - halfM + bobAmp
    ).toFixed(1)}px,0) rotate(${(mRot + swayRot).toFixed(2)}deg)`;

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

  const onVisibilityChange = () => {
    if (destroyed || typeof document === 'undefined') return;
    if (!document.hidden && rafId === 0) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  rafId = requestAnimationFrame(renderFrame);

  const applyPolarityInternal = (nextPol: GamePolarity) => {
    if (polarity === nextPol) return;
    polarity = nextPol;
    stageEl.dataset.polarity = polarity;
    depthLabelEl.textContent = polarity === 'daillirk' ? 'ALTITUDE' : 'DEPTH';
    rebuildTitle();
    rebuildAmbientMarkers();
  };

  // Public Engine Methods
  return {
    intro(opts) {
      if (opts?.polarity) applyPolarityInternal(opts.polarity);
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
      lastDisplayDepthInt = -1;
      roundCount = 0;
      peakStreak = 0;
      updateScoreHud(0, false);
      promptCountEl.textContent = polarity === 'daillirk' ? 'SEA LEVEL' : 'SURFACE';
      renderDots(ROUNDS_PER_DIVE);
      phase = 'intro';
      targetCamDepth = restCamDepth();
    },

    descendToRound(
      roundIndex,
      promptText,
      totalRounds = ROUNDS_PER_DIVE,
      durationMs = 2400,
      mode = activeMode,
      category?: string,
      pol?: GamePolarity,
    ) {
      if (pol) applyPolarityInternal(pol);
      activeMode = mode;
      const startDepth = playerDepth;
      ensureWorldDepth(startDepth + 1500);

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

      updateHudDots(mode, roundIndex, roundCount, polarity);

      const isDaillirk = polarity === 'daillirk';
      const card = document.createElement('div');
      card.className = 'ds-card ds-px';
      card.style.top = `${worldY(startDepth)}px`;
      card.style.animationDelay = '0.45s';
      const roundLabel =
        mode === 'marathon'
          ? `${isDaillirk ? 'SKY ROUND' : 'ABYSS ROUND'} ${roundIndex + 1}`
          : `PROMPT ${roundIndex + 1} OF ${totalRounds}`;
      card.innerHTML = `<div class="rnd"></div><div class="prompt"></div><div class="hint">${
        isDaillirk
          ? '▲ basic answers float higher · plankton = 100 ▲'
          : '▼ rarer answers sink deeper ▼'
      }</div>`;
      card.querySelector('.rnd')!.textContent = category
        ? `${roundLabel} · ${category.toUpperCase()}`
        : roundLabel;
      card.querySelector('.prompt')!.textContent = promptText;
      worldEl.appendChild(card);
      cardEl = card;
      computeCardOffset();

      // Smooth cubic ease-in-out camera pan to prompt card depth/altitude
      const fromCam = targetCamDepth;
      if (isDaillirk) placeSkyCard();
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
      const plungePol = payload.polarity ?? polarity;
      if (plungePol !== polarity) applyPolarityInternal(plungePol);
      const isDaillirk = polarity === 'daillirk';
      const curDir = dir();
      const startDepth = playerDepth;
      const deltaDepth = payload.tier ? payload.points * METERS_PER_POINT : 40;
      const destDepth = startDepth + deltaDepth;
      ensureWorldDepth(destDepth + 600);
      worldEl.classList.add('ds-reveal');

      // Dissolve prompt card with spark burst
      if (cardEl) {
        const dying = cardEl;
        spawnSparks(centerX(), ey(startDepth + 60), isDaillirk ? '#ff9ebb' : '#4de3ff', 12, 0.6);
        dying.classList.add('gone');
        scheduleTimeout(() => dying.remove(), 650);
        cardEl = null;
      }

      if (!payload.tier) {
        peakStreak = 0;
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
          landed.style.top = `${worldY(destDepth)}px`;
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
          targetCamDepth = destDepth + curDir * 30;
          updateScoreHud(payload.newScore, false);
          scheduleTimeout(() => worldEl.classList.remove('ds-reveal'), 900);
          onDone?.();
        }, 900);
        return;
      }

      const tier = payload.tier;
      const fxTier: TierId = isDaillirk ? DAILLIRK_FX_MAP[tier] : tier;
      phase = 'plunge';
      plunging = true;
      activePlungeTier = tier;
      const launchDepth = startDepth + 90;
      plungeDepth = launchDepth;
      chipOffsetX = 0;

      // Spawn 6 tier lines (lowest -> highest point value along travel direction)
      removeTierLines(true);
      const tierLadder = isDaillirk ? TIERS_DAILLIRK_ASCENDING : TIERS_ASCENDING;
      tierLines = tierLadder.map((tDef, idx) => {
        const lineD = startDepth + tDef.score * METERS_PER_POINT;
        const lineEl = document.createElement('div');
        lineEl.className = 'ds-tierline';
        lineEl.style.top = `${worldY(lineD)}px`;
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

      // Spawn falling (or soaring!) answer chip
      const chip = document.createElement('div');
      chip.className = 'ds-chip ds-px';
      chip.textContent = `“${payload.answerText.toUpperCase()}”`;
      chip.style.setProperty('--cc', TIER_HEX[tier]);
      chip.style.transform = `translate3d(-50%, ${worldY(launchDepth)}px, 0)`;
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

      const cfg = plungeTiming[fxTier];

      if (fxTier === 'plankton') {
        triggerMascotAnim('sad', cfg.dur + 800);
      } else if (fxTier === 'tooclever') {
        triggerFlash('rgba(255,159,67,.7)', 3, 130);
        triggerShake();
        triggerMascotAnim('faint', 2400);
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
      } else if (fxTier === 'rare') {
        triggerFlash('rgba(255,82,82,.4)', 1, 220);
        spawnInk(centerX(), ey(launchDepth), 10);
      } else if (fxTier === 'deepcut') {
        updateSpotlight(centerX(), ey(launchDepth));
        dimEl.classList.add('on');
      } else if (fxTier === 'krillion') {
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
          if (fxTier === 'plankton') {
            chipOffsetX = 36 * Math.sin(7 * u) * (1 - 0.25 * u);
            rot = 0.55 * chipOffsetX;
          } else if (fxTier === 'tooclever') {
            chipOffsetX = 7 * Math.sin(42 * u) + rand(-2, 2);
            rot = rand(-3, 3);
          } else if (fxTier === 'krillion') {
            chipOffsetX = Math.sin(24 * u) * (1 - u) * 26;
            rot = 0.5 * chipOffsetX;
          } else {
            chipOffsetX = Math.sin(16 * u) * (1 - u) * 14;
            rot = 0.4 * chipOffsetX;
          }

          chip.style.transform = `translate3d(calc(-50% + ${chipOffsetX}px),${
            worldY(plungeDepth)
          }px,0) rotate(${rot}deg)`;
          targetCamDepth = plungeDepth + curDir * 30;
          if (fxTier !== 'krillion') {
            displayDepth = lerp(startDisplayDepth, destDepth, u);
          }

          const sx = centerX() + chipOffsetX;
          const sy = ey(plungeDepth);
          if (fxTier === 'plankton' && Math.random() < 0.25) {
            spawnSlowBubble(sx + rand(-30, 30), sy);
          } else if (fxTier === 'rare' && Math.random() < 0.09) {
            spawnInk(sx + rand(-20, 20), sy - 10, 3);
          } else if (fxTier === 'krillion' && Math.random() < 0.5) {
            spawnBubble(sx + rand(-30, 30), sy, 1.5 + 2 * Math.random());
          } else if (fxTier === 'deepcut') {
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

          if (tierLines) {
            for (const tl of tierLines) {
              if (tl.tier === tier) {
                tl.el.style.transition = 'opacity 0.5s';
                tl.el.style.opacity = '0';
              }
            }
          }

          if (isDaillirk) peakStreak = fxTier === 'krillion' ? peakStreak + 1 : 0;
          // Daillirk's peak is where basic answers go, so it is common; only a perfect climb earns the jackpot.
          const fullJackpot = fxTier === 'krillion' && (!isDaillirk || peakStreak === 7);
          audio.event(
            fullJackpot
              ? 'krillion'
              : fxTier === 'krillion'
                ? 'land_big'
              : fxTier === 'plankton' || fxTier === 'tooclever'
                ? 'land_small'
                : 'land_big',
          );

          const landed = document.createElement('div');
          landed.className = 'ds-landed';
          landed.style.top = `${worldY(destDepth)}px`;
          landed.style.setProperty('--tc', `var(--tier-${tier})`);
          landed.innerHTML = `<img class="icon" src="${getTierSprite(
            tier,
          )}" alt=""><div class="tname">${TIERS[
            tier
          ].name.toUpperCase()}</div><div class="tans"></div><div class="tpts"><b>+${
            payload.points
          } PTS</b> · ${isDaillirk ? 'rise' : 'sink'} ${(payload.points * METERS_PER_POINT).toLocaleString('en-US')}m</div><div class="tsub"></div>`;
          landed.querySelector('.tans')!.textContent = `“${payload.answerText}”`;
          landed.querySelector('.tsub')!.textContent = payload.sub;
          worldEl.appendChild(landed);

          playerDepth = destDepth;
          roundCount += 1;
          targetCamDepth = destDepth + curDir * 30;

          const landX = centerX();
          const landY = ey(destDepth);
          const hex = TIER_HEX[tier];

          switch (fxTier) {
            case 'plankton':
              spawnSparks(landX, landY, hex, 8, 0.4);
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
              if (fullJackpot) celebrateJackpot(isDaillirk, payload.answerText, payload.points);
              else spawnSparks(landX, landY, '#ffd166', 26, 0.85);
              orbitMode = 'hold';
              orbitCenter = { x: landX, d: destDepth };
              landed.classList.add('perched');
              triggerFlash('rgba(255,209,102,.35)', 1, 220);
              triggerMascotAnim('celebrate', 1250);
              mascotOrbit = { x: landX, d: destDepth };

              scheduleTimeout(() => {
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

                // 8-step depth/altitude odometer cranking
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
      const goalRest = restCamDepth();
      const dur = Math.min(9000, Math.max(2500, 3 * Math.abs(fromD)));
      addTween(dur, easeOutCubic, (v) => {
        targetCamDepth = lerp(fromD, goalRest, v);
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
      const rect = cachedContainerRect ?? container.getBoundingClientRect();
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
      const cRect = cachedContainerRect ?? container.getBoundingClientRect();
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

    setPolarity(pol) {
      applyPolarityInternal(pol);
      if (phase === 'intro') {
        const rest = restCamDepth();
        targetCamDepth = rest;
        camDepth = rest;
        bobCamDepth = rest;
        prevBobCamDepth = rest;
        promptCountEl.textContent = pol === 'daillirk' ? 'SEA LEVEL' : 'SURFACE';
      }
    },

    setPreferences(opts) {
      const prevLowPower = lowPower;
      if (typeof opts.lowPower === 'boolean') lowPower = opts.lowPower;
      if (typeof opts.reducedMotion === 'boolean') reducedMotion = opts.reducedMotion;
      if (typeof opts.muted === 'boolean') audio.setMuted(opts.muted);
      if (typeof opts.lowPower === 'boolean' && opts.lowPower !== prevLowPower) {
        resize();
      }
    },

    setModeHud(mode, roundIndex, streak = 0, pol?: GamePolarity) {
      if (pol) applyPolarityInternal(pol);
      updateHudDots(mode, roundIndex, streak, polarity);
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
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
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
