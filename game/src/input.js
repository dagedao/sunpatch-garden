// Mouse and keyboard: picking tools and seed packets, working the beds, ending the
// day. All hits are tested in the game's own 1280x720 space, after the canvas scale.

import { CROP_ORDER, CROPS, TOOLS, GARDEN, RIGHT_PANEL, BOTTOM_BAR, TOOL_Y, TOOL_H, SEED_Y, SEED_H, SELL_Y } from './config.js';
import {
  plotIndexAt, plantSeed, waterPlot, harvestPlot, clearPlot,
  buySeed, sellBasket, endDay, beginDay,
} from './world.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

export function toolRect(index) {
  return {
    x: RIGHT_PANEL.x + 12,
    y: TOOL_Y + index * (TOOL_H + 8),
    w: RIGHT_PANEL.width - 24,
    h: TOOL_H,
  };
}

export function seedRect(index) {
  return {
    x: RIGHT_PANEL.x + 12,
    y: SEED_Y + index * (SEED_H + 6),
    w: RIGHT_PANEL.width - 24,
    h: SEED_H,
  };
}

export function sellRect() {
  return { x: RIGHT_PANEL.x + 12, y: SELL_Y, w: RIGHT_PANEL.width - 24, h: 40 };
}

export function endDayRect() {
  return { x: 1064, y: BOTTOM_BAR.y + 14, w: 196, h: 44 };
}

export function summaryButtonRect() {
  return { x: 540, y: 470, w: 200, h: 48 };
}

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function useToolOnPlot(world, index) {
  ensureAudio();
  if (world.tool === 'seed') {
    if (plantSeed(world, index)) sfx.plant();
    else sfx.error();
  } else if (world.tool === 'water') {
    if (waterPlot(world, index)) sfx.water();
    else sfx.error();
  } else if (world.tool === 'harvest') {
    if (harvestPlot(world, index) > 0) sfx.harvest();
    else sfx.error();
  } else if (world.tool === 'shovel') {
    if (clearPlot(world, index)) sfx.shovel();
    else sfx.error();
  }
}

function handleClick(world, x, y) {
  ensureAudio();
  if (world.screen === 'summary') {
    if (inside(summaryButtonRect(), x, y)) { sfx.day(); beginDay(world); }
    return;
  }
  if (world.screen === 'goal') {
    world.screen = 'play';
    sfx.goal();
    return;
  }
  if (inside(endDayRect(), x, y)) {
    sfx.day();
    endDay(world);
    return;
  }
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (inside(toolRect(i), x, y)) {
      world.tool = TOOLS[i].id;
      sfx.click();
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inside(seedRect(i), x, y)) {
      const id = CROP_ORDER[i];
      if (world.selectedCrop === id) {
        if (buySeed(world, id)) sfx.coin();
        else sfx.error();
      } else {
        world.selectedCrop = id;
        world.tool = 'seed';
        sfx.click();
      }
      return;
    }
  }
  if (inside(sellRect(), x, y)) {
    if (sellBasket(world) > 0) sfx.coin();
    else sfx.error();
    return;
  }
  const plot = plotIndexAt(world, x, y);
  if (plot >= 0) {
    useToolOnPlot(world, plot);
    return;
  }
}

/** Wire the canvas and the keyboard to the world. `toGame` maps client pixels to game space. */
export function bindInput(canvas, world, toGame) {
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toGame(event.clientX - rect.left, event.clientY - rect.top);
    world.cursor.x = point.x;
    world.cursor.y = point.y;
    world.cursor.visible = true;
    world.hoverPlot = world.screen === 'play' ? plotIndexAt(world, point.x, point.y) : -1;
  });
  canvas.addEventListener('pointerleave', () => {
    world.cursor.visible = false;
    world.hoverPlot = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = toGame(event.clientX - rect.left, event.clientY - rect.top);
    handleClick(world, point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    ensureAudio();
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      if (world.screen === 'summary') { sfx.day(); beginDay(world); }
      else if (world.screen === 'play') { sfx.day(); endDay(world); }
      return;
    }
    if (key === 'm') { world.muted = toggleMute(); return; }
    if (world.screen !== 'play') return;
    if (key === 's') {
      if (sellBasket(world) > 0) sfx.coin();
      else sfx.error();
      return;
    }
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (key === TOOLS[i].key) { world.tool = TOOLS[i].id; sfx.click(); return; }
    }
    const cropKeys = ['q', 'w', 'e', 'r', 't'];
    const cropIndex = cropKeys.indexOf(key);
    if (cropIndex >= 0 && cropIndex < CROP_ORDER.length) {
      world.selectedCrop = CROP_ORDER[cropIndex];
      world.tool = 'seed';
      sfx.click();
    }
  });
}
