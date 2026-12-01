// Sunpatch Garden — tuning and content: the canvas size, the crops, the seasons, the tools.
// One place holds every number the rules use, so balancing never means hunting through the code.

export const VIEW = { width: 1280, height: 720 };
export const GARDEN = { cols: 4, rows: 4, x: 208, y: 72, plot: 192, plotH: 133, gap: 12 };
export const LEFT_PANEL = { x: 0, y: 64, width: 196 };
export const RIGHT_PANEL = { x: 1024, y: 64, width: 256 };
export const BOTTOM_BAR = { y: 648, height: 72 };
// Right-panel layout, shared by the renderer and the input hit-testing.
export const TOOL_Y = 96;
export const TOOL_H = 44;
export const SEED_Y = 330;
export const SEED_H = 38;
export const BASKET_Y = 552;
export const SELL_Y = 600;

// A crop matures after `stages` watered days: stage 0 is the seed, the last stage is ready
// to pick. `yield` is how many of it one harvest puts in the basket; `sell` is its price each.
export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Dew Lettuce', cost: 3, stages: 2, yield: 2, sell: 4,
    season: 'Spring', leaf: '#8ed081', fruit: '#c9f2a8',
    blurb: 'Fast and thirsty — ready tomorrow.',
  },
  sunberry: {
    id: 'sunberry', name: 'Sunberry', cost: 4, stages: 3, yield: 3, sell: 6,
    season: 'Summer', leaf: '#4da34d', fruit: '#ff5a5a',
    blurb: 'Sweet red berries, three sunny days.',
  },
  carrot: {
    id: 'carrot', name: 'Moon Carrot', cost: 7, stages: 3, yield: 3, sell: 11,
    season: 'Winter', leaf: '#3f9e4d', fruit: '#ff8c2e',
    blurb: 'Hardy roots that love the cold.',
  },
  tomato: {
    id: 'tomato', name: 'Ember Tomato', cost: 9, stages: 4, yield: 3, sell: 14,
    season: 'Autumn', leaf: '#2f8f3a', fruit: '#e63b2e',
    blurb: 'Slow vines, heavy red fruit.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Star Pumpkin', cost: 14, stages: 5, yield: 2, sell: 26,
    season: 'Autumn', leaf: '#3c8a3c', fruit: '#ff9d1e',
    blurb: 'Five days of patience, worth a fortune.',
  },
};
export const CROP_ORDER = ['lettuce', 'sunberry', 'carrot', 'tomato', 'pumpkin'];

// Seven days a season, four seasons a year. The star crop of the season yields one
// extra fruit and sells for half as much again while its season lasts.
export const SEASONS = [
  { name: 'Spring', star: 'lettuce', sky: '#bfe3c0', tint: '#dff0d8' },
  { name: 'Summer', star: 'sunberry', sky: '#ffe9a8', tint: '#fff3c4' },
  { name: 'Autumn', star: 'tomato', sky: '#f7c98b', tint: '#fdeecd' },
  { name: 'Winter', star: 'carrot', sky: '#cdd9e8', tint: '#e4ecf5' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: '☀', rain: false },
  cloudy: { name: 'Cloudy', icon: '☁', rain: false },
  rainy: { name: 'Rainy', icon: '☂', rain: true },
};

// The tools on the belt, in belt order. Keys 1-4 select them.
export const TOOLS = [
  { id: 'seed', name: 'Seeds', key: '1', hint: 'Plant the chosen seed' },
  { id: 'water', name: 'Watering Can', key: '2', hint: 'Water a bed — crops only grow when wet' },
  { id: 'harvest', name: 'Harvest Basket', key: '3', hint: 'Pick a ripe crop' },
  { id: 'shovel', name: 'Shovel', key: '4', hint: 'Clear a bed' },
];

export const START_COINS = 40;
export const START_SEEDS = { lettuce: 4, sunberry: 3, carrot: 2, tomato: 2, pumpkin: 1 };
export const GOAL_COINS = 200;
export const GOAL_DEADLINE_DAY = 21;
export const MAX_MOISTURE = 2;
export const DRY_DAYS_TO_WILT = 2;
