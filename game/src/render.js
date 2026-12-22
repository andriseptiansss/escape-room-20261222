// All the drawing: one laundromat room in a single frame, the door with
// its three locks on the right, inventory along the bottom, and the
// keypad / dryer-dial close-ups when you click those.
import { DIAL_STEPS, locksOpen } from './state.js';

export const W = 1280;
export const H = 720;

export const HOTSPOTS = [
  { id: 'poster', label: 'price board', x: 58, y: 72, w: 286, h: 178 },
  { id: 'clock', label: 'dead clock', x: 378, y: 86, w: 108, h: 108 },
  { id: 'shelf', label: 'detergent shelf', x: 518, y: 104, w: 292, h: 86 },
  { id: 'vent', label: 'vent plate + chain bolt', x: 848, y: 90, w: 146, h: 92 },
  { id: 'basket', label: 'laundry basket', x: 78, y: 512, w: 178, h: 100 },
  { id: 'washer', label: 'washer 3 (shirt inside)', x: 408, y: 336, w: 166, h: 258 },
  { id: 'dryer', label: 'dryer dial', x: 598, y: 224, w: 168, h: 370 },
  { id: 'note', label: 'sticky note', x: 900, y: 408, w: 74, h: 62 },
  { id: 'drawer', label: 'desk drawer', x: 788, y: 452, w: 214, h: 142 },
  { id: 'mop', label: 'mop bucket', x: 958, y: 516, w: 76, h: 84 },
  { id: 'keypad', label: 'door keypad', x: 982, y: 286, w: 58, h: 96 },
  { id: 'door', label: 'front door - 3 locks', x: 1046, y: 92, w: 196, h: 514 },
  { id: 'hint', label: 'hint (H)', x: 1052, y: 8, w: 92, h: 34 },
  { id: 'restart', label: 'restart (R)', x: 1154, y: 8, w: 112, h: 34 },
];

const PANEL = { x: 716, y: 118, w: 340, h: 452 };

