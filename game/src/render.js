// Every pixel of Sunpatch Garden: the beds, the plants at each stage of growth, the
// season calendar, the seed and harvest inventories, the toolbelt and the overlays.
// Nothing here changes the rules — it only shows the world.

import {
  VIEW, CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, WEATHERS, TOOLS,
  LEFT_PANEL, RIGHT_PANEL, BOTTOM_BAR, TOOL_Y, TOOL_H, SEED_Y, SEED_H,
  BASKET_Y, SELL_Y, GOAL_COINS, GOAL_DEADLINE_DAY,
} from './config.js';
import {
  seasonOf, dayInSeason, weatherOf, isStarCrop, sellPrice, harvestYield,
  plotRect, basketCount, readyCount, goalProgress, PLOT_COUNT,
} from './world.js';
import { toolRect, seedRect, sellRect, endDayRect, summaryButtonRect } from './input.js';
import { makeRandom } from './random.js';

const INK = '#3a2f23';
const PANEL = '#fffdf6';
const PANEL_EDGE = '#d9cba8';
const GREEN = '#4a7c3a';
const GOLD = '#d9a521';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, weight = '600', align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at its growth stage, centred at (x, y) on the soil line. */
function drawPlant(ctx, cropId, stage, wilted, time, plotIndex) {
  const crop = CROPS[cropId];
  const max = crop.stages;
  const f = max === 0 ? 1 : stage / max;
  const ready = stage >= max;
  const size = 14 + f * 34;
  const cx = 0;
  const baseY = 0;
  ctx.save();
  ctx.translate(cx, baseY);
  if (wilted) ctx.globalAlpha = 0.75;
  const droop = wilted ? 0.9 : 0;
  const sway = ready ? Math.sin(time / 500 + plotIndex) * 0.05 : Math.sin(time / 900 + plotIndex) * 0.03;

  if (stage === 0) {
    // A fresh seed mound with two seeds showing.
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(0, -3, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.arc(-5, -6, 2.4, 0, Math.PI * 2);
    ctx.arc(5, -5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stem.
  ctx.strokeStyle = wilted ? '#8a7a5a' : '#3f7a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 20, -size * 0.55, sway * 26, -size * 0.95);
  ctx.stroke();
  const topX = sway * 26;
  const topY = -size * 0.95;

  // Leaves fan out from the stem; more and bigger as the plant grows.
  const leafCount = 2 + Math.round(f * 4);
  for (let i = 0; i < leafCount; i += 1) {
    const spread = (i / Math.max(1, leafCount - 1) - 0.5) * 2.2;
    const angle = spread * 0.9 + droop * (spread >= 0 ? 0.7 : -0.7) + sway;
    leaf(ctx, topX * 0.6, topY * 0.75, size * (0.5 + f * 0.4), angle, wilted ? '#9a8a62' : crop.leaf);
  }

  if (ready) {
    // Ripe fruit, drawn per crop so each is recognisable.
    const fruits = cropId === 'pumpkin' ? 1 : cropId === 'lettuce' ? 0 : 3;
    if (cropId === 'pumpkin') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.42, size * 0.62, size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97b12';
      ctx.lineWidth = 2;
      for (const off of [-0.3, 0, 0.3]) {
        ctx.beginPath();
        ctx.ellipse(0, -size * 0.42, size * 0.62 * (1 - Math.abs(off)), size * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#3f7a33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.9);
      ctx.quadraticCurveTo(4, -size * 1.05, 8, -size * 1.02);
      ctx.stroke();
    } else if (cropId === 'lettuce') {
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 10, -size * 0.55 + Math.sin(a) * 6, 11, 7, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cropId === 'carrot') {
      ctx.fillStyle = crop.fruit;
      for (const off of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(off, -6, 7, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let i = 0; i < fruits; i += 1) {
        const a = -0.5 + i * 0.5;
        const fx = topX + Math.sin(a) * size * 0.55;
        const fy = topY + 6 + Math.abs(Math.cos(a)) * size * 0.3;
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(fx - 2.5, fy - 2.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Golden sparkles on ripe crops.
    const rng = makeRandom(plotIndex * 131 + 7);
    ctx.fillStyle = '#ffd94d';
    for (let i = 0; i < 3; i += 1) {
      const sx = (rng() - 0.5) * 70;
      const sy = -size - 8 - rng() * 22;
      const tw = 0.6 + 0.4 * Math.sin(time / 240 + i * 2.1 + plotIndex);
      ctx.globalAlpha = Math.max(0.15, tw);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPlot(ctx, world, index, time) {
  const r = plotRect(index);
  const plot = world.plots[index];
  const hovered = world.hoverPlot === index;
  const ready = plot.crop !== null && plot.stage >= CROPS[plot.crop].stages;

  // Soil: darker and richer the wetter it is.
  const soil = plot.moisture === 2 ? '#5f3d20' : plot.moisture === 1 ? '#8a5f36' : '#b98d5f';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.strokeStyle = hovered ? '#fff3c4' : '#7a5230';
  ctx.lineWidth = hovered ? 3 : 1.5;
  ctx.stroke();

  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (const fy of [r.y + r.h * 0.33, r.y + r.h * 0.66]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }

  if (plot.crop !== null) {
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h - 18);
    drawPlant(ctx, plot.crop, plot.stage, plot.wilted, time, index);
    ctx.restore();
    // Stage pips and the crop name.
    const crop = CROPS[plot.crop];
    text(ctx, crop.name, r.x + r.w / 2, r.y + 20, 13, '#fff', '700', 'center');
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, r.x + r.w / 2 - 34, r.y + r.h - 12, 68, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < crop.stages; i += 1) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 - 28 + i * (56 / Math.max(1, crop.stages - 1) || 0), r.y + r.h - 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = i < plot.stage ? '#ffe9a8' : 'rgba(255,255,255,0.35)';
      ctx.fill();
    }
    if (ready) {
      ctx.fillStyle = '#ffd94d';
      rr(ctx, r.x + r.w - 58, r.y + 8, 50, 18, 9);
      ctx.fill();
      text(ctx, 'READY', r.x + r.w - 33, r.y + 21, 11, '#5a3d00', '800', 'center');
    }
    if (plot.wilted) {
      text(ctx, 'WILTED — water me!', r.x + r.w / 2, r.y + r.h - 20, 12, '#ffd2a8', '700', 'center');
    }
  } else {
    text(ctx, 'Empty bed', r.x + r.w / 2, r.y + r.h / 2 - 4, 14, 'rgba(255,255,255,0.75)', '600', 'center');
    text(ctx, 'plant a seed', r.x + r.w / 2, r.y + r.h / 2 + 14, 12, 'rgba(255,255,255,0.6)', '500', 'center');
  }

  // Moisture drops, top-left of the bed.
  for (let i = 0; i < plot.moisture; i += 1) {
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.arc(r.x + 14 + i * 14, r.y + 14, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.justGrew) {
    text(ctx, '+grew', r.x + r.w - 30, r.y + r.h - 20, 12, '#b8f2a8', '800', 'center');
  }
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#2e4a26';
  ctx.fillRect(0, 0, VIEW.width, 56);
  text(ctx, '🌱 Sunpatch Garden', 16, 36, 24, '#f6f1e3', '800');
  // Coins.
  rr(ctx, 268, 10, 150, 36, 18);
  ctx.fillStyle = '#d9a521';
  ctx.fill();
  text(ctx, `🪙 ${world.coins} coins`, 343, 35, 18, '#3a2f00', '800', 'center');
  // Day and season.
  const season = seasonOf(world.day);
  rr(ctx, 434, 10, 240, 36, 18);
  ctx.fillStyle = '#fffdf6';
  ctx.fill();
  text(ctx, `Day ${world.day} · ${season.name} (${dayInSeason(world.day)}/${DAYS_PER_SEASON})`, 554, 35, 17, INK, '700', 'center');
  // Weather.
  const w = WEATHERS[world.weather];
  rr(ctx, 690, 10, 130, 36, 18);
  ctx.fillStyle = '#e8f2f8';
  ctx.fill();
  text(ctx, `${w.icon} ${w.name}`, 755, 35, 17, INK, '700', 'center');
  // Season goal progress.
  const gx = 836;
  text(ctx, `Goal ${Math.min(world.coins, GOAL_COINS)}/${GOAL_COINS} by Day ${GOAL_DEADLINE_DAY}`, gx, 26, 13, '#f6f1e3', '700');
  rr(ctx, gx, 30, 200, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fill();
  rr(ctx, gx, 30, 200 * goalProgress(world), 10, 5);
  ctx.fillStyle = world.goalReached ? '#7ed957' : GOLD;
  ctx.fill();
  const ready = readyCount(world);
  text(ctx, ready > 0 ? `✦ ${ready} ripe to pick` : 'No ripe crops yet', 1064, 35, 15, '#ffe9a8', '700');
}

function drawCalendar(ctx, world) {
  const x0 = LEFT_PANEL.x + 10;
  let y = LEFT_PANEL.y + 8;
  text(ctx, '📅 Season calendar', x0, y + 14, 15, INK, '800');
  y += 30;
  const cell = 22;
  const gap = 3;
  for (let s = 0; s < SEASONS.length; s += 1) {
    text(ctx, SEASONS[s].name.slice(0, 3), x0, y + 16, 12, INK, '700');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const cx = x0 + 34 + d * (cell + gap);
      const isToday = dayNum === world.day;
      const isPast = dayNum < world.day;
      rr(ctx, cx, y, cell, cell, 5);
      ctx.fillStyle = isToday ? GOLD : isPast ? '#e6dcc2' : '#fff';
      ctx.fill();
      ctx.strokeStyle = isToday ? '#8a6d00' : PANEL_EDGE;
      ctx.lineWidth = isToday ? 2.5 : 1;
      ctx.stroke();
      text(ctx, String(d + 1), cx + cell / 2, y + 16, 11, isPast ? '#a89a78' : INK, isToday ? '800' : '600', 'center');
      if (isToday) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + cell - 3, y + 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    y += cell + 8;
  }
  y += 6;
  // Weather and the season's star crop.
  const season = seasonOf(world.day);
  const star = CROPS[season.star];
  panel(ctx, x0 - 2, y, 178, 118);
  text(ctx, `Today: ${WEATHERS[world.weather].icon} ${WEATHERS[world.weather].name}`, x0 + 8, y + 22, 14, INK, '700');
  text(ctx, `Tomorrow: ${WEATHERS[world.nextWeather].icon} ${WEATHERS[world.nextWeather].name}`, x0 + 8, y + 44, 14, INK, '600');
  if (WEATHERS[world.nextWeather].rain) text(ctx, 'Rain waters every bed!', x0 + 8, y + 64, 12, '#2f6fb2', '700');
  text(ctx, `⭐ Star: ${star.name}`, x0 + 8, y + 86, 13, INK, '700');
  text(ctx, '+1 fruit · sells ×1.5', x0 + 8, y + 106, 12, '#7a5a00', '600');
  y += 132;
  text(ctx, 'How to play', x0, y + 14, 14, INK, '800');
  const tips = [
    '1 Plant seeds in empty beds',
    '2 Water — crops grow only wet',
    '3 Pick ripe crops, sell them',
    'Space End the day · S Sell all',
  ];
  tips.forEach((line, i) => text(ctx, line, x0, y + 36 + i * 18, 12, '#5a4a33', '500'));
}

function drawRightPanel(ctx, world) {
  const x0 = RIGHT_PANEL.x + 12;
  let y = RIGHT_PANEL.y + 8;
  const held = TOOLS.find((t) => t.id === world.tool);
  text(ctx, `🧰 Toolbelt — ${held.name}`, x0, y + 14, 15, INK, '800');
  y = TOOL_Y;
  for (let i = 0; i < TOOLS.length; i += 1) {
    const r = toolRect(i);
    const selected = world.tool === TOOLS[i].id;
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fillStyle = selected ? '#4a7c3a' : PANEL;
    ctx.fill();
    ctx.strokeStyle = selected ? '#2e4a26' : PANEL_EDGE;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    const icons = { seed: '🌱', water: '🚿', harvest: '🧺', shovel: '⛏' };
    text(ctx, `${icons[TOOLS[i].id]} ${TOOLS[i].name}`, r.x + 12, r.y + 28, 15, selected ? '#fff' : INK, '700');
    text(ctx, `[${TOOLS[i].key}]`, r.x + r.w - 10, r.y + 28, 12, selected ? '#d8f0c8' : '#8a7a5a', '600', 'right');
  }
  y = TOOL_Y + 4 * (TOOL_H + 8) + 6;
  text(ctx, '🌾 Seed shelf — click to buy', x0, y + 14, 15, INK, '800');
  y = SEED_Y;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = seedRect(i);
    const selected = world.selectedCrop === id;
    const star = isStarCrop(id, world.day);
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = selected ? '#fff3c4' : PANEL;
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : PANEL_EDGE;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + r.h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + r.h / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}${star ? ' ⭐' : ''}`, r.x + 34, r.y + 16, 13, INK, '700');
    text(ctx, `${crop.stages}d · 🪙${crop.cost} · sells ${sellPrice(id, world.day)}`, r.x + 34, r.y + 31, 11, '#7a6a4a', '600');
    text(ctx, `×${world.seeds[id]}`, r.x + r.w - 10, r.y + 24, 15, INK, '800', 'right');
  }
  // Harvest basket.
  y = BASKET_Y;
  text(ctx, '🧺 Harvest basket', x0, y + 2, 15, INK, '800');
  const items = CROP_ORDER.filter((id) => world.basket[id] > 0);
  if (items.length === 0) {
    text(ctx, 'Empty — pick a ripe crop.', x0, y + 24, 12, '#8a7a5a', '500');
  } else {
    // Wrap the basket across two lines so nothing runs off the panel.
    const parts = items.map((id) => `${world.basket[id]}× ${CROPS[id].name}`);
    const lines = [];
    let current = '';
    for (const part of parts) {
      const next = current === '' ? part : `${current} · ${part}`;
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      if (ctx.measureText(next).width > 226 && current !== '') {
        lines.push(current);
        current = part;
      } else {
        current = next;
      }
    }
    if (current !== '') lines.push(current);
    lines.slice(0, 2).forEach((line, i) => text(ctx, line, x0, y + 24 + i * 16, 12, INK, '600'));
  }
  const r = sellRect();
  const hasBasket = basketCount(world) > 0;
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fillStyle = hasBasket ? '#d9a521' : '#e6dcc2';
  ctx.fill();
  text(ctx, hasBasket ? `Sell harvest [S]` : 'Sell harvest [S]', r.x + r.w / 2, r.y + 26, 15, hasBasket ? '#3a2f00' : '#8a7a5a', '800', 'center');
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = '#efe7d2';
  ctx.fillRect(0, BOTTOM_BAR.y, VIEW.width, BOTTOM_BAR.height);
  ctx.fillStyle = PANEL_EDGE;
  ctx.fillRect(0, BOTTOM_BAR.y, VIEW.width, 1);
  const colors = { info: '#5a4a33', good: '#2e6b2e', warn: '#9a5a00' };
  text(ctx, world.message, 16, BOTTOM_BAR.y + 30, 15, colors[world.messageKind] || INK, '600');
  text(ctx, 'Keys: 1-4 tools · Q W E R T seeds · Space end day · S sell · M mute', 16, BOTTOM_BAR.y + 54, 12, '#8a7a5a', '500');
  const r = endDayRect();
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = '#4a7c3a';
  ctx.fill();
  text(ctx, '⏾  End Day  [Space]', r.x + r.w / 2, r.y + 29, 16, '#fff', '800', 'center');
}

function drawSummary(ctx, world) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const s = world.daySummary;
  const pw = 460;
  const ph = 300;
  const px = (VIEW.width - pw) / 2;
  const py = 180;
  panel(ctx, px, py, pw, ph);
  text(ctx, `🌙 Night of Day ${s.day - 1} — ${s.season}`, px + pw / 2, py + 40, 20, INK, '800', 'center');
  const lines = [];
  if (s.grown > 0) lines.push(`🌱 ${s.grown} plant(s) grew a stage`);
  if (s.ready > 0) lines.push(`✦ ${s.ready} crop(s) are ripe — pick them!`);
  if (s.wilted > 0) lines.push(`🥀 ${s.wilted} plant(s) wilted from thirst`);
  if (s.frosted > 0) lines.push(`❄ ${s.frosted} plant(s) nipped by frost`);
  if (s.rainy) lines.push('☂ Rain soaked every bed overnight');
  if (s.seasonChanged) lines.push(`🍂 A new season begins: ${s.season}`);
  if (lines.length === 0) lines.push('A quiet night — nothing changed.');
  lines.push(`Tomorrow: ${s.weather}`);
  lines.forEach((line, i) => text(ctx, line, px + 28, py + 78 + i * 26, 15, INK, '600'));
  const b = summaryButtonRect();
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = '#4a7c3a';
  ctx.fill();
  text(ctx, `Begin Day ${s.day}  [Space]`, b.x + b.w / 2, b.y + 31, 16, '#fff', '800', 'center');
}

function drawGoal(ctx, world) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const pw = 480;
  const ph = 220;
  const px = (VIEW.width - pw) / 2;
  const py = 220;
  panel(ctx, px, py, pw, ph);
  text(ctx, '🏆 Season goal reached!', px + pw / 2, py + 44, 24, '#2e6b2e', '800', 'center');
  text(ctx, `${world.coins} coins before the end of Autumn —`, px + pw / 2, py + 82, 15, INK, '600', 'center');
  text(ctx, 'your garden is officially thriving.', px + pw / 2, py + 106, 15, INK, '600', 'center');
  text(ctx, 'Click anywhere to keep growing.', px + pw / 2, py + 150, 14, '#7a6a4a', '600', 'center');
}

/** The tool in hand, drawn at the cursor — the watering can pours when over a bed. */
function drawToolCursor(ctx, world) {
  if (!world.cursor.visible || world.screen !== 'play') return;
  const { x, y } = world.cursor;
  const plot = world.hoverPlot;
  ctx.save();
  ctx.translate(x, y);
  if (world.tool === 'water') {
    // Watering can: teal body, spout, handle.
    ctx.fillStyle = '#3f8f8a';
    rr(ctx, -14, -8, 30, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#2e6b66';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.lineTo(30, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, -8);
    ctx.lineTo(36, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    if (plot >= 0) {
      ctx.fillStyle = '#7ec8e3';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(34 + i * 5, 6 + i * 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    text(ctx, 'Watering Can', 8, 34, 12, INK, '700');
  } else if (world.tool === 'seed') {
    ctx.fillStyle = '#d9a521';
    rr(ctx, -12, -14, 24, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#4a7c3a';
    ctx.beginPath();
    ctx.ellipse(0, -16, 4, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -16, 4, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, CROPS[world.selectedCrop].name, 8, 34, 12, INK, '700');
  } else if (world.tool === 'harvest') {
    ctx.strokeStyle = '#8a5f36';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 14, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#b98d5f';
    ctx.beginPath();
    ctx.ellipse(0, 6, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'Harvest Basket', 8, 34, 12, INK, '700');
  } else if (world.tool === 'shovel') {
    ctx.strokeStyle = '#8a5f36';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.lineTo(8, 12);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.ellipse(10, 16, 6, 9, 0.6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'Shovel', 8, 34, 12, INK, '700');
  }
  ctx.restore();
}

function drawHoverTip(ctx, world) {
  const index = world.hoverPlot;
  if (index < 0 || world.screen !== 'play') return;
  const plot = world.plots[index];
  const r = plotRect(index);
  if (plot.crop === null) return;
  const crop = CROPS[plot.crop];
  const ready = plot.stage >= crop.stages;
  const lines = [
    `${crop.name} — ${ready ? 'ripe! Pick it.' : `stage ${plot.stage}/${crop.stages}`}`,
    plot.wilted ? 'Wilted — water to revive' : plot.moisture === 0 ? 'Dry soil — water it' : plot.moisture === 1 ? 'Moist soil' : 'Well watered',
  ];
  const w = 210;
  const h = 52;
  let x = Math.min(VIEW.width - w - 8, Math.max(8, world.cursor.x + 18));
  let y = Math.min(VIEW.height - h - 8, Math.max(64, world.cursor.y - h - 10));
  ctx.fillStyle = 'rgba(30,30,20,0.88)';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  text(ctx, lines[0], x + 10, y + 21, 13, '#fff', '700');
  text(ctx, lines[1], x + 10, y + 41, 12, '#ffe9a8', '600');
}

function drawRain(ctx, world, time) {
  if (world.weather !== 'rainy') return;
  const rng = makeRandom(42);
  ctx.strokeStyle = 'rgba(120,160,200,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 48; i += 1) {
    const rx = rng() * VIEW.width;
    const ry = (rng() * VIEW.height + time / 12) % VIEW.height;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
}

/** Draw the whole game for this frame. */
export function drawWorld(ctx, world, time) {
  const season = seasonOf(world.day);
  ctx.fillStyle = season.tint;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Garden lawn.
  ctx.fillStyle = '#a8c98a';
  rr(ctx, 200, 64, 816, 576, 14);
  ctx.fill();
  ctx.fillStyle = '#9cbf7e';
  for (let i = 0; i < 12; i += 1) {
    const rng = makeRandom(i * 17 + 3);
    ctx.beginPath();
    ctx.arc(220 + rng() * 776, 84 + rng() * 536, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  for (let i = 0; i < PLOT_COUNT; i += 1) drawPlot(ctx, world, i, time);
  drawRightPanel(ctx, world);
  drawBottomBar(ctx, world);
  drawRain(ctx, world, time);
  drawHoverTip(ctx, world);
  drawToolCursor(ctx, world);
  if (world.screen === 'summary') drawSummary(ctx, world);
  if (world.screen === 'goal') drawGoal(ctx, world);
}
