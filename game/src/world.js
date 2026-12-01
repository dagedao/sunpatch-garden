// The garden's state and rules: plots, crops, water, days, seasons, weather, the
// seed and harvest inventories, coins and the season goal. No drawing here.

import {
  CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, SEASON_COUNT, WEATHERS,
  START_COINS, START_SEEDS, GOAL_COINS, GOAL_DEADLINE_DAY,
  MAX_MOISTURE, DRY_DAYS_TO_WILT, GARDEN,
} from './config.js';
import { daySeed, makeRandom } from './random.js';

export const PLOT_COUNT = GARDEN.cols * GARDEN.rows;

export function seasonOf(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  return { index, ...SEASONS[index] };
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** The weather of a day is fixed by its day number, so a day always replays the same. */
export function weatherOf(day) {
  const rng = makeRandom(daySeed(day));
  const roll = rng();
  if (roll < 0.22) return 'rainy';
  if (roll < 0.5) return 'cloudy';
  return 'sunny';
}

/** A star crop yields one extra fruit and sells for half as much again in its season. */
export function isStarCrop(cropId, day) {
  return CROPS[cropId].season === seasonOf(day).name;
}

export function sellPrice(cropId, day) {
  const base = CROPS[cropId].sell;
  return isStarCrop(cropId, day) ? Math.round(base * 1.5) : base;
}

export function harvestYield(cropId, day) {
  return CROPS[cropId].yield + (isStarCrop(cropId, day) ? 1 : 0);
}

function emptyPlot() {
  return { crop: null, stage: 0, moisture: 0, dryDays: 0, wilted: false, justGrew: false };
}

export function createWorld(seed = 20261202) {
  const world = {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {},
    plots: [],
    tool: 'water',
    selectedCrop: 'sunberry',
    weather: weatherOf(1),
    nextWeather: weatherOf(2),
    screen: 'play',
    message: 'Welcome to Sunpatch Garden — plant a seed, water it, and watch it grow.',
    messageKind: 'info',
    goalReached: false,
    goalAnnounced: false,
    daySummary: null,
    cursor: { x: -100, y: -100, visible: false },
    hoverPlot: -1,
    muted: false,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
  };
  for (let i = 0; i < PLOT_COUNT; i += 1) world.plots.push(emptyPlot());
  for (const id of CROP_ORDER) world.basket[id] = 0;
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
}

export function plotAt(world, index) {
  return world.plots[index];
}

export function plotRect(index) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plot + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gap),
    w: GARDEN.plot,
    h: GARDEN.plotH,
  };
}

export function plotIndexAt(world, x, y) {
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function setMessage(world, text, kind = 'info') {
  world.message = text;
  world.messageKind = kind;
}

function cropName(id) {
  return CROPS[id].name;
}

/** Plant the selected seed in an empty bed. Returns true when it took. */
export function plantSeed(world, index) {
  const plot = plotAt(world, index);
  const crop = CROPS[world.selectedCrop];
  if (plot.crop !== null) { setMessage(world, 'That bed is already planted.', 'warn'); return false; }
  if (world.seeds[crop.id] <= 0) { setMessage(world, `No ${crop.name} seeds left — buy more from the seed shelf.`, 'warn'); return false; }
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.stage = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  world.stats.planted += 1;
  setMessage(world, `Planted ${crop.name} — water it so it can grow. ${crop.blurb}`, 'good');
  return true;
}

/** Pour the watering can on a bed. Returns true when the bed took water. */
export function waterPlot(world, index) {
  const plot = plotAt(world, index);
  if (plot.moisture >= MAX_MOISTURE) { setMessage(world, 'That bed is soaked already.', 'warn'); return false; }
  plot.moisture += 1;
  if (plot.wilted) {
    plot.wilted = false;
    plot.dryDays = 0;
    setMessage(world, 'The wilted plant perks up again — water saved it.', 'good');
  } else {
    setMessage(world, plot.crop ? `Watered the ${cropName(plot.crop)}.` : 'Watered the bare soil — ready for seeds.', 'good');
  }
  world.stats.watered += 1;
  return true;
}

/** Pick a ripe crop into the harvest basket. Returns the count picked, or 0. */
export function harvestPlot(world, index) {
  const plot = plotAt(world, index);
  if (plot.crop === null) { setMessage(world, 'Nothing grows in that bed yet.', 'warn'); return 0; }
  const crop = CROPS[plot.crop];
  if (plot.stage < crop.stages) {
    setMessage(world, `The ${crop.name} is not ripe yet — ${crop.stages - plot.stage} watered day(s) to go.`, 'warn');
    return 0;
  }
  const count = harvestYield(plot.crop, world.day);
  world.basket[plot.crop] += count;
  world.stats.harvested += count;
  const star = isStarCrop(plot.crop, world.day) ? ' Star crop bonus: +1 fruit!' : '';
  setMessage(world, `Harvested ${count} ${crop.name}.${star} Sell them from the basket.`, 'good');
  world.plots[index] = emptyPlot();
  world.plots[index].moisture = plot.moisture;
  return count;
}

/** Clear a bed back to bare soil. */
export function clearPlot(world, index) {
  const plot = plotAt(world, index);
  if (plot.crop === null && plot.moisture === 0) { setMessage(world, 'That bed is already bare.', 'warn'); return false; }
  world.plots[index] = emptyPlot();
  setMessage(world, 'Bed cleared — fresh soil, ready for planting.', 'good');
  return true;
}

/** Buy one seed packet of a crop with coins. */
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.cost) { setMessage(world, `Not enough coins for ${crop.name} seeds (${crop.cost} coins).`, 'warn'); return false; }
  world.coins -= crop.cost;
  world.seeds[cropId] += 1;
  setMessage(world, `Bought 1 ${crop.name} seed for ${crop.cost} coins.`, 'good');
  return true;
}