export function panelButtons(game) {
  if (!game.panel) return [];
  const buttons = [{ id: 'closePanel', label: 'close', x: PANEL.x + PANEL.w - 52, y: PANEL.y + 12, w: 40, h: 40 }];
  if (game.panel === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    keys.forEach((k, i) => {
      buttons.push({
        id: k === 'C' ? 'keypadClear' : 'digit',
        arg: k === 'OK' ? '' : k,
        label: k,
        x: PANEL.x + 42 + (i % 3) * 92,
        y: PANEL.y + 168 + Math.floor(i / 3) * 66,
        w: 76, h: 54,
      });
    });
  } else if (game.panel === 'dryer') {
    buttons.push({ id: 'dial', label: 'turn dial', x: PANEL.x + 70, y: PANEL.y + 96, w: 200, h: 200 });
    buttons.push({ id: 'dryerStart', label: 'START', x: PANEL.x + 70, y: PANEL.y + 336, w: 200, h: 62 });
  }
  return buttons;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function box(ctx, x, y, w, h, fill, stroke, r) {
  rr(ctx, x, y, w, h, r || 8);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px ' + (font || 'Verdana, Geneva, sans-serif');
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  const words = str.split(' ');
  let line = '';
  let yy = y;
  ctx.font = '600 ' + size + 'px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > maxWidth && line) {
      ctx.fillText(line, x, yy); yy += lineHeight; line = word;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawRoom(ctx, game, now) {
  // wall tiles + floor
  const grad = ctx.createLinearGradient(0, 48, 0, 606);
  grad.addColorStop(0, '#1d4e4a'); grad.addColorStop(0.72, '#173d3e'); grad.addColorStop(1, '#10282c');
  ctx.fillStyle = grad; ctx.fillRect(0, 48, W, 558);
  ctx.strokeStyle = 'rgba(255,255,255,0.055)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 48); ctx.lineTo(x, 606); ctx.stroke(); }
  for (let y = 48; y < 606; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#2a2118'; ctx.fillRect(0, 566, W, 40);
  ctx.fillStyle = 'rgba(255,190,90,0.10)'; ctx.fillRect(0, 566, W, 5);
  for (let x = 24; x < W; x += 92) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, 572, 44, 28); }
  // hanging lamps
  for (const lx of [300, 640, 930]) {
    ctx.strokeStyle = '#0b1517'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, 48); ctx.lineTo(lx, 82); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, 104, 4, lx, 104, 150);
    glow.addColorStop(0, 'rgba(255,205,110,0.34)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, 104, 150, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7c873'; ctx.beginPath(); ctx.arc(lx, 96, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#20343a'; ctx.beginPath(); ctx.moveTo(lx - 30, 88); ctx.lineTo(lx + 30, 88); ctx.lineTo(lx + 14, 66); ctx.lineTo(lx - 14, 66); ctx.closePath(); ctx.fill();
  }
  drawPoster(ctx, game);
  drawClock(ctx);
  drawShelf(ctx);
  drawVentAndChain(ctx, game);
  drawWashers(ctx, game, now);
  drawDryer(ctx, game);
  drawDesk(ctx, game);
  drawBasket(ctx, game);
  drawMop(ctx);
  drawDoor(ctx, game, now);
}

function drawPoster(ctx, game) {
  box(ctx, 58, 72, 286, 178, '#f3e5c3', '#7a5a2e', 6);
  box(ctx, 70, 84, 262, 154, '#fdf6df', null, 4);
  text(ctx, 'SPIN CYCLE LAUNDRY', 201, 106, 19, '#8a3324', 'center', '900');
  text(ctx, 'open till late - cash + token', 201, 128, 12, '#6b5a3e', 'center', '600');
  const rows = [['WASH', '25'], ['DRY', '40'], ['FOLD', '15']];
  rows.forEach(([name, price], i) => {
    const y = 154 + i * 34;
    text(ctx, name, 104, y, 21, '#21343a', 'left', '900');
    text(ctx, price, 300, y, 25, '#b23a2a', 'right', '900', 'ui-monospace, monospace');
    if (i < 2) { // the clue, underlined, hidden in plain sight
      ctx.strokeStyle = '#b23a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(256, y + 16); ctx.lineTo(300, y + 16); ctx.stroke();
    }
  });
  if (game.flags.posterRead) text(ctx, '25... 40... hmm.', 201, 262, 13, '#ffe08a', 'center', '700');
}

function drawClock(ctx) {
  ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(432, 140, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = '#26343a'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.strokeStyle = '#26343a'; ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(432 + Math.sin(a) * 40, 140 - Math.cos(a) * 40);
    ctx.lineTo(432 + Math.sin(a) * 47, 140 - Math.cos(a) * 47);
    ctx.stroke();
  }
  const hourA = ((2 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#17252b'; ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(432, 140); ctx.lineTo(432 + Math.sin(hourA) * 26, 140 - Math.cos(hourA) * 26); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(432, 140); ctx.lineTo(432 + Math.sin(minA) * 40, 140 - Math.cos(minA) * 40); ctx.stroke();
  text(ctx, '2:47', 432, 206, 15, '#cfe3dd', 'center', '800', 'ui-monospace, monospace');
}

function drawShelf(ctx) {
  // neon sign
  const flicker = Math.sin(Date.now() / 90) > -0.92 ? 1 : 0.45;
  ctx.save(); ctx.globalAlpha = flicker;
  ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 18;
  text(ctx, 'WASH - DRY - FOLD', 664, 78, 27, '#ffd7e6', 'center', '900');
  ctx.restore();
  box(ctx, 518, 168, 292, 10, '#5a4028', null, 3);
  const bottles = [['#e4572e', 'SOAP'], ['#2e86ab', 'BLUE'], ['#f2c14e', 'SOFT'], ['#7fb069', 'ECO'], ['#e8e2d2', '?']];
  bottles.forEach(([color, label], i) => {
    const x = 536 + i * 56;
    box(ctx, x, 112, 38, 56, color, 'rgba(0,0,0,0.35)', 7);
    box(ctx, x + 11, 100, 16, 14, '#26343a', null, 3);
    text(ctx, label, x + 19, 142, 10, '#17252b', 'center', '900');
  });
}

function drawVentAndChain(ctx, game) {
  const f = game.flags;
  box(ctx, 848, 90, 146, 92, f.ventOpen ? '#0d1c20' : '#8fa3a8', '#31454d', 6);
  if (!f.ventOpen) {
    ctx.strokeStyle = '#5d737b'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(862, 112 + i * 17); ctx.lineTo(980, 112 + i * 17); ctx.stroke(); }
    for (const [sx, sy] of [[860, 102], [982, 102], [860, 170], [982, 170]]) {
      ctx.fillStyle = '#d7e3e6'; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#31454d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.stroke();
    }
  } else {
    text(ctx, 'dust + moth', 921, 136, 13, '#7d969e', 'center', '600');
  }
  text(ctx, 'VENT', 921, 196, 12, '#cfe3dd', 'center', '800');
}

function machineBody(ctx, x, y, w, h, label, accent) {
  box(ctx, x, y, w, h, '#d9dee0', '#5d737b', 12);
  box(ctx, x + 8, y + 8, w - 16, 40, '#26343a', null, 8);
  text(ctx, label, x + w / 2, y + 28, 17, accent, 'center', '900');
}

function drawWashers(ctx, game, now) {
  const f = game.flags;
  [60, 234, 408].forEach((x, i) => {
    machineBody(ctx, x, 336, 166, 258, 'WASHER ' + (i + 1), i === 2 ? '#ffd166' : '#9fc5bd');
    const cx = x + 83, cy = 462;
    ctx.fillStyle = '#31454d'; ctx.beginPath(); ctx.arc(cx, cy, 58, 0, 7); ctx.fill();
    ctx.fillStyle = '#12262e'; ctx.beginPath(); ctx.arc(cx, cy, 48, 0, 7); ctx.fill();
    if (i === 2 && !f.washerDone) {
      // the shirt, slumped in the drum
      ctx.fillStyle = '#e4572e';
      ctx.beginPath(); ctx.ellipse(cx - 6, cy + 16, 34, 24, 0.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.ellipse(cx + 14, cy + 2, 20, 14, -0.5, 0, 7); ctx.fill();
      text(ctx, 'shirt inside', cx, cy + 74, 12, '#5d737b', 'center', '700');
    }
    if (i === 2 && now < f.washerRunningUntil) {
      const a = now / 90;
      ctx.strokeStyle = '#bfe8ef'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.arc(cx, cy, 34, a + k * 2.1, a + k * 2.1 + 1.1); ctx.stroke();
      }
      text(ctx, 'RUNNING...', cx, 382, 13, '#ffd166', 'center', '900');
    }
    // token slot + knob, under the label bar so they do not eat the text
    box(ctx, x + 112, 390, 38, 9, '#101c20', null, 4);
    ctx.fillStyle = '#31454d'; ctx.beginPath(); ctx.arc(x + 30, 394, 10, 0, 7); ctx.fill();
    if (i !== 2) text(ctx, i === 0 ? 'out of order' : 'empty', cx, cy, 13, '#6f8b94', 'center', '700');
  });
}

function drawDryer(ctx, game) {
  const f = game.flags;
  machineBody(ctx, 598, 224, 168, 370, 'DRYER', '#ffb3c7');
  // dial on top
  const cx = 682, cy = 312;
  ctx.fillStyle = '#f3e5c3'; ctx.beginPath(); ctx.arc(cx, cy, 38, 0, 7); ctx.fill();
  ctx.strokeStyle = '#31454d'; ctx.lineWidth = 3; ctx.stroke();
  DIAL_STEPS.forEach((v, i) => {
    const a = -2.25 + i * (4.5 / (DIAL_STEPS.length - 1));
    text(ctx, String(v), cx + Math.sin(a) * 27, cy - Math.cos(a) * 27, 11, v === 40 ? '#b23a2a' : '#31454d', 'center', '900');
  });
  const a = -2.25 + game.dialIndex * (4.5 / (DIAL_STEPS.length - 1));
  ctx.strokeStyle = '#b23a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * 24, cy - Math.cos(a) * 24); ctx.stroke();
  text(ctx, 'HEAT', cx, cy + 52, 12, '#5d737b', 'center', '900');
  // drum
  const dy = 478;
  ctx.fillStyle = '#31454d'; ctx.beginPath(); ctx.arc(cx, dy, 62, 0, 7); ctx.fill();
  ctx.fillStyle = f.dryerOpen ? '#3d2c1c' : '#12262e'; ctx.beginPath(); ctx.arc(cx, dy, 52, 0, 7); ctx.fill();
  if (f.dryerOpen) {
    ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.ellipse(cx, dy + 24, 38, 16, 0, 0, 7); ctx.fill();
    text(ctx, 'open - lint tray', cx, dy - 8, 13, '#ffd9a0', 'center', '700');
  } else {
    ctx.fillStyle = '#2e86ab'; ctx.beginPath(); ctx.ellipse(cx - 10, dy + 18, 34, 22, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.ellipse(cx + 16, dy + 4, 22, 15, -0.4, 0, 7); ctx.fill();
  }
}

function drawDesk(ctx, game) {
  const f = game.flags;
  box(ctx, 788, 452, 214, 18, '#7a5230', '#4c3018', 4);
  box(ctx, 796, 470, 198, 124, '#5f4126', '#3c2712', 6);
  // drawer front
  box(ctx, 810, 482, 170, 62, f.drawerOpen ? '#2e1d0e' : '#7a5230', '#3c2712', 6);
  if (f.drawerOpen) {
    box(ctx, 818, 488, 154, 34, '#a67c52', null, 4);
    text(ctx, 'receipts + rubber bands', 895, 530, 11, '#ffd9a0', 'center', '600');
  } else {
    ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(895, 513, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#3c2712'; ctx.fillRect(892, 508, 6, 12);
    text(ctx, 'locked drawer', 895, 562, 12, '#e8cf9f', 'center', '700');
  }
  // sticky note
  ctx.save(); ctx.translate(937, 439); ctx.rotate(-0.06);
  box(ctx, -37, -31, 74, 62, '#ffe66d', '#c9a227', 2);
  text(ctx, 'code =', 0, -14, 13, '#5a4a12', 'center', '900');
  text(ctx, 'board', 0, 4, 13, '#5a4a12', 'center', '900');
  text(ctx, 'prices!', 0, 22, 13, '#5a4a12', 'center', '900');
  ctx.restore();
  // mug + ledger on desk
  box(ctx, 812, 420, 34, 30, '#b23a2a', null, 5);
  text(ctx, '3am', 829, 436, 11, '#fff', 'center', '900');
  box(ctx, 856, 428, 52, 24, '#e8e2d2', '#8a7a5a', 3);
}

function drawBasket(ctx, game) {
  const f = game.flags;
  ctx.fillStyle = '#2e86ab';
  ctx.beginPath(); ctx.moveTo(86, 540); ctx.lineTo(248, 540); ctx.lineTo(232, 606); ctx.lineTo(102, 606); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(92 + i * 4, 556 + i * 13); ctx.lineTo(242 - i * 4, 556 + i * 13); ctx.stroke(); }
  // clothes pile
  ctx.fillStyle = '#7fb069'; ctx.beginPath(); ctx.ellipse(128, 536, 38, 20, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.ellipse(176, 528, 42, 22, -0.15, 0, 7); ctx.fill();
  ctx.fillStyle = '#5b5ea6'; ctx.beginPath(); ctx.ellipse(212, 540, 30, 17, 0.3, 0, 7); ctx.fill();
  if (!f.basketSearched) {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(196, 512, 11, 0, 7); ctx.fill();
    text(ctx, '?', 196, 513, 14, '#7a4a00', 'center', '900');
  }
}

function drawMop(ctx) {
  ctx.strokeStyle = '#a67c52'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1006, 430); ctx.lineTo(982, 540); ctx.stroke();
  ctx.strokeStyle = '#cfd8d3'; ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(1006, 430); ctx.lineTo(1006 + i * 9, 462); ctx.stroke(); }
  box(ctx, 958, 538, 76, 62, '#e4572e', '#8a3324', 8);
  ctx.fillStyle = '#7a6a4a'; ctx.beginPath(); ctx.ellipse(996, 544, 32, 8, 0, 0, 7); ctx.fill();
}

function lockTag(ctx, x, y, label, open) {
  box(ctx, x, y, 86, 26, open ? '#1e6b46' : '#7a2620', 'rgba(255,255,255,0.5)', 13);
  text(ctx, (open ? '✓ ' : '🔒 ') + label, x + 43, y + 14, 13, '#fff', 'center', '900');
}

function drawDoor(ctx, game, now) {
  const f = game.flags;
  // keypad on the wall beside the door
  box(ctx, 982, 286, 58, 96, '#26343a', '#101c20', 8);
  box(ctx, 990, 296, 42, 22, f.keypadOff ? '#37d67a' : '#5a1f1a', null, 4);
  text(ctx, f.keypadOff ? 'OPEN' : '----', 1011, 308, 12, '#fff', 'center', '900', 'ui-monospace, monospace');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#d9dee0'; ctx.beginPath(); ctx.arc(998 + c * 14, 334 + r * 15, 5, 0, 7); ctx.fill();
  }
  text(ctx, 'CODE', 1011, 396, 11, '#cfe3dd', 'center', '900');

  // door frame + door (swings open on win)
  box(ctx, 1046, 92, 196, 514, '#3c2712', null, 6);
  if (game.won) {
    const street = ctx.createLinearGradient(1054, 100, 1054, 606);
    street.addColorStop(0, '#274b73'); street.addColorStop(0.7, '#3f6b8a'); street.addColorStop(1, '#22303c');
    ctx.fillStyle = street; ctx.fillRect(1054, 100, 180, 506);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(1180, 170, 26, 0, 7); ctx.fill(); // street lamp
    ctx.strokeStyle = 'rgba(200,225,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = 1064 + ((i * 67 + now / 7) % 164);
      const ry = 110 + ((i * 97 + now / 3) % 470);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
    }
    text(ctx, 'wet street', 1144, 560, 15, '#dff2ff', 'center', '700');
    // open door leaf, swung toward viewer-left
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath(); ctx.moveTo(1054, 100); ctx.lineTo(982, 140); ctx.lineTo(982, 566); ctx.lineTo(1054, 606); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c2712'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    box(ctx, 1054, 100, 180, 506, '#6b4a2a', '#3c2712', 4);
    // glass top with rain + closed sign
    box(ctx, 1078, 124, 132, 150, '#18303e', '#3c2712', 6);
    ctx.strokeStyle = 'rgba(190,220,245,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const rx = 1088 + ((i * 41 + now / 9) % 112);
      const ry = 132 + ((i * 53 + now / 4) % 128);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
    }
    ctx.save(); ctx.translate(1144, 198); ctx.rotate(-0.05);
    box(ctx, -52, -24, 104, 48, '#f3e5c3', '#7a5a2e', 4);
    text(ctx, 'CLOSED', 0, -8, 18, '#8a3324', 'center', '900');
    text(ctx, '(you are inside)', 0, 13, 11, '#6b5a3e', 'center', '700');
    ctx.restore();
    box(ctx, 1078, 300, 132, 120, 'rgba(0,0,0,0.14)', 'rgba(0,0,0,0.35)', 6);
    box(ctx, 1078, 448, 132, 128, 'rgba(0,0,0,0.14)', 'rgba(0,0,0,0.35)', 6);
  }

  // chain lock: from vent plate to door edge
  if (!f.chainOff && !game.won) {
    ctx.strokeStyle = '#c8d2d6'; ctx.lineWidth = 7; ctx.setLineDash([10, 6]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(982, 150); ctx.quadraticCurveTo(1030, 240, 1062, 322); ctx.stroke();
    ctx.setLineDash([]);
    box(ctx, 1040, 308, 44, 52, '#c9a227', '#7a5a00', 8);
    ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(1062, 308, 15, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#3c2c00'; ctx.beginPath(); ctx.arc(1062, 330, 6, 0, 7); ctx.fill();
  }
  // iron keyhole plate
  if (!game.won) {
    box(ctx, 1058, 398, 40, 64, f.keyTurned ? '#37d67a' : '#31454d', '#101c20', 8);
    ctx.fillStyle = '#0d171b'; ctx.beginPath(); ctx.arc(1078, 422, 8, 0, 7); ctx.fill();
    ctx.fillRect(1074, 422, 8, 18);
    if (f.keyTurned) text(ctx, '✓', 1078, 452, 16, '#0d3b22', 'center', '900');
  }
  if (!game.won) {
    lockTag(ctx, 1106, 292, 'CHAIN', f.chainOff);
    lockTag(ctx, 1106, 404, 'KEY', f.keyTurned);
    lockTag(ctx, 1106, 330, 'CODE', f.keypadOff);
  }
}

function drawItemIcon(ctx, item, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (item === 'token') {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '25', 0, 1, 14, '#7a4a00', 'center', '900');
  } else if (item === 'brassKey' || item === 'ironKey') {
    const color = item === 'brassKey' ? '#e3b341' : '#9fb2ba';
    ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, 0, 10, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.stroke();
  } else if (item === 'screwdriver') {
    ctx.strokeStyle = '#cfd8d3'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(26, 0); ctx.stroke();
    box(ctx, -28, -9, 28, 18, '#b23a2a', null, 8);
  }
  ctx.restore();
}

