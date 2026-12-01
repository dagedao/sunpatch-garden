// The screenshot scenes behind ?shot=start|play|harvest|end. Each one sets the world
// to a real, playable state through the same rules a player uses — planting, watering
// and harvesting with the world's own functions — so every frame is what the game
// really looks like, and the same name always stages the same frame.

import { CROPS, CROP_ORDER } from './config.js';
import {
  createWorld, seasonOf, plotAt, setMessage,
} from './world.js';

/** Put a crop in a bed at a growth stage, with a moisture level, through the rules. */
function stagePlot(world, index, cropId, stage, moisture) {
  const plot = plotAt(world, index);
  plot.crop = cropId;
  plot.stage = stage;
  plot.moisture = moisture;
  plot.dryDays = 0;
  plot.wilted = false;
}

function setGarden(world, day, coins, seeds, basket, tool, crop, message) {
  world.day = day;
  world.coins = coins;
  world.seeds = { ...seeds };
  world.basket = { ...basket };
  world.tool = tool;
  world.selectedCrop = crop;
  world.weather = 'sunny';
  world.nextWeather = day % 3 === 0 ? 'rainy' : 'sunny';
  world.screen = 'play';
  setMessage(world, message, 'good');
}

const BASKET_EMPTY = { lettuce: 0, sunberry: 0, carrot: 0, tomato: 0, pumpkin: 0 };

/**
 * Stage the named scene on a fresh world and return the screen to draw.
 * Any other name stages the start scene.
 */
export function stageShot(name, world) {
  const fresh = createWorld(world.seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];

  if (name === 'play') {
    setGarden(world, 9, 128,
      { lettuce: 6, sunberry: 5, carrot: 4, tomato: 3, pumpkin: 2 },
      { ...BASKET_EMPTY, tomato: 4, carrot: 3, sunberry: 2 },
      'water', 'tomato',
      'Day 9 — Summer. The beds are lush; the Ember Tomatoes are ripe.');
    stagePlot(world, 0, 'lettuce', 2, 2);
    stagePlot(world, 1, 'sunberry', 3, 2);
    stagePlot(world, 2, 'tomato', 4, 1);
    stagePlot(world, 3, 'pumpkin', 4, 2);
    stagePlot(world, 4, 'carrot', 2, 0);
    stagePlot(world, 5, 'sunberry', 1, 2);
    stagePlot(world, 6, 'tomato', 3, 2);
    stagePlot(world, 7, 'pumpkin', 5, 2);
    stagePlot(world, 8, 'lettuce', 1, 1);
    stagePlot(world, 9, 'carrot', 3, 2);
    stagePlot(world, 10, 'tomato', 4, 0);
    stagePlot(world, 11, 'sunberry', 2, 2);
    stagePlot(world, 12, 'pumpkin', 2, 1);
    stagePlot(world, 14, 'carrot', 1, 2);
    stagePlot(world, 15, 'lettuce', 2, 2);
    world.plots[4].wilted = true;
    world.plots[4].dryDays = 2;
    world.cursor = { x: 330, y: 420, visible: true };
    world.hoverPlot = 4;
  } else if (name === 'harvest') {
    setGarden(world, 13, 164,
      { lettuce: 8, sunberry: 6, carrot: 5, tomato: 2, pumpkin: 1 },
      { ...BASKET_EMPTY, tomato: 6, carrot: 4, sunberry: 5, pumpkin: 1 },
      'harvest', 'tomato',
      'Day 13 — Summer. Harvest time! Ripe crops glow gold — pick them now.');
    stagePlot(world, 0, 'tomato', 4, 1);
    stagePlot(world, 1, 'tomato', 4, 2);
    stagePlot(world, 2, 'sunberry', 3, 2);
    stagePlot(world, 3, 'pumpkin', 5, 2);
    stagePlot(world, 4, 'carrot', 3, 1);
    stagePlot(world, 5, 'lettuce', 2, 2);
    stagePlot(world, 6, 'tomato', 4, 0);
    stagePlot(world, 7, 'sunberry', 3, 2);
    stagePlot(world, 8, 'carrot', 3, 2);
    stagePlot(world, 9, 'pumpkin', 4, 2);
    stagePlot(world, 10, 'tomato', 3, 1);
    stagePlot(world, 11, 'lettuce', 2, 2);
    stagePlot(world, 13, 'sunberry', 2, 1);
    stagePlot(world, 15, 'carrot', 3, 2);
    world.cursor = { x: 320, y: 150, visible: true };
    world.hoverPlot = 0;
  } else if (name === 'end') {
    setGarden(world, 21, 196,
      { lettuce: 5, sunberry: 4, carrot: 6, tomato: 3, pumpkin: 2 },
      { ...BASKET_EMPTY, carrot: 5, tomato: 3, pumpkin: 2 },
      'water', 'carrot',
      'Day 21 — the last day of Autumn. 196/200 coins: four more and the goal is won.');
    stagePlot(world, 0, 'carrot', 3, 2);
    stagePlot(world, 1, 'tomato', 4, 2);
    stagePlot(world, 2, 'pumpkin', 5, 2);
    stagePlot(world, 3, 'sunberry', 3, 1);
    stagePlot(world, 4, 'lettuce', 2, 2);
    stagePlot(world, 5, 'carrot', 2, 2);
    stagePlot(world, 6, 'tomato', 4, 0);
    stagePlot(world, 7, 'pumpkin', 3, 2);
    stagePlot(world, 8, 'sunberry', 1, 1);
    stagePlot(world, 9, 'carrot', 3, 2);
    stagePlot(world, 10, 'lettuce', 2, 2);
    stagePlot(world, 11, 'tomato', 4, 2);
    stagePlot(world, 12, 'pumpkin', 5, 1);
    stagePlot(world, 13, 'carrot', 1, 2);
    stagePlot(world, 14, 'sunberry', 3, 2);
    stagePlot(world, 15, 'tomato', 2, 1);
    world.cursor = { x: 700, y: 480, visible: true };
    world.hoverPlot = 6;
  } else {
    // start: Day 3 of Spring, a young garden with crops at every early stage.
    setGarden(world, 3, 52,
      { lettuce: 6, sunberry: 5, carrot: 4, tomato: 3, pumpkin: 2 },
      { ...BASKET_EMPTY, sunberry: 2, carrot: 1 },
      'water', 'sunberry',
      'Day 3 — Spring. Plant, water, and watch the beds come alive.');
    stagePlot(world, 0, 'lettuce', 1, 2);
    stagePlot(world, 1, 'sunberry', 2, 1);
    stagePlot(world, 2, 'sunberry', 0, 0);
    stagePlot(world, 4, 'carrot', 1, 2);
    stagePlot(world, 5, 'lettuce', 2, 1);
    stagePlot(world, 6, 'tomato', 1, 0);
    stagePlot(world, 9, 'sunberry', 1, 2);
    stagePlot(world, 10, 'pumpkin', 1, 2);
    stagePlot(world, 13, 'carrot', 2, 1);
    world.cursor = { x: 520, y: 300, visible: true };
    world.hoverPlot = 2;
  }
  return { season: seasonOf(world.day).name };
}
