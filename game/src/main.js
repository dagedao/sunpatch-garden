// Sunpatch Garden — boot and frame loop. Fits the 1280x720 game into the window,
// runs the render loop, and stages the deterministic ?shot= scenes for screenshots.

import { VIEW } from './config.js';
import { createWorld } from './world.js';
import { drawWorld } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld();
// Exposed for automated play-testing only; the game never reads it back.
window.__world = world;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function fitCanvas() {
  const rect = canvas.getBoundingClientRect();
  scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  offsetX = (rect.width - VIEW.width * scale) / 2;
  offsetY = (rect.height - VIEW.height * scale) / 2;
}

function toGame(clientX, clientY) {
  return { x: (clientX - offsetX) / scale, y: (clientY - offsetY) / scale };
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  fitCanvas();
}

window.addEventListener('resize', resize);
resize();
bindInput(canvas, world, toGame);

if (shot !== null) {
  stageShot(shot, world);
}

let frames = 0;
function frame(time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2e4a26';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawWorld(ctx, world, time);
  frames += 1;
  if (shot !== null && frames >= 2 && !window.__shotReady) {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