const ITEM_NAMES = { token: 'token', brassKey: 'brass key', screwdriver: 'screwdriver', ironKey: 'iron door key' };

function drawHud(ctx, game) {
  // top bar
  ctx.fillStyle = '#0d1c20'; ctx.fillRect(0, 0, W, 48);
  text(ctx, 'SPIN CYCLE AT 3AM', 18, 25, 22, '#ffd166', 'left', '900');
  text(ctx, 'locked in the laundromat - get out', 292, 26, 14, '#9fc5bd', 'left', '600');
  const secs = game.won ? game.wonInSeconds : Math.floor((Date.now() - game.startedAt) / 1000);
  const clock = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  text(ctx, 'locks ' + locksOpen(game) + '/3    ' + clock + '    moves ' + game.moves, 1036, 25, 16, '#e8f2ee', 'right', '800', 'ui-monospace, monospace');
  box(ctx, 1052, 8, 92, 34, '#1e4d47', '#37d67a', 8);
  text(ctx, 'HINT  H', 1098, 26, 15, '#dff2ff', 'center', '900');
  box(ctx, 1154, 8, 112, 34, '#4d2a1e', '#e4572e', 8);
  text(ctx, 'RESTART  R', 1210, 26, 15, '#ffe3d3', 'center', '900');

  // message strip
  ctx.fillStyle = 'rgba(9,18,21,0.94)'; ctx.fillRect(0, 606, W, 44);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 606, 6, 44);
  wrap(ctx, game.message, 20, 620, 1240, 20, 16, '#f2ead8');

  // inventory
  ctx.fillStyle = '#101e23'; ctx.fillRect(0, 650, W, 70);
  text(ctx, 'INVENTORY', 18, 686, 15, '#9fc5bd', 'left', '900');
  text(ctx, 'click things - keys 0-9 type the code - Esc closes', 1262, 686, 13, '#6f8b94', 'right', '600');
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 168;
    const item = game.inventory[i];
    box(ctx, x, 658, 154, 54, item ? '#1e353d' : 'rgba(255,255,255,0.04)', item ? '#ffd166' : 'rgba(255,255,255,0.18)', 10);
    if (item) {
      drawItemIcon(ctx, item, x + 30, 685);
      text(ctx, ITEM_NAMES[item], x + 102, 686, 13, '#f2ead8', 'center', '800');
    } else {
      text(ctx, 'empty slot', x + 77, 686, 13, 'rgba(255,255,255,0.35)', 'center', '600');
    }
  }
}

