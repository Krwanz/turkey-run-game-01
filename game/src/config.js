// Gobble Dash — tuning, stages and palette. One job: every number the game
// balances on lives here, so tuning never hides inside gameplay code.
export const VIEW = { width: 960, height: 540, groundY: 452 };

export const TUNING = {
  gravity: 2600,
  jumpVelocity: 980,
  doubleJumpVelocity: 840,
  baseSpeed: 300,
  sprintSpeed: 430,
  sprintDrain: 26,
  sprintRegen: 14,
  stumbleSlow: 0.55,
  stumbleTime: 0.55,
  hideTime: 2.2,
  farmerCatchGap: 26,
  farmerStartGap: 150,
  goalDistance: 1000,
  maxLives: 3,
};

export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 350,
    sky: ['#f7c873', '#e88f4d'],
    ground: '#8a5a2b',
    grass: '#7fae4c',
    accent: '#c96f2e',
    note: 'Dodge the fences — the farmer is right behind you!',
  },
  {
    name: 'The Barn',
    from: 350,
    to: 700,
    sky: ['#e8a35c', '#a34d2d'],
    ground: '#6b4423',
    grass: '#8f7a3a',
    accent: '#7a3b1e',
    note: 'Haystacks! Crouch inside one to hide from the farmer.',
  },
  {
    name: 'The Kitchen',
    from: 700,
    to: 1000,
    sky: ['#d97b4f', '#7e2f26'],
    ground: '#5d3a28',
    grass: '#a8542f',
    accent: '#c33d21',
    note: 'The oven is hot and the knives are falling. Run for the woods!',
  },
];

export const PALETTE = {
  turkeyBody: '#8a5a33',
  turkeyWing: '#6e4525',
  turkeyHead: '#d97b4f',
  turkeyBeak: '#f2b705',
  turkeyWattle: '#c0392b',
  feather: ['#c0392b', '#e67e22', '#f2b705', '#7fae4c', '#8e44ad'],
  farmerShirt: '#3b6ea5',
  farmerOveralls: '#2c4a6e',
  farmerHat: '#e8d27a',
  farmerSkin: '#e8b88a',
  corn: '#f2c200',
  knife: '#dfe6ea',
  oven: '#4a4a52',
  flame: ['#ffdd55', '#ff9933', '#ff5522'],
  hud: '#fff7e6',
  danger: '#ff4433',
};

export const SCORE = { corn: 50, feather: 150, metre: 1, hideBonus: 75, stageBonus: 200 };

export const OBSTACLES = {
  fence: { width: 46, height: 64, kind: 'fence' },
  bale: { width: 58, height: 52, kind: 'bale' },
  pumpkin: { width: 44, height: 40, kind: 'pumpkin' },
  knife: { width: 26, height: 70, kind: 'knife' },
  oven: { width: 90, height: 110, kind: 'oven' },
};

export function stageFor(distance) {
  for (const stage of STAGES) if (distance < stage.to) return stage;
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) if (distance < STAGES[i].to) return i;
  return STAGES.length - 1;
}
