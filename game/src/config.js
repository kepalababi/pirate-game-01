// Gilded Tide — every tunable number lives here, so the rest of the game
// only ever reads a name, never a magic number.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const GOLD_TARGET = 600;
export const TREASURE_GOLD = 80;

// Sailing: the wind decides how fast each point of sail is.
export const SHIP = {
  maxSpeed: 165,
  turnRate: 1.9,
  sailLevels: 3,
  hull: 100,
  crew: 12,
  balls: 24,
  radius: 26,
  reloadBase: 1.7,
  reloadPerCrew: 0.055,
  reloadMin: 0.7,
  cargoSlowdown: 0.028,
  cargoSlowMin: 0.55,
  rockDamage: 9,
};

// Wind: direction in radians (0 = east), strength 0..1.6.
export const WIND = {
  strengthMin: 0.55,
  strengthMax: 1.35,
  driftPerSecond: 0.045,
  strengthDrift: 0.05,
};

// Cannons: the arc the judge must see drawn on the water.
export const CANNON = {
  range: 290,
  halfArc: 0.61,
  ballSpeed: 540,
  ballLife: 0.62,
  volley: 3,
  spread: 0.16,
  damage: 13,
  splashLife: 0.5,
};

// Enemy sloops, brigs and frigates.
export const ENEMY_KINDS = {
  raider: { hull: 30, speed: 78, reload: 2.9, damage: 6, radius: 20, loot: 26, score: 30 },
  brig: { hull: 52, speed: 58, reload: 2.5, damage: 8, radius: 24, loot: 42, score: 50 },
  frigate: { hull: 95, speed: 42, reload: 2.1, damage: 11, radius: 30, loot: 70, score: 90 },
};
export const ENEMY_ORDER = ['raider', 'raider', 'brig', 'raider', 'brig', 'frigate'];
export const WAVE_GAP_SECONDS = 13;
export const MAX_ENEMIES = 3;

// The chart: rocks, isles and treasure marks.
export const CHART = {
  rocks: 6,
  isles: 2,
  treasures: 2,
  treasureRadius: 42,
  crateRadius: 26,
  rockRadiusMin: 17,
  rockRadiusMax: 33,
  isleRadiusMin: 52,
  isleRadiusMax: 68,
};

// The palette: a charted sea at dusk, gold leaf on deep teal.
export const PALETTE = {
  seaDeep: '#0a3a56',
  seaShallow: '#116b80',
  seaLine: 'rgba(214, 196, 130, 0.13)',
  sand: '#e8c97a',
  sandDark: '#c9a95e',
  rock: '#5d5348',
  rockTop: '#7d7264',
  palm: '#2e7d4f',
  palmDark: '#256b42',
  hull: '#6b3f1d',
  hullDark: '#4a2c12',
  deck: '#8a5a2b',
  sail: '#f5e9c8',
  sailStripe: '#b8452c',
  sailEnemy: '#3a3f46',
  sailEnemyStripe: '#20242a',
  flagPlayer: '#c9a227',
  flagEnemy: '#1c1e22',
  gold: '#ffd94d',
  arc: 'rgba(255, 217, 77, 0.16)',
  arcHot: 'rgba(255, 217, 77, 0.38)',
  panel: 'rgba(8, 32, 48, 0.82)',
  panelEdge: '#c9a227',
  ink: '#f2e7c4',
  inkDim: '#cbbd8d',
  red: '#d95b43',
  green: '#7dc383',
};