/** Sell everything in the harvest basket. Returns the coins earned. */
export function sellBasket(world) {
  let total = 0;
  let items = 0;
  for (const id of CROP_ORDER) {
    const count = world.basket[id];
    if (count > 0) {
      total += count * sellPrice(id, world.day);
      items += count;
      world.basket[id] = 0;
    }
  }
  if (total === 0) { setMessage(world, 'The basket is empty — harvest something ripe first.', 'warn'); return 0; }
  world.coins += total;
  world.stats.earned += total;
  setMessage(world, `Sold ${items} harvest for ${total} coins.`, 'good');
  checkGoal(world);
  return total;
}

function checkGoal(world) {
  if (!world.goalReached && world.coins >= GOAL_COINS && world.day <= GOAL_DEADLINE_DAY) {
    world.goalReached = true;
    world.goalAnnounced = true;
    world.screen = 'goal';
    setMessage(world, `Season goal reached — ${GOAL_COINS} coins before the end of Autumn!`, 'good');
  }
}

/** Run the night: crops grow when wet, soil dries, thirsty crops wilt, rain soaks all. */
export function endDay(world) {
  const season = seasonOf(world.day);
  const rainy = WEATHERS[world.nextWeather].rain;
  let grown = 0;
  let ready = 0;
  let wilted = 0;
  let frosted = 0;
  const frostNight = season.name === 'Winter' && !rainy && makeRandom(daySeed(world.day + 77))() < 0.3;
  for (const plot of world.plots) {
    plot.justGrew = false;
    if (rainy) plot.moisture = MAX_MOISTURE;
    if (plot.crop === null) {
      if (!rainy && plot.moisture > 0) plot.moisture -= 1;
      continue;
    }
    const crop = CROPS[plot.crop];
    if (plot.moisture > 0) {
      plot.dryDays = 0;
      if (!(frostNight && plot.moisture < MAX_MOISTURE)) {
        if (plot.stage < crop.stages) {
          plot.stage += 1;
          plot.justGrew = true;
          grown += 1;
        }
      } else {
        frosted += 1;
      }
      plot.moisture -= 1;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= DRY_DAYS_TO_WILT && !plot.wilted) {
        plot.wilted = true;
        wilted += 1;
      }
    }
    if (plot.stage >= crop.stages) ready += 1;
  }
  world.day += 1;
  world.weather = world.nextWeather;
  world.nextWeather = weatherOf(world.day + 1);
  const nextSeason = seasonOf(world.day);
  const summary = {
    day: world.day,
    season: nextSeason.name,
    weather: WEATHERS[world.weather].name,
    grown, ready, wilted, frosted,
    rainy: WEATHERS[world.weather].rain,
    seasonChanged: nextSeason.name !== season.name,
  };
  world.daySummary = summary;
  world.screen = 'summary';
  const bits = [];
  if (grown > 0) bits.push(`${grown} plant(s) grew`);
  if (ready > 0) bits.push(`${ready} ready to pick`);
  if (wilted > 0) bits.push(`${wilted} wilted from thirst`);
  if (frosted > 0) bits.push(`${frosted} nipped by frost`);
  if (rainy) bits.push('rain soaked every bed');
  setMessage(world, bits.length > 0 ? `Night passed: ${bits.join(' · ')}.` : 'A quiet night — nothing changed in the garden.', 'info');
  return summary;
}

export function beginDay(world) {
  world.screen = 'play';
  world.daySummary = null;
  if (world.goalAnnounced) world.goalAnnounced = false;
  setMessage(world, `Day ${world.day} — ${seasonOf(world.day).name}. ${WEATHERS[world.weather].name} today.`, 'info');
}

export function basketCount(world) {
  return CROP_ORDER.reduce((sum, id) => sum + world.basket[id], 0);
}

export function readyCount(world) {
  return world.plots.filter((p) => p.crop !== null && p.stage >= CROPS[p.crop].stages).length;
}

export function goalProgress(world) {
  return Math.min(1, world.coins / GOAL_COINS);
}
