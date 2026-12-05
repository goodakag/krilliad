import type { MascotId, TierId } from './types';

type PixelGrid = readonly string[];
type Palette = Record<string, string>;

const spriteCache = new Map<string, string>();
const imageCache = new Map<string, HTMLImageElement>();

function renderGridToDataUrl(
  key: string,
  grid: PixelGrid,
  palette: Palette,
  scale = 4,
): string {
  const hit = spriteCache.get(key);
  if (hit) return hit;

  if (typeof document === 'undefined') {
    const fallback = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>`;
    spriteCache.set(key, fallback);
    return fallback;
  }

  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }

  const url = canvas.toDataURL('image/png');
  spriteCache.set(key, url);
  return url;
}

// ============================================================================
// 32x32 HANDCRAFTED PIXEL ART SPRITES (100% self-contained PNG data URLs)
// ============================================================================

// 1) PLANKTON — 3 translucent glass-like plankton bubbles with specular highlights
const PLANKTON_GRID: PixelGrid = [
  '................................',
  '................................',
  '................................',
  '.........oooooo.................',
  '.......ooBBBBBBoo...............',
  '......oBBWWWWBBBBoo.............',
  '.....oBWWWWWBBBBBBBo............',
  '....oBWWWSBBBBBBBBBo............',
  '....oBWWSBBBBBBBBBBBo...........',
  '...oBWWBBBBBBBBBBBddo...........',
  '...oBWBBBBBBBBBBBBddo...........',
  '...oBBBBBBBBBBBBBBddo...........',
  '...oBBBBBBBBBBBBBdddo...........',
  '...oBBBBBBBBBBBBddddo...........',
  '....oBBBBBBBBBBddddo............',
  '....oBBBBBBBBdddddo.............',
  '.....oBBBBBddddddo..............',
  '......ooBddddddoo....oooo.......',
  '........ooooooo....ooBBBBoo.....',
  '..................oBWWBBBBBo....',
  '..................oBWBBBBddo....',
  '.........ooo......oBBBBBBddo....',
  '........oBWWo.....oBBBBBdddo....',
  '.......oBWBBdo....oBBBBddddo....',
  '.......oBBBddo.....oBBddddo.....',
  '........odddo.......oooooo......',
  '.........ooo....................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const PLANKTON_PALETTE: Palette = {
  o: '#445a7a',
  d: '#637c9e',
  B: '#8ca5c7',
  S: '#c0d8f5',
  W: '#eef7ff',
};

// 2) TOO CLEVER — Glowing amber fishing hook with wriggling bait worm
const TOOCLEVER_GRID: PixelGrid = [
  '................................',
  '..............oo................',
  '.............oHHo...............',
  '.............oHLo...............',
  '..............oo................',
  '..............oLo...............',
  '..............oHo...............',
  '..............oLo...............',
  '..............oHo...............',
  '..............oLo...............',
  '..............oHo...............',
  '.............ooHo...............',
  '............oHWWLo..............',
  '...........oHWWBBo..............',
  '......oo...oWBBoHo..ooo.........',
  '.....oHHo...oo.oLo.oWWWo........',
  '....oHWWo......oHo.oWBBWo.......',
  '.....oBHo......oLo.oBBoBo.......',
  '......oHo.....oHBo.oBo..........',
  '......oLo....oHWWBo.oo..........',
  '......oHo...oHWBBBo.............',
  '......oBo...oBBBoHo.............',
  '.......oHo..oo..oHo.............',
  '.......oHBo....oHBo.............',
  '........oBBo..oBBHo.............',
  '.........oBBBBBBBo..............',
  '..........ooBBBoo...............',
  '............ooo.................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const TOOCLEVER_PALETTE: Palette = {
  o: '#592004',
  B: '#d45d0a',
  L: '#ff8f2b',
  H: '#ffb85c',
  W: '#ffe2a8',
};

// 3) SCHOOLER — Plump pixel cyan reef fish facing left
const SCHOOLER_GRID: PixelGrid = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '..............oooo..............',
  '............ooHHHHoo............',
  '...........oHHCCCCCHoo..........',
  '.........ooHCCCCCCCCCHoo....oo..',
  '.......ooHCCCCCCCCCCCCCHo..oCHo.',
  '......oHCCCCCCCCCCCCCCCCoo.oCCHo',
  '.....oHCCCCWWCCCCCCCCCCCCooCCCHo',
  '....oHCCCCWKKWCCCCCCCCCCCCCCCDHo',
  '...oHCCCCCWKKWCCCCCCCCCCCCCCCDDo',
  '..oHCCCCCCCWWCCCCCCCCCCCCCCDDDo.',
  '..oHCCCCCCCCCCCCCCCCCCCCCCDDDo..',
  '...oHCCCCCCCCCCCCCCCCCCDDDDDo...',
  '....oCCCCCCCCHHCCCCCCCCCCDDDo...',
  '.....oCCCCCCCHHHCCCCCCCCCCCDDo..',
  '......oCCCCCCCCHCCCCCCCCCCCDCDo.',
  '.......ooCCCCCCCCCCCCCCooCCCDDo.',
  '.........ooCCDDDDDDDDoo..oCDDo..',
  '...........oooDDDDDoo.....ooo...',
  '..............oDDDo.............',
  '...............ooo..............',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const SCHOOLER_PALETTE: Palette = {
  o: '#083354',
  D: '#157ab0',
  C: '#34d1ff',
  H: '#9cf6ff',
  W: '#e8f8ff',
  K: '#050a14',
};

const SCHOOLER_GOLD_PALETTE: Palette = {
  o: '#5c3400',
  D: '#c77c00',
  C: '#ffcb47',
  H: '#fff1a8',
  W: '#ffffff',
  K: '#1f1000',
};

// 4) RARE — Deep-sea crimson giant squid with flame-like upward waving tentacles
const RARE_SQUID_GRID: PixelGrid = [
  '................................',
  '..........oo........oo..........',
  '.........oHo.......oHo..........',
  '....oo...oCo..oo...oCo...oo.....',
  '...oHo...oCo.oHo...oCo...oHo....',
  '...oCo...oCo.oCo..oCo....oCo....',
  '....oCo..oCo.oCo..oCo...oCo.....',
  '....oCo..oHo.oCo.oCo....oCo.....',
  '.....oCo.oCo.oCo.oCo...oCo......',
  '.....oCo.oCo.oHo.oCo..oCo.......',
  '......oCooCo.oCo.oCo..oCo.......',
  '......oCCoCo.oCo.oCooCCo........',
  '.......oCCCo.oCo.oCCCCo.........',
  '........oCCCooCooCCCCo..........',
  '.........oCCCCCCCCCCo...........',
  '..........oCCCHHCCCoo...........',
  '..........oCKWCCWKCo............',
  '..........oCKKCCKKCo............',
  '..........ooCCCCCCoo............',
  '...........oCHHHHCo.............',
  '..........oCHCCCCCDo............',
  '.........oCHCCCCCCCDo...........',
  '........oCHCCCCCCCCCDo..........',
  '........oHCCCCCCCCCDDo..........',
  '.........ooCCCCCCDDoo...........',
  '...........oCCCCDDo.............',
  '...........oCCCDDDo.............',
  '............oCCDDo..............',
  '.............oCDo...............',
  '..............oo................',
  '................................',
  '................................',
];

const RARE_PALETTE: Palette = {
  o: '#4a0612',
  D: '#a61428',
  C: '#ff364c',
  H: '#ff8a96',
  W: '#ffd6dc',
  K: '#050a14',
};

const RARE_GOLD_PALETTE: Palette = {
  o: '#593100',
  D: '#bd7500',
  C: '#ffc93c',
  H: '#fff0a6',
  W: '#ffffff',
  K: '#1f1000',
};

// 5) DEEP CUT — Abyssal anglerfish facing left with luminous curved lantern lure
const DEEPCUT_ANGLER_GRID: PixelGrid = [
  '................................',
  '................................',
  '................................',
  '...........oooooo...............',
  '.........ooLLLLLLoo.............',
  '........oLL......LLo............',
  '.......oL..........Lo...........',
  '......oL............Lo..........',
  '....ggL..............Lo.........',
  '...gGGL.....oooooo....Lo........',
  '..gGWWGg..ooHBBBBHoo...o........',
  '...gGGL..oHBBBBBBBBHoo..........',
  '....gg..oHBBBBBBBBBBBBoo....oo..',
  '.......oHBBBBBBBBBBBBBBBo..oBBo.',
  '......oHBBBWKBBBBBBBBBBBBo.oBBBo',
  '.....oHBBBBKKBBBBBBBBBBBBooBBBBo',
  '.....oHBBBBBBBBBBBBBBBBBBBBBBBDo',
  '.....oBWWBBBBBBBBBBBBBBBBBBBBDD.',
  '.....oB.W.W.W.BBBBBBBBBBBBBBDDDo',
  '.....oB.......BBBBBBBBBBBBBBDDDo',
  '.....oB.W.W.W.BBBBBBBBBBBBBBDDDo',
  '.....oBWWBBBBBBBBBBBBBBBBBBBBDD.',
  '......oBBBBBBBBBBBBBBBBBBooBBBBo',
  '.......ooBBBBBBBBBBBBBBoo..oBBBo',
  '.........oooBBBBBBBBBoo.....oBo.',
  '............oBDDDDDDo........o..',
  '.............ooDDDoo............',
  '...............ooo..............',
  '................................',
  '................................',
  '................................',
  '................................',
];

const DEEPCUT_PALETTE: Palette = {
  o: '#0c1020',
  D: '#1e2742',
  B: '#38466e',
  H: '#7f72c9',
  L: '#b89eff',
  g: '#7f6bff',
  G: '#c9e6ff',
  W: '#f0f7ff',
  K: '#050a14',
};

const DEEPCUT_GOLD_PALETTE: Palette = {
  o: '#422200',
  D: '#9c5c00',
  B: '#de8f10',
  H: '#ffd65c',
  L: '#fff0ad',
  g: '#ffca3a',
  G: '#fff3b8',
  W: '#ffffff',
  K: '#1c0e00',
};

// 6) KRILLION / THE KRILL — Iconic C-curled pixel shrimp with twin sweeping antennae
const KRILL_GRID: PixelGrid = [
  '................................',
  '................................',
  '...............oooooo...........',
  '............oooHHHHHHoo.........',
  '..........ooHH........Hoo.......',
  '.........oHH....oooo....o.......',
  '........oH....ooHHHHoo..........',
  '.......oH....oH......Ho.........',
  '......oH....oH..................',
  '......oH...oH..oooooo...........',
  '.......o...o.ooHHHHHHoo.........',
  '...........ooHCCCCCCCCCHo.......',
  '..........oHCCCCCCCCCCCCCHo.....',
  '.........oHCCCWKCCCCCCCCCDHo....',
  '........oHCCCCKKCCCCCCCCCDDo....',
  '........oHCCCCCCCooCCCCCDDDo....',
  '.........oCCCCCCo..oCCCDDDDo....',
  '..........ooCCCo....oCCDDDDo....',
  '..........o.o.o.....oCCDDDDo....',
  '...........o.o.....oCCCDDDDo....',
  '..................oCCCDDDDo.....',
  '.................oCCCDDDDo......',
  '.............ooooCCCDDDDo.......',
  '...........ooHHCCCCDDDDo........',
  '.........ooHCCCCCCDDDoo.........',
  '........oHHCCCCDDDDoo...........',
  '........oHCCCCDDDoo.............',
  '.........ooCCDDoo...............',
  '...........oooo.................',
  '................................',
  '................................',
  '................................',
];

const KRILL_PALETTE: Palette = {
  o: '#4d081c',
  D: '#b51441',
  C: '#ff3366',
  H: '#ff8fb0',
  W: '#ffe8f0',
  K: '#050a14',
};

const KRILL_GOLD_PALETTE: Palette = {
  o: '#593000',
  D: '#bf7600',
  C: '#ffc938',
  H: '#fff1a6',
  W: '#ffffff',
  K: '#1f1000',
};

// 7) MANTIS SHRIMP — Tiger-banded orange mantis shrimp with teal smasher claws
const MANTIS_GRID: PixelGrid = [
  '................................',
  '................................',
  '...............oooooo...........',
  '............oooHHHHHHoo.........',
  '..........ooHH........Ho........',
  '.........oH....oooo.............',
  '........oH...ooHHHHoo...........',
  '.......oH...oH......Ho..........',
  '......oo...oH..oooooo...........',
  '..........oo.ooHHHHHHoo.........',
  '.........oTTToCCCCCCCCCHo.......',
  '........oTKKToCCBBCCCCCCHo......',
  '........oTTTToCCBBCCCCCDHo......',
  '........oHCCCCCCCBBCCCCDDo......',
  '.......oTTHCCCCCCBBCCCDDDo......',
  '......oTTTHCCooCCBBCCDDDDo......',
  '......oTTTTo...oCCCCDDDDDo......',
  '.......oTTo.....oBBCDDDDDo......',
  '........oo......oBBCDDDDDo......',
  '...............oCCCCDDDDo.......',
  '..............oBBCCDDDDo........',
  '............ooBBCCDDDDo.........',
  '..........ooTTCCCCDDDo..........',
  '........ooTTCCCCCCDDoo..........',
  '.......oTTTCCCCDDDoo............',
  '.......oTTCCCDDDoo..............',
  '........ooCCDDoo................',
  '..........oooo..................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const MANTIS_PALETTE: Palette = {
  o: '#33160d',
  B: '#261e2e',
  D: '#b84214',
  C: '#ff7d38',
  H: '#ffba82',
  T: '#3ef0e0',
  K: '#050a14',
};

const MANTIS_GOLD_PALETTE: Palette = {
  o: '#4d2800',
  B: '#6e4200',
  D: '#bf7600',
  C: '#ffc938',
  H: '#fff1a6',
  T: '#fff8cf',
  K: '#1f1000',
};

// 8) FOSSIL KRILL — Ivory reassembled skeletal krill with floating bone ribs
const FOSSIL_GRID: PixelGrid = [
  '................................',
  '................................',
  '...............oooooo...........',
  '............oooHHHHHHoo.........',
  '..........ooHH........Ho........',
  '.........oH....oooo.............',
  '........oH...ooHHHHoo...........',
  '.......oH...oH..................',
  '...........oH..oooooo...........',
  '............ooHHHHHHoo..........',
  '...........oHCCCCCCCCCHo........',
  '..........oHCCCCCCCCCCCHo.......',
  '.........oHCCKKCCoCCCCDHo.......',
  '.........oHCCKKCCoCCCCDDo.......',
  '.........oHCCCCCCoCCoCDDo.......',
  '..........ooCCCCo..ooDDDo.......',
  '............oooo....oCDDo.......',
  '..........oH..oH...oCCoDo.......',
  '...........o...o...oCCoDo.......',
  '..................oHCoDDo.......',
  '.................oHCoDDo........',
  '.............oooo.ooDDo.........',
  '...........ooHHCCoCCDDo.........',
  '.........ooHCCCCCoCDoo..........',
  '........oHHCCoCCDDoo............',
  '........oHCCoCDDoo..............',
  '.........ooCCDDoo...............',
  '...........oooo.................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const FOSSIL_PALETTE: Palette = {
  o: '#3b3024',
  D: '#a89374',
  C: '#e6d6bc',
  H: '#fff7e8',
  K: '#050a14',
};

const FOSSIL_GOLD_PALETTE: Palette = {
  o: '#593300',
  D: '#bd7d14',
  C: '#ffd666',
  H: '#fff6c2',
  K: '#1f1000',
};

// 9) LEVIATHAN — Armored abyssal teal leviathan krill with blazing chartreuse eye
const LEVIATHAN_GRID: PixelGrid = [
  '................................',
  '................................',
  '..............ooooooo...........',
  '...........oooGGGGGGGoo.........',
  '.........ooGG........GGo........',
  '........oG....ooooo....o........',
  '.......oG...ooGGGGGo............',
  '......oG...oG......Go...........',
  '.....oo...oG..oo..oo............',
  '.........oo..oHCoHCo............',
  '..........ooHCCCCCCCHoo.........',
  '.........oHCCCCCCCCCCCCHo.......',
  '........oHCCCLLCCCCCCCCDHo......',
  '........oHCCCLLCCCCCCCCDDo......',
  '........oHCCCCCCCooCCCDDDo......',
  '.........oCCCCCCo..oCDDDDo......',
  '..........ooCCCo...oHDDDDo......',
  '..........oGoGo....oCDDDDo......',
  '...........o.o....oHCDDDDo......',
  '.................oHCDDDDo.......',
  '................oHCDDDDo........',
  '............ooooCCDDDDoo........',
  '..........ooGGCCCCDDDDo.........',
  '........ooGGCCCCCCDDoo..........',
  '.......oGGGCCCCDDDoo............',
  '.......oGGCCCDDDoo..............',
  '........ooCCDDoo................',
  '..........oooo..................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const LEVIATHAN_PALETTE: Palette = {
  o: '#041d24',
  D: '#0d575c',
  C: '#1a9e98',
  H: '#4ee6d2',
  G: '#78ffea',
  L: '#b4f542',
};

const LEVIATHAN_GOLD_PALETTE: Palette = {
  o: '#4d2800',
  D: '#b56e00',
  C: '#ffc938',
  H: '#ffe98c',
  G: '#fff7cc',
  L: '#ffffff',
};

export const ALL_SPRITE_GRIDS: Record<string, PixelGrid> = {
  plankton: PLANKTON_GRID,
  tooclever: TOOCLEVER_GRID,
  schooler: SCHOOLER_GRID,
  rare: RARE_SQUID_GRID,
  deepcut: DEEPCUT_ANGLER_GRID,
  krillion: KRILL_GRID,
  mantis: MANTIS_GRID,
  fossil: FOSSIL_GRID,
  leviathan: LEVIATHAN_GRID,
};

export function getTierSprite(tier: TierId): string {
  switch (tier) {
    case 'plankton':
      return renderGridToDataUrl('tier:plankton', PLANKTON_GRID, PLANKTON_PALETTE);
    case 'tooclever':
      return renderGridToDataUrl('tier:tooclever', TOOCLEVER_GRID, TOOCLEVER_PALETTE);
    case 'schooler':
      return renderGridToDataUrl('tier:schooler', SCHOOLER_GRID, SCHOOLER_PALETTE);
    case 'rare':
      return renderGridToDataUrl('tier:rare', RARE_SQUID_GRID, RARE_PALETTE);
    case 'deepcut':
      return renderGridToDataUrl('tier:deepcut', DEEPCUT_ANGLER_GRID, DEEPCUT_PALETTE);
    case 'krillion':
      return renderGridToDataUrl('tier:krillion', KRILL_GRID, KRILL_PALETTE);
  }
}

export function getMascotSprite(id: MascotId, gold = false): string {
  const key = `mascot:${id}:${gold ? 'gold' : 'base'}`;
  switch (id) {
    case 'krill':
      return renderGridToDataUrl(key, KRILL_GRID, gold ? KRILL_GOLD_PALETTE : KRILL_PALETTE);
    case 'schooler':
      return renderGridToDataUrl(
        key,
        SCHOOLER_GRID,
        gold ? SCHOOLER_GOLD_PALETTE : SCHOOLER_PALETTE,
      );
    case 'rare':
      return renderGridToDataUrl(key, RARE_SQUID_GRID, gold ? RARE_GOLD_PALETTE : RARE_PALETTE);
    case 'deepcut':
      return renderGridToDataUrl(
        key,
        DEEPCUT_ANGLER_GRID,
        gold ? DEEPCUT_GOLD_PALETTE : DEEPCUT_PALETTE,
      );
    case 'mantis-shrimp':
      return renderGridToDataUrl(key, MANTIS_GRID, gold ? MANTIS_GOLD_PALETTE : MANTIS_PALETTE);
    case 'fossil-krill':
      return renderGridToDataUrl(key, FOSSIL_GRID, gold ? FOSSIL_GOLD_PALETTE : FOSSIL_PALETTE);
    case 'leviathan':
      return renderGridToDataUrl(
        key,
        LEVIATHAN_GRID,
        gold ? LEVIATHAN_GOLD_PALETTE : LEVIATHAN_PALETTE,
      );
  }
}

export function getCachedImage(src: string): HTMLImageElement {
  let img = imageCache.get(src);
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.src = src;
    imageCache.set(src, img);
  }
  return img as HTMLImageElement;
}

// ============================================================================
// SKY, STEPPED PIXEL CIRCULAR SUN, MULTI-LAYER CLOUDS & RESEARCH TRAWLER
// ============================================================================

const CLOUD_SHAPES: readonly PixelGrid[] = [
  [
    '.........WWWWW..................',
    '.......WWWWWWWWW................',
    '......WWWWWWWWWWW....WWWW.......',
    '....WWWWWWWWWWWWWW..WWWWWW......',
    '...WWWWWWWWWWWWWWWWWWWWWWWW.....',
    '..WWWWWWWWWWWWWWWWWWWWWWWWWW....',
    '.WWWWWWWWWWWWWSSWWWWWWWWWWSSW...',
    'WWWWWWWWWWWWSSSSWWWWWWWWSSSSSS..',
    '.SSSSSSSSSSSSSSSSSSSSSSSSSSSS...',
    '...BBBBBBBBBBBBBBBBBBBBBBBB.....',
  ],
  [
    '.......WWWWW..........',
    '.....WWWWWWWWW........',
    '...WWWWWWWWWWWWW..WWW.',
    '..WWWWWWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWSSWWWWWWSSW',
    '.SSSSSSSSSSSSSSSSSSSS.',
    '...BBBBBBBBBBBBBBBB...',
  ],
  [
    '.....WWWW..........',
    '...WWWWWWWW........',
    '..WWWWWWWWWWWW.....',
    '.WWWWWWWWWWSSWW....',
    'WWWWWWWWSSSSSSSS...',
    '..BBBBBBBBBBBBB....',
  ],
];

const CLOUD_BANKS = [
  { xRatio: 0.16, yOff: -380, shape: 1, speed: 1.8, alpha: 0.85, pxScale: 1 },
  { xRatio: 0.72, yOff: -355, shape: 2, speed: 1.5, alpha: 0.8, pxScale: 1 },
  { xRatio: 0.08, yOff: -245, shape: 0, speed: 3.1, alpha: 0.94, pxScale: 1.15 },
  { xRatio: 0.42, yOff: -185, shape: 1, speed: 2.3, alpha: 0.92, pxScale: 1 },
  { xRatio: 0.61, yOff: -260, shape: 2, speed: 2.8, alpha: 0.9, pxScale: 1 },
  { xRatio: 0.88, yOff: -160, shape: 2, speed: 2.0, alpha: 0.88, pxScale: 0.95 },
] as const;

const SUNBEAM_RAYS = [0.16, 0.34, 0.56, 0.78] as const;

const KELP_STALKS = [
  { side: 0, offset: 18, baseD: 430, topD: 95, step: 16, width: 10 },
  { side: 0, offset: 48, baseD: 450, topD: 155, step: 18, width: 9 },
  { side: 1, offset: 22, baseD: 440, topD: 110, step: 16, width: 10 },
  { side: 1, offset: 54, baseD: 460, topD: 195, step: 18, width: 9 },
] as const;

const cloudStampCache = new Map<string, HTMLCanvasElement>();
const sunStampCache = new Map<number, HTMLCanvasElement>();
const wildlifeStampCache = new Map<string, HTMLCanvasElement>();

function buildPixelStamp(
  cacheKey: string,
  grid: PixelGrid,
  palette: Record<string, string>,
  px: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const hit = wildlifeStampCache.get(cacheKey);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = grid[0].length * px;
  canvas.height = grid.length * px;
  const c = canvas.getContext('2d');
  if (c) {
    c.imageSmoothingEnabled = false;
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let col = 0; col < row.length; col++) {
        const fill = palette[row[col]];
        if (!fill) continue;
        c.fillStyle = fill;
        c.fillRect(col * px, r * px, px, px);
      }
    }
  }
  wildlifeStampCache.set(cacheKey, canvas);
  return canvas;
}

const MANTA_GRID: PixelGrid = [
  '........oo........',
  '.......oDDo.......',
  '....ooooDDoooo....',
  '..ooDDDDDDDDDDoo..',
  'ooDDDDDDDDDDDDDDoo',
  '..ooDDDDDDDDDDoo..',
  '....ooooDDoooo....',
  '.......oDDo.......',
  '........oo........',
  '........o.........',
  '........o.........',
];

const JELLY_GRID: PixelGrid = [
  '...oooooo...',
  '..oGGGGGGoo.',
  '.oGCCCCCCGG.',
  '.oCCCCCCCCo.',
  '..oCCooCCo..',
  '...C.C.C.C..',
  '..C..C..C...',
  '...C..C..C..',
];

const BALLOON_GRID: PixelGrid = [
  '....oooooo....',
  '..ooRRRRRRoo..',
  '.oRRYYYYYYRRo.',
  '.oRRYYYYYYRRo.',
  '.oRROOOOOORRo.',
  '..oOOOOOOOOo..',
  '...ooOOOOoo...',
  '....oBBBBoo...',
  '.....o..o.....',
  '.....oooo.....',
  '.....oKKo.....',
];

const SATELLITE_GRID: PixelGrid = [
  'BBBB..oooo..BBBB',
  'BSSB.oCCCCo.BSSB',
  'BBBBooCCCCooBBBB',
  'BSSB.oCCCCo.BSSB',
  'BBBB..oooo..BBBB',
  '.......oo.......',
  '.......GG.......',
];

function getCloudStamp(shapeIdx: number, px: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const idx = shapeIdx % CLOUD_SHAPES.length;
  const key = `${idx}:${px}`;
  const hit = cloudStampCache.get(key);
  if (hit) return hit;

  const grid = CLOUD_SHAPES[idx];
  const canvas = document.createElement('canvas');
  canvas.width = grid[0].length * px;
  canvas.height = grid.length * px;
  const c = canvas.getContext('2d');
  if (c) {
    c.imageSmoothingEnabled = false;
    for (let row = 0; row < grid.length; row++) {
      const line = grid[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === '.') continue;
        c.fillStyle = ch === 'W' ? '#ffffff' : ch === 'S' ? '#d7eefb' : '#b2d8ef';
        c.fillRect(col * px, row * px, px, px);
      }
    }
  }
  cloudStampCache.set(key, canvas);
  return canvas;
}

function getSunStamp(px: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const hit = sunStampCache.get(px);
  if (hit) return hit;

  const maxR = 14;
  const size = (maxR * 2 + 1) * px;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext('2d');
  if (c) {
    c.imageSmoothingEnabled = false;
    for (let gy = -maxR; gy <= maxR; gy++) {
      for (let gx = -maxR; gx <= maxR; gx++) {
        const dist = Math.hypot(gx, gy);
        let fill: string | null = null;
        if (dist <= 4.6) {
          fill = '#fff2b2';
        } else if (dist <= 6.5) {
          fill = '#ffe484';
        } else if (dist <= 8.6) {
          fill = 'rgba(255, 231, 138, 0.52)';
        } else if (dist <= 11.2) {
          fill = 'rgba(255, 238, 168, 0.28)';
        } else if (dist <= 13.8) {
          fill = 'rgba(255, 244, 198, 0.14)';
        }
        if (fill) {
          c.fillStyle = fill;
          c.fillRect((gx + maxR) * px, (gy + maxR) * px, px, px);
        }
      }
    }
  }
  sunStampCache.set(px, canvas);
  return canvas;
}

function drawPixelCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shapeIdx: number,
  px: number,
  alpha: number,
): void {
  const stamp = getCloudStamp(shapeIdx, px);
  if (!stamp) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(stamp, Math.round(x), Math.round(y));
  ctx.restore();
}

function drawSteppedPixelSun(
  ctx: CanvasRenderingContext2D,
  sunX: number,
  sunY: number,
  px: number,
  time: number,
): void {
  const stamp = getSunStamp(px);
  if (!stamp) return;
  const scale = 1 + 0.018 * Math.sin(time * 0.9);
  const w = Math.round(stamp.width * scale);
  const h = Math.round(stamp.height * scale);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stamp, Math.round(sunX - w / 2), Math.round(sunY - h / 2), w, h);
  ctx.restore();
}

export function drawPixelSkyAndBoat(
  ctx: CanvasRenderingContext2D,
  width: number,
  surfaceY: number,
  time: number,
  topY: number,
): void {
  if (surfaceY <= topY - 40) return;

  // Sky gradient matching Krillion (#81cbe8 -> #a6dcf4 -> #daf1ff -> #eaf7ff)
  const skyTop = Math.min(topY, surfaceY - 560);
  const skyGrad = ctx.createLinearGradient(0, skyTop, 0, surfaceY + 8);
  skyGrad.addColorStop(0, '#7bc6e6');
  skyGrad.addColorStop(0.35, '#96d4ef');
  skyGrad.addColorStop(0.72, '#c8ebfa');
  skyGrad.addColorStop(1, '#e8f7ff');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, topY, width, Math.max(0, surfaceY + 8 - topY));

  const px = width < 520 ? 3 : 4;

  // Circular stepped pixel sun in upper-right
  const sunX = Math.round(width * 0.84);
  const sunY = Math.round(surfaceY - (width < 520 ? 220 : 265));
  if (sunY + 80 > topY) {
    drawSteppedPixelSun(ctx, sunX, sunY, px, time);
  }

  // Multi-layer stepped pixel cloud banks scrolling smoothly across the sky
  const wrapW = width + 240;
  for (const c of CLOUD_BANKS) {
    const cx = ((width * c.xRatio + time * c.speed) % wrapW) - 120;
    const cy = surfaceY + c.yOff * (width < 520 ? 0.82 : 1);
    if (cy > surfaceY - 12 || cy + 80 < topY) continue;
    drawPixelCloud(ctx, cx, cy, c.shape, Math.max(2, Math.round(px * c.pxScale)), c.alpha);
  }

  // Iconic Krillion pixel research trawler bobbing on surface waves (crisp compact proportions)
  const boatX = Math.round(width * (width < 520 ? 0.24 : 0.27));
  const waveAtBoat =
    3 * Math.sin(0.02 * boatX + 1.6 * time) + 2.4 * Math.sin(0.011 * boatX - time);
  const boatY = Math.round(surfaceY + waveAtBoat);
  const tilt = 0.032 * Math.cos(1.4 * time);
  const bp = width < 520 ? 2 : 2.4;

  ctx.save();
  ctx.translate(boatX, boatY);
  ctx.rotate(tilt);

  // Dark hull silhouette with sloped bow on right & stern deck on left
  ctx.fillStyle = '#0c162b';
  ctx.fillRect(-13 * bp, -3 * bp, 25 * bp, 3.5 * bp);
  ctx.fillRect(-11 * bp, 0.5 * bp, 20 * bp, 2 * bp);
  // Bow prow tip
  ctx.fillRect(11 * bp, -4.5 * bp, 3 * bp, 2 * bp);
  ctx.fillRect(12 * bp, -3 * bp, 1.5 * bp, 2 * bp);
  // Subtle hull highlight trim
  ctx.fillStyle = '#253b61';
  ctx.fillRect(-12 * bp, -2.5 * bp, 23 * bp, 1 * bp);
  // Stern railing / deck post
  ctx.fillStyle = '#0c162b';
  ctx.fillRect(-12 * bp, -6 * bp, 1.2 * bp, 3 * bp);
  ctx.fillRect(-12 * bp, -5.5 * bp, 6 * bp, 0.9 * bp);
  // Wheelhouse cabin
  ctx.fillStyle = '#152544';
  ctx.fillRect(-4 * bp, -9.5 * bp, 11 * bp, 6.5 * bp);
  ctx.fillStyle = '#0c162b';
  ctx.fillRect(-5 * bp, -10.5 * bp, 13 * bp, 1.5 * bp);
  // Tiny cyan cabin portholes
  ctx.fillStyle = '#85f0ff';
  ctx.fillRect(-2 * bp, -8 * bp, 2.2 * bp, 2 * bp);
  ctx.fillRect(2 * bp, -8 * bp, 2.2 * bp, 2 * bp);
  // Slender research mast
  ctx.fillStyle = '#0c162b';
  ctx.fillRect(-0.5 * bp, -21 * bp, 1.4 * bp, 11 * bp);
  // Fluttering coral-pink Krillion pennant flag
  const flagWave = Math.round(Math.sin(time * 5.2) * 0.8 * bp);
  ctx.fillStyle = '#ff5d8f';
  ctx.fillRect(-7.5 * bp, -20.5 * bp, 7 * bp, 3.4 * bp);
  ctx.fillRect(-10 * bp, -19.8 * bp + flagWave, 3 * bp, 2.2 * bp);
  ctx.fillStyle = '#ff9ebb';
  ctx.fillRect(-7 * bp, -20.5 * bp, 6 * bp, 0.9 * bp);

  ctx.restore();
}

// ============================================================================
// PROCEDURAL 4-ZONE UNDERWATER PIXEL STRATA (sunlit reef, twilight spires,
// bioluminescent volcanic trench walls, and abyssal seabed floor)
// ============================================================================

export function drawParallaxRidges(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cameraDepth: number,
  ey: (d: number) => number,
  time = 0,
  reducedMotion = false,
): void {
  const swayT = reducedMotion ? 0 : time;

  // 1) SUNLIT SHALLOW ZONE (0m – 470m): Sunbeams + pixel kelp & coral reef edges
  const topStart = ey(0);
  const topEnd = ey(490);
  if (topEnd > -60 && topStart < height + 60) {
    // Diagonal surface sunbeams / god rays (feathered cleanly below surface wave crest)
    ctx.save();
    const rayTop = Math.max(-20, topStart + 28);
    const rayBot = Math.min(height + 40, ey(360));
    if (rayBot > rayTop + 20) {
      for (let i = 0; i < SUNBEAM_RAYS.length; i++) {
        const rx = width * SUNBEAM_RAYS[i] + Math.sin(swayT * 0.35 + i * 1.7) * 14;
        const spread = width < 600 ? 46 : 80;
        const skew = (i < 2 ? -1 : 1) * (width < 600 ? 34 : 72);
        const rayGrad = ctx.createLinearGradient(rx, rayTop, rx + skew, rayBot);
        rayGrad.addColorStop(0, 'rgba(165, 232, 255, 0)');
        rayGrad.addColorStop(0.18, 'rgba(165, 232, 255, 0.085)');
        rayGrad.addColorStop(0.62, 'rgba(110, 196, 238, 0.035)');
        rayGrad.addColorStop(1, 'rgba(77, 227, 255, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - spread * 0.35, rayTop);
        ctx.lineTo(rx + spread * 0.35, rayTop);
        ctx.lineTo(rx + skew + spread, rayBot);
        ctx.lineTo(rx + skew - spread, rayBot);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Stepped pixel kelp stalks & coral outcrops along left and right shallow margins
    ctx.fillStyle = 'rgba(10, 28, 52, 0.62)';
    for (let k = 0; k < KELP_STALKS.length; k++) {
      const ks = KELP_STALKS[k];
      const yTop = ey(ks.topD);
      const yBot = ey(ks.baseD);
      if (yBot < -40 || yTop > height + 40) continue;
      const baseX = ks.side === 0 ? ks.offset : width - ks.offset;
      const dir = ks.side === 0 ? 1 : -1;
      for (let y = Math.max(-20, Math.floor(yTop)); y <= Math.min(height + 20, yBot); y += ks.step) {
        const idx = Math.floor((y - yTop) / ks.step);
        const sway = Math.round(Math.sin(swayT * 1.1 + idx * 0.45 + k) * 4);
        const sx = baseX + sway;
        // Stem block
        ctx.fillRect(sx - 2, y, 4, ks.step + 1);
        // Alternating pixel kelp frond blades
        const leafSide = idx % 2 === 0 ? 1 : -1;
        ctx.fillRect(sx + leafSide * 2, y + 3, leafSide * (ks.width + 2), 5);
        ctx.fillRect(sx + leafSide * (ks.width - 1), y, leafSide * 5, 4);
        // Outer rock lip anchoring reef edge
        ctx.fillRect(ks.side === 0 ? 0 : width - 16, y, 16, ks.step + 2);
      }
      // Subtle pixel coral branch cluster at base
      if (yBot > -40 && yBot < height + 80) {
        ctx.fillStyle = 'rgba(12, 34, 62, 0.55)';
        ctx.fillRect(ks.side === 0 ? 0 : width - 44, yBot - 22, 44, 28);
        ctx.fillRect(baseX + dir * 8, yBot - 40, 6, 20);
        ctx.fillRect(baseX + dir * 2, yBot - 34, 16, 6);
        ctx.fillStyle = 'rgba(10, 28, 52, 0.62)';
      }
    }

    // Gliding pixel manta ray silhouette in lower sunlit zone (210m–350m)
    const mantaY = ey(265);
    if (mantaY > -60 && mantaY < height + 60) {
      const mantaStamp = buildPixelStamp('manta', MANTA_GRID, { o: 'rgba(4,12,26,0.38)', D: 'rgba(7,22,44,0.52)' }, 3);
      if (mantaStamp) {
        const mxPos = ((swayT * 22 + 120) % (width + 180)) - 90;
        const myPos = mantaY + Math.sin(swayT * 0.9) * 14;
        ctx.drawImage(mantaStamp, Math.round(mxPos), Math.round(myPos));
      }
    }
    ctx.restore();
  }

  // 2) TWILIGHT SPIRES ZONE (480m – 2620m): Pixel-stepped craggy spires & drifting neon jellyfish
  const midTop = ey(480);
  const midBot = ey(2650);
  if (midBot > -80 && midTop < height + 80) {
    ctx.save();
    const blockH = 20;
    const parallax = (cameraDepth - 480) * 0.16;
    ctx.fillStyle = 'rgba(5, 13, 28, 0.56)';
    for (let side = 0; side < 2; side++) {
      const yStart = Math.max(-blockH, Math.floor(midTop / blockH) * blockH);
      const yEnd = Math.min(height + blockH, midBot);
      for (let y = yStart; y <= yEnd; y += blockH) {
        const seed = Math.floor((y + parallax) / blockH) + side * 53;
        const spire =
          18 +
          Math.floor(
            (Math.abs(Math.sin(seed * 0.42)) * 34 + Math.abs(Math.cos(seed * 1.13)) * 18) / 4,
          ) *
            4;
        if (side === 0) {
          ctx.fillRect(0, y, spire, blockH + 1);
        } else {
          ctx.fillRect(width - spire, y, spire, blockH + 1);
        }
      }
    }

    // Pulsing bioluminescent pixel jellyfish silhouettes
    const cyanJelly = buildPixelStamp(
      'jelly-cyan',
      JELLY_GRID,
      { o: 'rgba(20,90,120,0.45)', G: 'rgba(130,245,255,0.7)', C: 'rgba(77,227,255,0.45)' },
      3,
    );
    const pinkJelly = buildPixelStamp(
      'jelly-pink',
      JELLY_GRID,
      { o: 'rgba(110,25,65,0.45)', G: 'rgba(255,180,210,0.7)', C: 'rgba(255,93,143,0.45)' },
      3,
    );
    if (cyanJelly && pinkJelly) {
      for (let j = 0; j < 4; j++) {
        const jd = 680 + j * 420;
        const jy = ey(jd) + Math.sin(swayT * 1.2 + j * 1.9) * 16;
        if (jy < -60 || jy > height + 60) continue;
        const jx = width * (0.14 + ((j * 0.23) % 0.72)) + Math.cos(swayT * 0.5 + j) * 12;
        ctx.globalAlpha = 0.52 + 0.25 * Math.sin(swayT * 2.1 + j);
        ctx.drawImage(j % 2 === 0 ? cyanJelly : pinkJelly, Math.round(jx), Math.round(jy));
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // 3) VOLCANIC TRENCH WALLS (2900m+ — continues infinitely in Marathon!)
  const trenchStart = ey(2900);
  if (trenchStart < height + 80) {
    ctx.save();
    const rockStep = 28;
    const maxWall = width < 520 ? 54 : 96;
    const yStart = Math.max(-rockStep, Math.floor(Math.max(trenchStart, -rockStep) / rockStep) * rockStep);
    const yEnd = height + rockStep;
    const worldTopOffset = Math.floor(cameraDepth * 0.55);

    for (let side = 0; side < 2; side++) {
      for (let y = yStart; y <= yEnd; y += rockStep) {
        const cell = Math.floor((y + worldTopOffset) / rockStep) + side * 97;
        const rawW =
          24 +
          Math.floor(
            ((Math.sin(cell * 1.37) * 0.5 + 0.5) * (maxWall - 28) +
              (Math.cos(cell * 2.91) * 0.5 + 0.5) * 14) /
              4,
          ) *
            4;
        const rx = side === 0 ? 0 : width - rawW;
        // Base basalt rock block
        ctx.fillStyle = '#060c19';
        ctx.fillRect(rx, y, rawW, rockStep + 1);
        // Faceted inner ledge highlight
        ctx.fillStyle = '#101f3a';
        const facetX = side === 0 ? Math.max(0, rawW - 10) : rx + 2;
        ctx.fillRect(facetX, y + 3, 8, rockStep - 8);
        // Crevice line
        ctx.fillStyle = '#02050b';
        ctx.fillRect(rx, y + rockStep - 3, rawW, 3);

        // Bioluminescent cyan & pink mineral flecks in trench rock (matching bg-trench.webp!)
        const fleckHash = Math.abs(Math.sin(cell * 12.9898) * 43758.5453) % 1;
        if (fleckHash > 0.62) {
          const glowAlpha = 0.45 + 0.35 * Math.sin(swayT * 2.2 + cell);
          ctx.fillStyle =
            fleckHash > 0.82
              ? `rgba(255, 93, 143, ${glowAlpha.toFixed(2)})`
              : `rgba(77, 227, 255, ${glowAlpha.toFixed(2)})`;
          const fx = side === 0 ? Math.max(6, rawW - 14) : rx + 10;
          ctx.fillRect(fx, y + 8, 3, 3);
          if (fleckHash > 0.76) {
            ctx.fillRect(fx + (side === 0 ? -5 : 5), y + 15, 2, 2);
          }
        }
      }
    }
    ctx.restore();
  }

  // 4) TRENCH FLOOR BASIN at 7,000m (and repeating abyssal rift floors every 5,000m in Marathon)
  const floorDepths = [7000];
  if (cameraDepth > 6200) {
    const k = Math.max(2, Math.floor((cameraDepth + 800) / 5000));
    for (let i = 2; i <= k + 1; i++) {
      floorDepths.push(i * 5000);
    }
  }

  for (const fd of floorDepths) {
    const fy = ey(fd + 160);
    if (fy < -180 || fy > height + 220) continue;
    ctx.save();
    // Deep-blue abyssal light pool (matching water-bg.webp)
    const pool = ctx.createRadialGradient(width * 0.5, fy - 70, 10, width * 0.5, fy - 30, Math.max(240, width * 0.42));
    pool.addColorStop(0, 'rgba(26, 86, 158, 0.32)');
    pool.addColorStop(0.55, 'rgba(10, 32, 68, 0.14)');
    pool.addColorStop(1, 'rgba(2, 5, 11, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, fy - 240, width, 320);

    // Pixel-stepped seabed floor contour
    ctx.fillStyle = '#030812';
    for (let x = 0; x <= width; x += 12) {
      const h = Math.round((14 * Math.sin(x * 0.012 + fd) + 6 * Math.cos(x * 0.038)) / 4) * 4;
      ctx.fillRect(x, fy + h, 13, 200);
    }
    // Abyssal benthic coral/frond silhouettes along basin edges
    ctx.fillStyle = '#0c2344';
    for (let x = 16; x < width - 16; x += 28) {
      const edgeFactor = Math.abs(x / width - 0.5) * 2;
      if (edgeFactor < 0.28) continue;
      const fh = Math.round(14 + edgeFactor * 34 + (Math.sin(x * 0.17 + fd) * 8));
      const h = Math.round((14 * Math.sin(x * 0.012 + fd) + 6 * Math.cos(x * 0.038)) / 4) * 4;
      ctx.fillRect(x, fy + h - fh, 4, fh);
      ctx.fillRect(x - 4, fy + h - Math.round(fh * 0.65), 12, 4);
      ctx.fillRect(x + 2, fy + h - Math.round(fh * 0.35), 8, 4);
    }
    ctx.restore();
  }
}

// ============================================================================
// DAILLIRK UPWARD SKY / STRATOSPHERE / AURORA / ORBIT WORLD
// ============================================================================

// Deterministic cloud field for the ascent: [altitude, xRatio, shape, scale, drift speed, alpha]
const SKY_CLOUD_FIELD: ReadonlyArray<readonly [number, number, number, number, number, number]> = (() => {
  const out: Array<readonly [number, number, number, number, number, number]> = [];
  let seed = 7;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // Scattered fair-weather cumulus 250m – 4,200m
  for (let alt = 250; alt < 4200; alt += 70 + r() * 90) {
    out.push([alt, r(), Math.floor(r() * 8), r() < 0.3 ? 1.25 : 1, 2 + r() * 6, 0.55 + r() * 0.4]);
  }
  // The cloud deck: a dense band the balloon punches through (1,250m – 1,750m)
  for (let alt = 1250; alt < 1750; alt += 22 + r() * 26) {
    out.push([alt, r(), Math.floor(r() * 8), 1.5, 1.5 + r() * 3, 0.8 + r() * 0.2]);
  }
  return out;
})();

const KITE_COLORS = ['#ff5d8f', '#ffd166', '#4de3ff', '#9bf27a'] as const;

export function drawDaillirkSkyWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cameraAltitude: number,
  ey: (alt: number) => number,
  time = 0,
  reducedMotion = false,
): void {
  const swayT = reducedMotion ? 0 : time;
  const px = width < 520 ? 3 : 4;
  const wrapW = width + 260;

  // 0) Dusk band glow (3,600m – 4,600m): a rose-gold horizon wash before space
  const duskMid = ey(4100);
  if (duskMid > -500 && duskMid < height + 500) {
    const g = ctx.createLinearGradient(0, duskMid - 420, 0, duskMid + 420);
    g.addColorStop(0, 'rgba(255,170,120,0)');
    g.addColorStop(0.5, 'rgba(255,170,140,.28)');
    g.addColorStop(1, 'rgba(255,170,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, duskMid - 420, width, 840);
  }

  // 1) Stars fade in above 4,200m
  if (cameraAltitude > 3800) {
    const starVis = Math.min(1, (cameraAltitude - 3800) / 1600);
    for (let i = 0; i < 90; i++) {
      const sx = ((Math.sin(i * 19.31) * 0.5 + 0.5) * width) | 0;
      const alt = 4200 + ((i * 397) % 4200);
      const sy = ey(alt);
      if (sy < -10 || sy > height + 10) continue;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(swayT * (1.2 + (i % 4) * 0.5) + i));
      const a = (starVis * tw).toFixed(2);
      ctx.fillStyle =
        i % 5 === 0 ? `rgba(255,209,102,${a})` : i % 3 === 0 ? `rgba(116,240,232,${a})` : `rgba(232,241,255,${a})`;
      const sz = i % 7 === 0 ? 3 : 2;
      ctx.fillRect(sx, Math.round(sy), sz, sz);
    }
  }

  // 2) Cirrus feathers (2,900m – 3,700m): long thin pixel streaks
  for (let i = 0; i < 9; i++) {
    const cy = ey(2900 + i * 95);
    if (cy < -20 || cy > height + 20) continue;
    const len = 140 + (i % 3) * 70;
    const cx = ((width * ((i * 0.37) % 1) + swayT * (10 + i)) % wrapW) - 130;
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    for (let k = 0; k < len; k += px * 2) {
      ctx.fillRect(Math.round(cx + k), Math.round(cy + Math.sin(k * 0.04 + i) * 3), px * 2, px);
    }
  }

  // 3) Cloud field (and the dense deck)
  for (let i = 0; i < SKY_CLOUD_FIELD.length; i++) {
    const [alt, xr, shape, scale, speed, alpha] = SKY_CLOUD_FIELD[i];
    const cy = ey(alt);
    if (cy < -110 || cy > height + 60) continue;
    const cx = ((width * xr + swayT * speed) % wrapW) - 130;
    const fade = alt > 3600 ? Math.max(0.15, 1 - (alt - 3600) / 900) : 1;
    drawPixelCloud(ctx, cx, cy, shape, Math.max(2, Math.round(px * scale)), alpha * fade);
  }

  // 4) Kites tugging on strings just above the meadow (120m – 320m)
  for (let i = 0; i < 3; i++) {
    const ky = ey(150 + i * 70) + Math.sin(swayT * 1.3 + i) * 8;
    if (ky < -40 || ky > height + 40) continue;
    const kx = width * (0.55 + i * 0.16) + Math.sin(swayT * 0.8 + i * 2) * 16;
    ctx.fillStyle = KITE_COLORS[i % KITE_COLORS.length];
    for (let r = 0; r < 5; r++) {
      const w = (r < 3 ? r : 4 - r) * 2 + 1;
      ctx.fillRect(Math.round(kx - (w * px) / 2), Math.round(ky + r * px), w * px, px);
    }
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    for (let t = 0; t < 7; t++) {
      ctx.fillRect(Math.round(kx + Math.sin(swayT * 3 + t) * 4), Math.round(ky + 5 * px + t * px * 2), px, px);
    }
  }

  // 5) Swallows in a loose V at 500m
  const vY = ey(520);
  if (vY > -60 && vY < height + 60) {
    ctx.strokeStyle = 'rgba(40,52,84,.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const leadX = ((swayT * 38) % (width + 300)) - 150;
    for (let i = 0; i < 7; i++) {
      const row = Math.ceil(i / 2);
      const side = i % 2 === 0 ? 1 : -1;
      const bx = leadX - row * 18;
      const by = vY + side * row * 12;
      const flap = Math.sin(swayT * 7 + i) * 3;
      ctx.moveTo(bx - 7, by - flap);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 7, by - flap);
    }
    ctx.stroke();
  }

  // 6) Jetliner with a growing contrail at 2,500m
  const jetY = ey(2500);
  if (jetY > -60 && jetY < height + 60) {
    const jx = ((swayT * 70) % (width + 500)) - 250;
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let k = 0; k < 220; k += px) {
      const spread = Math.min(3, k / 70);
      ctx.fillRect(Math.round(jx - 24 - k), Math.round(jetY - spread), px, Math.max(px, Math.round(spread * 2)));
    }
    ctx.fillStyle = '#e9eef8';
    ctx.fillRect(Math.round(jx - 22), Math.round(jetY - 2), 30, 5);
    ctx.fillRect(Math.round(jx - 10), Math.round(jetY - 8), 6, 14);
    ctx.fillRect(Math.round(jx - 22), Math.round(jetY - 7), 4, 6);
    ctx.fillStyle = '#4de3ff';
    ctx.fillRect(Math.round(jx + 4), Math.round(jetY - 1), 3, 2);
  }

  // 7) A neighbour balloon drifting by the cloud deck (900m)
  const balY = ey(940);
  if (balY > -90 && balY < height + 90) {
    const stamp = buildPixelStamp(
      'balloon',
      BALLOON_GRID,
      { o: '#22142e', R: '#ff5d8f', Y: '#ffd166', O: '#ff9f43', B: '#4de3ff', K: '#593b25' },
      3,
    );
    if (stamp) {
      const bx = width * 0.78 + Math.sin(swayT * 0.28) * 28;
      ctx.drawImage(stamp, Math.round(bx), Math.round(balY + Math.sin(swayT * 1.1) * 6));
    }
  }

  // 8) Aurora curtains (5,400m – 6,600m)
  const aurBot = ey(5400);
  const aurTop = ey(6600);
  if (aurTop < height + 120 && aurBot > -120) {
    const stepW = 14;
    for (let x = 0; x < width; x += stepW) {
      const wave = Math.sin(x * 0.014 + swayT * 0.9) * 38 + Math.cos(x * 0.029 - swayT * 0.6) * 20;
      const ay = ey(6000 + wave * 3.5);
      if (ay < -160 || ay > height + 160) continue;
      const colH = 110 + Math.round(Math.sin(x * 0.02 + swayT) * 32);
      const alpha = 0.09 + 0.07 * Math.sin(x * 0.03 + swayT * 1.5);
      ctx.fillStyle =
        Math.floor(x / stepW) % 3 === 0 ? `rgba(255,93,143,${alpha.toFixed(3)})` : `rgba(77,227,255,${alpha.toFixed(3)})`;
      ctx.fillRect(x, Math.round(ay - colH / 2), stepW - 2, colH);
    }
  }

  // 9) Satellite in low orbit (6,800m)
  const satY = ey(6800);
  if (satY > -80 && satY < height + 80) {
    const sat = buildPixelStamp(
      'satellite',
      SATELLITE_GRID,
      { o: '#1b3050', B: '#3468ad', S: '#4de3ff', C: '#c8daf5', G: '#ffd166' },
      3,
    );
    if (sat) {
      const sx = ((swayT * 28 + 80) % (width + 160)) - 80;
      ctx.drawImage(sat, Math.round(sx), Math.round(satY + Math.sin(swayT) * 8));
    }
  }
}

// ---------------------------------------------------------------------------
// DAILLIRK launch meadow: an original morning landscape the balloon lifts off from.
// Everything static (far ridge, hills, meadow, soil) is baked once per width into a
// single offscreen canvas; per frame we only blit it and animate the small bits.
// ---------------------------------------------------------------------------

const MEADOW_ABOVE = 190; // px of hills drawn above the ground line
const MEADOW_BELOW = 760; // px of meadow + soil drawn below the ground line
const meadowStampCache = new Map<string, HTMLCanvasElement>();

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildMeadowStamp(width: number, px: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${width}:${px}`;
  const hit = meadowStampCache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = MEADOW_ABOVE + MEADOW_BELOW;
  const c = canvas.getContext('2d');
  if (!c) return null;
  c.imageSmoothingEnabled = false;
  const g0 = MEADOW_ABOVE; // ground line inside the stamp
  const rnd = seeded(width * 31 + px);
  const snap = (v: number) => Math.round(v / px) * px;

  // Stepped ridge helper: fills from a pixel-snapped skyline down to `bottom`.
  const ridge = (color: string, base: number, amp: number, freq: number, phase: number, bottom: number) => {
    c.fillStyle = color;
    for (let x = 0; x < width; x += px) {
      const h =
        amp * (0.55 + 0.45 * Math.sin(x * freq + phase)) +
        amp * 0.35 * Math.sin(x * freq * 2.7 + phase * 1.9);
      const top = snap(base - Math.max(0, h));
      c.fillRect(x, top, px, bottom - top);
    }
  };

  // Far hazy mountains, then two rolling hill bands
  ridge('#9cc3e4', g0 - 40, 120, 0.0062, 1.3, g0 + 4);
  ridge('#b4d4ee', g0 - 30, 52, 0.011, 4.1, g0 + 4);
  ridge('#7dbb86', g0 - 6, 62, 0.0085, 2.2, g0 + 4);
  ridge('#5ea567', g0 + 2, 34, 0.014, 0.4, g0 + 8);

  // Distant cottage + barn silhouettes sitting on the mid hill
  const houseColor = '#4f7d63';
  for (const fx of [0.09, 0.61, 0.93]) {
    const hx = snap(width * fx);
    const hy = snap(g0 - 18 - 20 * Math.sin(hx * 0.014 + 0.4));
    c.fillStyle = houseColor;
    c.fillRect(hx, hy, px * 5, px * 3);
    c.fillRect(hx + px, hy - px, px * 3, px);
    c.fillRect(hx + px * 2, hy - px * 2, px, px);
    c.fillStyle = '#ffd166';
    c.fillRect(hx + px * 2, hy + px, px, px);
  }

  // Trees: round pixel canopies dotted along the near hill
  for (let i = 0; i < Math.max(6, Math.round(width / 120)); i++) {
    const tx = snap(rnd() * width);
    const ty = snap(g0 - 4 - rnd() * 22);
    c.fillStyle = '#3c6e45';
    c.fillRect(tx + px, ty, px, px * 3);
    c.fillStyle = i % 3 === 0 ? '#2f7a43' : '#3f8f4f';
    c.fillRect(tx - px, ty - px * 3, px * 5, px * 3);
    c.fillRect(tx, ty - px * 4, px * 3, px);
    c.fillStyle = '#6cc070';
    c.fillRect(tx, ty - px * 3, px, px);
  }

  // Meadow band with a bright grass edge
  c.fillStyle = '#4f9f57';
  c.fillRect(0, g0, width, 26);
  c.fillStyle = '#86d17a';
  c.fillRect(0, g0, width, px);
  for (let x = 0; x < width; x += px) {
    if (rnd() < 0.42) {
      c.fillStyle = rnd() < 0.5 ? '#86d17a' : '#6abd68';
      c.fillRect(x, g0 - px, px, px);
    }
  }
  // Wildflowers
  const flowerColors = ['#ff9ebb', '#ffd166', '#ffffff', '#c9a7ff'];
  for (let i = 0; i < width / 9; i++) {
    c.fillStyle = flowerColors[i % flowerColors.length];
    c.fillRect(snap(rnd() * width), snap(g0 + 4 + rnd() * 16), px, px);
  }

  // Soil strata fading into deep loam
  const soil = c.createLinearGradient(0, g0 + 26, 0, g0 + MEADOW_BELOW);
  soil.addColorStop(0, '#5b3d27');
  soil.addColorStop(0.18, '#47301f');
  soil.addColorStop(0.5, '#2d1f1a');
  soil.addColorStop(1, '#120d14');
  c.fillStyle = soil;
  c.fillRect(0, g0 + 26, width, MEADOW_BELOW - 26);
  c.fillStyle = '#6b4a30';
  for (let x = 0; x < width; x += px) {
    if (rnd() < 0.5) c.fillRect(x, g0 + 26, px, px);
  }
  // Pebbles, roots and the odd buried treasure
  for (let i = 0; i < width / 7; i++) {
    const sx = snap(rnd() * width);
    const sy = snap(g0 + 40 + rnd() * (MEADOW_BELOW - 80));
    const depthFade = 1 - (sy - g0) / MEADOW_BELOW;
    c.fillStyle = `rgba(150,120,95,${(0.15 + 0.35 * depthFade).toFixed(2)})`;
    c.fillRect(sx, sy, px * (rnd() < 0.3 ? 2 : 1), px);
  }
  c.fillStyle = 'rgba(120,84,52,.55)';
  for (let i = 0; i < width / 140; i++) {
    let rx = snap(rnd() * width);
    let ry = g0 + 28;
    for (let s = 0; s < 9; s++) {
      c.fillRect(rx, ry, px, px * 2);
      ry += px * 2;
      rx += px * (rnd() < 0.5 ? -1 : 1);
    }
  }

  meadowStampCache.set(key, canvas);
  return canvas;
}

/** Draw the Daillirk launch field around the ground line `groundY` (screen px). */
export function drawDaillirkLaunchField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  time: number,
  reducedMotion = false,
): void {
  if (groundY - MEADOW_ABOVE - 420 > height || groundY + MEADOW_BELOW < 0) return;
  const t = reducedMotion ? 0 : time;
  const px = width < 520 ? 3 : 4;

  // Warm sunrise haze hugging the horizon
  const hazeTop = groundY - 420;
  const haze = ctx.createLinearGradient(0, hazeTop, 0, groundY);
  haze.addColorStop(0, 'rgba(255,236,210,0)');
  haze.addColorStop(0.65, 'rgba(255,226,196,.35)');
  haze.addColorStop(1, 'rgba(255,214,176,.7)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, hazeTop, width, groundY - hazeTop);

  // Morning sun low over the hills
  const sunY = Math.round(groundY - (width < 520 ? 230 : 280));
  if (sunY > -80 && sunY < height + 80) drawSteppedPixelSun(ctx, Math.round(width * 0.8), sunY, px, t);

  // Low drifting clouds
  const wrapW = width + 240;
  for (let i = 0; i < 4; i++) {
    const cx = ((width * (0.08 + i * 0.27) + t * (3 + i * 1.6)) % wrapW) - 120;
    const cy = groundY - 120 - i * 62 - (i % 2) * 24;
    if (cy > height || cy < -80) continue;
    drawPixelCloud(ctx, cx, cy, i % CLOUD_SHAPES.length, Math.max(2, px - (i % 2)), 0.9 - i * 0.12);
  }

  const stamp = buildMeadowStamp(Math.ceil(width), px);
  if (stamp) {
    const prev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(stamp, 0, Math.round(groundY - MEADOW_ABOVE));
    ctx.imageSmoothingEnabled = prev;
  }
  if (groundY + MEADOW_BELOW < height) {
    ctx.fillStyle = '#120d14';
    ctx.fillRect(0, groundY + MEADOW_BELOW, width, height - groundY - MEADOW_BELOW);
  }

  // Windmill with turning sails on the left hill
  const wx = Math.round(width * 0.14);
  const wy = Math.round(groundY - 54);
  ctx.fillStyle = '#e9dcc6';
  ctx.fillRect(wx - px, wy, px * 3, 52);
  ctx.fillStyle = '#b5523b';
  ctx.fillRect(wx - px * 2, wy - px, px * 5, px * 2);
  ctx.save();
  ctx.translate(wx + px / 2, wy);
  ctx.rotate(t * 0.9);
  ctx.fillStyle = '#f4efe6';
  for (let b = 0; b < 4; b++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillRect(-px / 2, 0, px, 30);
    ctx.fillRect(px / 2, 8, px, 20);
  }
  ctx.restore();

  // Launch pad: plank deck, windsock pole and a tether post
  const padX = Math.round(width * (width < 520 ? 0.24 : 0.27));
  ctx.fillStyle = '#8a5a35';
  ctx.fillRect(padX - 34, groundY - px * 2, 68, px * 2);
  ctx.fillStyle = '#5e3c24';
  ctx.fillRect(padX - 30, groundY, px, px * 2);
  ctx.fillRect(padX + 26, groundY, px, px * 2);
  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(padX + 46, groundY - 62, 2, 62);
  const sockLen = 22 + (reducedMotion ? 0 : 3 * Math.sin(t * 2.3));
  for (let s = 0; s < 4; s++) {
    ctx.fillStyle = s % 2 === 0 ? '#ff5d8f' : '#ffffff';
    const segW = sockLen / 4;
    const droop = reducedMotion ? 0 : Math.sin(t * 3 + s) * 1.5;
    ctx.fillRect(padX + 48 + s * segW, groundY - 62 + s * 1.2 + droop, Math.ceil(segW), 6 - s);
  }
}

// Player balloon worn by the mascot buddy in Daillirk: an original striped envelope.
const PLAYER_BALLOON_GRID: PixelGrid = [
  '......oooooo......',
  '....ooRRYYBBoo....',
  '...oRRRYYYBBBBo...',
  '..oRRRRYYYBBBBBo..',
  '.oRRRRRYYYBBBBBBo.',
  '.oRWRRRYYYBBBBBBo.',
  'oRWWRRRYYYBBBBBBBo',
  'oRWRRRRYYYBBBBBBBo',
  'oRRRRRRYYYBBBBBBBo',
  'oRRRRRRYYYBBBBBBBo',
  '.oRRRRRYYYBBBBBBo.',
  '.oRRRRRYYYBBBBBBo.',
  '..oRRRRYYYBBBBBo..',
  '...oRRRYYYBBBBo...',
  '....oRRYYYBBBo....',
  '.....oRYYYBBo.....',
  '......oYYYBo......',
  '.......oKKo.......',
  '......k....k......',
  '.....k......k.....',
  '....k........k....',
];

let playerBalloonUrl: string | null = null;

/** Data URL for the Daillirk player balloon (built once). */
export function getPlayerBalloonSprite(): string {
  if (playerBalloonUrl) return playerBalloonUrl;
  const stamp = buildPixelStamp(
    'player-balloon',
    PLAYER_BALLOON_GRID,
    { o: '#2a1830', R: '#ff5d8f', Y: '#ffd166', B: '#4de3ff', W: '#ffe3ee', K: '#ff9f43', k: '#c9b8a0' },
    4,
  );
  playerBalloonUrl = stamp ? stamp.toDataURL('image/png') : '';
  return playerBalloonUrl;
}
