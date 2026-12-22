// Boot + input. Mouse clicks the room, number keys type the keypad code,
// H asks for a hint, R restarts, Esc closes a close-up panel.
import { createGame, act, applyShotState } from './state.js';
import { draw, HOTSPOTS, panelButtons, W, H } from './render.js';
import { playSound, soundForMessage } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = createGame();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShotState(game, shot);

let hover = null;
let lastMessage = '';

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}
function hit(list, p) {
  // later entries win, so small things on top of big things get the click
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
  }
  return null;
}

function doAct(action, arg) {
  const message = act(game, action, arg);
  playSound(soundForMessage(message));
  return message;
}

canvas.addEventListener('mousemove', (event) => {
  const p = toGame(event);
  hover = game.panel ? hit(panelButtons(game), p) : hit(HOTSPOTS, p);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});
canvas.addEventListener('click', (event) => {
  const p = toGame(event);
  if (game.panel) {
    const b = hit(panelButtons(game), p);
    if (b) doAct(b.id, b.arg);
    return;
  }
  const spot = hit(HOTSPOTS, p);
  if (spot) doAct(spot.id);
});

addEventListener('keydown', (event) => {
  const key = event.key;
  if (/^[0-9]$/.test(key)) doAct('digit', key);
  else if (key === 'h' || key === 'H') doAct('hint');
  else if (key === 'r' || key === 'R') doAct('restart');
  else if (key === 'Escape') doAct('closePanel');
  else if (key === 'Backspace' && game.panel === 'keypad') { event.preventDefault(); doAct('keypadClear'); }
  else if (key === 'Enter' && game.panel === 'dryer') doAct('dryerStart');
});

function frame() {
  draw(ctx, game, hover);
  if (game.message !== lastMessage) {
    lastMessage = game.message;
    status.textContent = game.message;
  }
  requestAnimationFrame(frame);
}
frame();

// handy for automated playthroughs: same act() the clicks call
window.__escapeGame = { game, act: (a, arg) => doAct(a, arg) };