function drawPanel(ctx, game, hover) {
  if (!game.panel) return;
  ctx.fillStyle = 'rgba(5,10,12,0.62)'; ctx.fillRect(0, 48, W, 558);
  box(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, '#1b2c33', '#ffd166', 16);
  const buttons = panelButtons(game);
  // close button
  const close = buttons[0];
  box(ctx, close.x, close.y, close.w, close.h, '#7a2620', null, 10);
  text(ctx, 'X', close.x + 20, close.y + 21, 18, '#fff', 'center', '900');

  if (game.panel === 'keypad') {
    text(ctx, 'DOOR KEYPAD', PANEL.x + 30, PANEL.y + 38, 24, '#ffd166', 'left', '900');
    text(ctx, 'four numbers', PANEL.x + 30, PANEL.y + 68, 14, '#9fc5bd', 'left', '600');
    box(ctx, PANEL.x + 42, PANEL.y + 92, 256, 56, game.flags.keypadOff ? '#37d67a' : '#0d1c20', '#31454d', 10);
    text(ctx, game.flags.keypadOff ? 'OPEN' : (game.keypadEntry || '').padEnd(4, '-'),
      PANEL.x + 170, PANEL.y + 121, 34, '#aef2c5', 'center', '900', 'ui-monospace, monospace');
    for (const b of buttons.slice(1)) {
      const hot = hover && hover.id === b.id && hover.label === b.label;
      box(ctx, b.x, b.y, b.w, b.h, hot ? '#2e86ab' : '#263f49', 'rgba(255,255,255,0.35)', 10);
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 22, '#fff', 'center', '900', 'ui-monospace, monospace');
    }
    text(ctx, 'board prices: wash, then dry', PANEL.x + 170, PANEL.y + 438, 13, '#9fc5bd', 'center', '600');
  } else {
    text(ctx, 'DRYER DIAL', PANEL.x + 30, PANEL.y + 38, 24, '#ffb3c7', 'left', '900');
    text(ctx, 'click the dial to turn it', PANEL.x + 30, PANEL.y + 68, 14, '#9fc5bd', 'left', '600');
    const cx = PANEL.x + 170, cy = PANEL.y + 196;
    ctx.fillStyle = '#f3e5c3'; ctx.beginPath(); ctx.arc(cx, cy, 96, 0, 7); ctx.fill();
    ctx.strokeStyle = '#31454d'; ctx.lineWidth = 5; ctx.stroke();
    DIAL_STEPS.forEach((v, i) => {
      const a = -2.25 + i * (4.5 / (DIAL_STEPS.length - 1));
      const tx = cx + Math.sin(a) * 72, ty = cy - Math.cos(a) * 72;
      ctx.fillStyle = v === DIAL_STEPS[game.dialIndex] ? '#b23a2a' : '#d9dee0';
      ctx.beginPath(); ctx.arc(tx, ty, 20, 0, 7); ctx.fill();
      text(ctx, String(v), tx, ty + 1, 17, v === DIAL_STEPS[game.dialIndex] ? '#fff' : '#31454d', 'center', '900');
    });
    const a = -2.25 + game.dialIndex * (4.5 / (DIAL_STEPS.length - 1));
    ctx.strokeStyle = '#b23a2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * 58, cy - Math.cos(a) * 58); ctx.stroke();
    ctx.fillStyle = '#31454d'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 7); ctx.fill();
    const start = buttons[2];
    box(ctx, start.x, start.y, start.w, start.h, '#1e6b46', '#37d67a', 12);
    text(ctx, 'START DRYER', start.x + start.w / 2, start.y + start.h / 2 + 1, 20, '#fff', 'center', '900');
    text(ctx, 'heat now: ' + DIAL_STEPS[game.dialIndex] + '   -   board says DRY 40', cx, PANEL.y + 428, 14, '#9fc5bd', 'center', '700');
  }
}

function drawWin(ctx, game) {
  if (!game.won) return;
  box(ctx, 330, 196, 620, 252, 'rgba(9,24,20,0.94)', '#37d67a', 18);
  text(ctx, "YOU'RE OUT!", 640, 252, 52, '#aef2c5', 'center', '900');
  text(ctx, 'Wet socks, empty street, 3 a.m. air. Never doing laundry at night again.', 640, 300, 17, '#e8f2ee', 'center', '600');
  const secs = game.wonInSeconds;
  text(ctx, 'time ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') +
    '   moves ' + game.moves + '   hints ' + game.hints + '   wrong codes ' + game.wrongCodes,
    640, 344, 18, '#ffd166', 'center', '800', 'ui-monospace, monospace');
  text(ctx, 'press R or RESTART to get locked in again', 640, 394, 15, '#9fc5bd', 'center', '600');
}

export function draw(ctx, game, hover) {
  const now = Date.now();
  ctx.clearRect(0, 0, W, H);
  drawRoom(ctx, game, now);
  drawHud(ctx, game);
  if (hover && !game.panel) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
    rr(ctx, hover.x, hover.y, hover.w, hover.h, 10); ctx.stroke();
    ctx.setLineDash([]);
    const labelW = Math.max(90, hover.label.length * 8 + 18);
    const lx = Math.min(W - labelW - 6, Math.max(6, hover.x));
    const ly = hover.y > 90 ? hover.y - 34 : hover.y + hover.h + 6;
    box(ctx, lx, ly, labelW, 28, 'rgba(9,18,21,0.92)', '#ffd166', 8);
    text(ctx, hover.label, lx + labelW / 2, ly + 15, 14, '#ffe9b0', 'center', '800');
  }
  drawPanel(ctx, game, hover);
  drawWin(ctx, game);
}
