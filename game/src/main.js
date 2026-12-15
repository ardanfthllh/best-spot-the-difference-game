// The Copycat Album — a spot-the-difference game.
// Someone repainted your photo album overnight. Every picture looks
// almost right... except for seven quiet little changes. Click a
// change on either picture to ring it on both. Find all seven before
// the candle burns down, chain finds for combo points, and spend a
// hint lantern when your eyes give up. Four pictures: a café, a night
// market, a harbor, and a greenhouse.
//
// Controls: mouse / touch to click a difference, H hint, P pause,
// R restart picture, M mute, arrow keys + Enter for keyboard play.

const W = 1280, H = 800;
const PANEL = { y: 152, w: 580, h: 500, left: 34, right: 666 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = Math.floor(W * s) + 'px';
  canvas.style.height = Math.floor(H * s) + 'px';
}
addEventListener('resize', fit); fit();

// ---------- tiny drawing helpers (scene-local coordinates) ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill();
}
function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width || 3; c.lineCap = 'round'; c.stroke();
}
function text(c, s, x, y, size, fill, align, weight) {
  c.fillStyle = fill;
  c.font = (weight || 'bold') + ' ' + size + 'px Georgia, serif';
  c.textAlign = align || 'center'; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function flower(c, x, y, r, petal, core) {
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    ell(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, r * 0.5, petal);
  }
  circ(c, x, y, r * 0.52, core);
}
function cat(c, x, y, s, fur, bow) {
  ell(c, x, y, 34 * s, 24 * s, fur);                       // body
  circ(c, x - 30 * s, y - 20 * s, 19 * s, fur);            // head
  tri(c, x - 46 * s, y - 32 * s, x - 40 * s, y - 52 * s, x - 28 * s, y - 36 * s, fur);
  tri(c, x - 24 * s, y - 36 * s, x - 14 * s, y - 52 * s, x - 10 * s, y - 30 * s, fur);
  c.beginPath();                                            // tail
  c.moveTo(x + 30 * s, y + 8 * s);
  c.quadraticCurveTo(x + 58 * s, y - 6 * s, x + 50 * s, y - 34 * s);
  c.strokeStyle = fur; c.lineWidth = 9 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x - 36 * s, y - 22 * s, 2.6 * s, '#26202e');      // eyes
  circ(c, x - 22 * s, y - 22 * s, 2.6 * s, '#26202e');
  ell(c, x - 29 * s, y - 14 * s, 3.4 * s, 2.4 * s, '#e58aa5');
  if (bow) {
    tri(c, x - 14 * s, y - 44 * s, x + 2 * s, y - 54 * s, x + 2 * s, y - 34 * s, bow);
    tri(c, x - 14 * s, y - 44 * s, x - 30 * s, y - 54 * s, x - 30 * s, y - 34 * s, bow);
    circ(c, x - 14 * s, y - 44 * s, 4.5 * s, bow);
  }
}

// ---------- levels ----------
const LEVELS = [
  { name: 'Picture 1 · The Copycat Café', time: 100, draw: drawCafe, diffs: [
    { x: 472, y: 84,  r: 40, label: 'the clock tells a new time' },
    { x: 96,  y: 118, r: 44, label: 'the sign flipped to CLOSED' },
    { x: 252, y: 116, r: 46, label: 'the curtains changed colour' },
    { x: 150, y: 398, r: 52, label: 'the cat lost her bow' },
    { x: 332, y: 322, r: 42, label: 'an extra cup appeared' },
    { x: 436, y: 338, r: 44, label: 'the cake gained a cherry' },
    { x: 524, y: 268, r: 42, label: 'the plant bloomed blue' },
  ]},
  { name: 'Picture 2 · Night Market', time: 105, draw: drawMarket, diffs: [
    { x: 92,  y: 96,  r: 44, label: 'the big lantern turned violet' },
    { x: 502, y: 66,  r: 40, label: 'the moon went full' },
    { x: 344, y: 125, r: 40, label: 'a string light went missing' },
    { x: 290, y: 190, r: 46, label: 'the fish sign became a star' },
    { x: 482, y: 222, r: 48, label: 'a balloon popped' },
    { x: 142, y: 404, r: 52, label: 'the cat got a scarf' },
    { x: 438, y: 326, r: 48, label: 'the umbrella lost a stripe' },
  ]},
  { name: 'Picture 3 · Harbor Morning', time: 110, draw: drawHarbor, diffs: [
    { x: 162, y: 78,  r: 46, label: 'a cloud covered the sun' },
    { x: 452, y: 92,  r: 44, label: 'a gull flew away' },
    { x: 92,  y: 206, r: 48, label: 'the lighthouse stripes flipped' },
    { x: 340, y: 262, r: 52, label: 'the big sail turned coral' },
    { x: 546, y: 144, r: 40, label: 'the flag changed shape' },
    { x: 214, y: 414, r: 48, label: 'the boat was renumbered' },
    { x: 478, y: 424, r: 42, label: 'the buoy lost its stripe' },
  ]},
  { name: 'Picture 4 · The Greenhouse', time: 115, draw: drawGreenhouse, diffs: [
    { x: 502, y: 104, r: 44, label: 'a star appeared in the glass' },
    { x: 448, y: 150, r: 42, label: 'the butterfly changed wings' },
    { x: 302, y: 196, r: 48, label: 'the tall flower lost petals' },
    { x: 396, y: 308, r: 40, label: 'a second bee arrived' },
    { x: 122, y: 412, r: 46, label: 'the watering can turned red' },
    { x: 204, y: 430, r: 42, label: 'the mushroom lost its spots' },
    { x: 518, y: 428, r: 44, label: 'the big pot got stripes' },
  ]},
];

// ---------- sound (WebAudio, synthesized) ----------
let audio = null, muted = false;
function beep(freq, dur, type, gain, slide) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}
const sfx = {
  found: combo => { beep(660 + combo * 60, 0.16, 'sine', 0.14); beep(990 + combo * 60, 0.22, 'sine', 0.1); },
  wrong: () => beep(180, 0.22, 'sawtooth', 0.06, 110),
  hint: () => beep(880, 0.3, 'triangle', 0.1, 1320),
  clear: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.13), i * 110)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.32, 'triangle', 0.11), i * 140)),
};

// ---------- game state ----------
const G = {
  level: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  timeLeft: 100, mistakes: 0, hints: 3, hintAt: -1, hintUntil: 0,
  mode: 'playing', bannerUntil: 0, shakeUntil: 0, wrongAt: null,
  rings: [], particles: [], floaters: [], cursor: { x: 290, y: 250, side: 0 },
  startedAt: performance.now(), totalFound: 0,
};
function startLevel(i, keepScore) {
  G.level = i; G.found = new Set(); G.combo = 0; G.mistakes = 0;
  G.timeLeft = LEVELS[i].time; G.mode = 'playing';
  G.hintAt = -1; G.rings = []; G.floaters = []; G.lastLabel = null;
  if (!keepScore) { G.score = 0; G.totalFound = 0; G.hints = 3; G.bestCombo = 0; }
  // Restarting or retrying a picture rewinds to the score it began
  // with, so found rings cannot be farmed by pressing R.
  if (G.levelStartScore === undefined || G.level !== G.levelStartLevel)
    { G.levelStartScore = G.score; G.levelStartLevel = i; }
  else G.score = G.levelStartScore;
  G.bannerUntil = performance.now() + 2600;
}
function burst(x, y, colors) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 190;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.7 + Math.random() * 0.5, born: performance.now(),
      color: colors[i % colors.length], r: 2.5 + Math.random() * 3.5 });
  }
}
function floater(x, y, s, color) {
  G.floaters.push({ x, y, s, color, born: performance.now() });
}

// ---------- picture 1: café ----------
function drawCafe(c, alt) {
  box(c, 0, 0, 580, 500, '#f3dfc2');                       // wall
  box(c, 0, 356, 580, 144, '#b07a4e');                     // floor
  for (let i = 0; i < 8; i++) line(c, i * 80, 356, i * 80 - 30, 500, '#96653f', 3);
  for (let i = 0; i < 12; i++) circ(c, 30 + i * 48, 26, 4, '#e3c69c'); // wallpaper dots
  // window with curtains (diff: curtain colour)
  const curtain = alt ? '#7d5ba6' : '#c14f4f';
  rr(c, 182, 44, 142, 150, 10); c.fillStyle = '#8a5a36'; c.fill();
  box(c, 192, 54, 122, 130, '#bfe3ee');
  circ(c, 282, 88, 20, '#ffd968');                         // sun in window
  ell(c, 228, 96, 26, 12, '#ffffff'); ell(c, 252, 88, 20, 10, '#ffffff');
  line(c, 253, 54, 253, 184, '#8a5a36', 6); line(c, 192, 119, 314, 119, '#8a5a36', 6);
  box(c, 182, 44, 30, 150, curtain); box(c, 294, 44, 30, 150, curtain);
  for (let i = 0; i < 4; i++) { line(c, 190 + i * 7, 48, 190 + i * 7, 190, 'rgba(0,0,0,.18)', 3);
                                line(c, 302 + i * 7, 48, 302 + i * 7, 190, 'rgba(0,0,0,.18)', 3); }
  // hanging sign (diff: OPEN -> CLOSED)
  line(c, 62, 40, 84, 78, '#6b4a2c', 3); line(c, 130, 40, 108, 78, '#6b4a2c', 3);
  rr(c, 40, 78, 112, 62, 8); c.fillStyle = '#5d4030'; c.fill();
  rr(c, 47, 85, 98, 48, 6); c.fillStyle = '#f7ead2'; c.fill();
  text(c, alt ? 'CLOSED' : 'OPEN', 96, 111, alt ? 24 : 30, alt ? '#a33b3b' : '#2e7d4f');
  text(c, '· café ·', 96, 160, 17, '#7a5a3a');
  // menu board
  rr(c, 356, 150, 104, 128, 8); c.fillStyle = '#3d4a42'; c.fill();
  rr(c, 356, 150, 104, 128, 8); c.strokeStyle = '#8a5a36'; c.lineWidth = 6; c.stroke();
  text(c, 'MENU', 408, 172, 20, '#f2e3b8');
  ['soup  4', 'tart  3', 'cocoa 2', 'plum  5'].forEach((s, i) =>
    text(c, s, 408, 202 + i * 20, 16, '#e8f0e4', 'center', 'normal'));
  // clock (diff: hands)
  circ(c, 472, 84, 38, '#5d4030'); circ(c, 472, 84, 32, '#fdf6e3');
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    circ(c, 472 + Math.cos(a) * 26, 84 + Math.sin(a) * 26, 2.4, '#5d4030'); }
  const ha = alt ? 2.2 : -0.9, ma = alt ? -1.4 : 0.7;
  line(c, 472, 84, 472 + Math.cos(ha) * 17, 84 + Math.sin(ha) * 17, '#333', 5);
  line(c, 472, 84, 472 + Math.cos(ma) * 25, 84 + Math.sin(ma) * 25, '#333', 3.5);
  circ(c, 472, 84, 4, '#c14f4f');
  // shelf with jars
  box(c, 36, 238, 150, 10, '#8a5a36');
  [[58, '#d98e4a'], [92, '#7fae7a'], [126, '#c1666b'], [158, '#e3c878']].forEach(([x, col]) => {
    rr(c, x - 13, 198, 26, 40, 6); c.fillStyle = col; c.fill();
    box(c, x - 14, 192, 28, 9, '#6b4a2c');
  });
  // counter
  box(c, 250, 330, 330, 26, '#8a5a36'); box(c, 262, 356, 306, 104, '#a06a42');
  for (let i = 0; i < 5; i++) box(c, 282 + i * 60, 372, 40, 72, '#8f5f39');
  // cups on counter (diff: extra cup)
  const cup = (x, col) => { rr(c, x - 16, 302, 32, 26, 5); c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(x + 20, 315, 8, -1.2, 1.2); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    line(c, x - 6, 292, x - 8, 280, 'rgba(120,120,120,.55)', 3);
    line(c, x + 6, 292, x + 8, 280, 'rgba(120,120,120,.55)', 3); };
  cup(300, '#c14f4f'); cup(364, '#3f7f8c');
  if (alt) cup(332, '#e0a83c');
  // cake stand (diff: extra cherry)
  ell(c, 436, 356, 52, 10, '#e8e2d4'); box(c, 430, 356, 12, 22, '#cfc6b2');
  rr(c, 398, 392 - 66, 76, 34, 8); c.fillStyle = '#f6c9d4'; c.fill();
  box(c, 398, 392 - 66, 76, 12, '#fff3f6');
  circ(c, 416, 392 - 72, 8, '#c22f4e'); circ(c, 436, 392 - 76, 8, '#c22f4e');
  if (alt) circ(c, 456, 392 - 72, 8, '#c22f4e');
  // plant (diff: flower colour)
  tri(c, 496, 330, 552, 330, 540, 382, '#b45a3c'); box(c, 492, 318, 64, 16, '#c96a48');
  line(c, 524, 318, 524, 262, '#4e7d4a', 6);
  ell(c, 500, 296, 20, 10, '#5d9463'); ell(c, 548, 296, 20, 10, '#5d9463');
  ell(c, 506, 272, 17, 9, '#6fae72'); ell(c, 542, 272, 17, 9, '#6fae72');
  flower(c, 524, 252, 15, alt ? '#5b7fd9' : '#e56b8c', '#ffd968');
  flower(c, 496, 282, 10, alt ? '#5b7fd9' : '#e56b8c', '#ffd968');
  flower(c, 552, 282, 10, alt ? '#5b7fd9' : '#e56b8c', '#ffd968');
  // rug + cat (diff: bow missing)
  ell(c, 150, 442, 118, 34, '#a34a5e'); ell(c, 150, 442, 92, 25, '#c1666b');
  ell(c, 150, 442, 62, 16, '#e0a0a8');
  cat(c, 150, 408, 1.15, '#e8a35c', alt ? null : '#c22f4e');
  // pendant lamps
  [120, 300, 480].forEach(x => { line(c, x, 0, x, 34, '#6b4a2c', 3);
    tri(c, x - 22, 58, x + 22, 58, x, 30, '#3f7f8c'); circ(c, x, 60, 6, '#ffe9a8'); });
  // stool
  ell(c, 70, 330, 34, 10, '#8a5a36'); box(c, 62, 334, 8, 52, '#6b4a2c'); box(c, 72, 334, 8, 52, '#6b4a2c');
}

// ---------- picture 2: night market ----------
function drawMarket(c, alt) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#1d2447'); sky.addColorStop(0.7, '#3a2f5e'); sky.addColorStop(1, '#4a3566');
  box(c, 0, 0, 580, 500, sky);
  [[40, 40], [150, 24], [250, 56], [330, 30], [420, 44], [545, 120], [70, 150], [530, 30]]
    .forEach(([x, y]) => star(c, x, y, 5, '#f4e9c8'));
  // moon (diff: crescent -> full)
  circ(c, 502, 66, 30, '#f7ead0');
  if (!alt) circ(c, 518, 56, 26, '#232a52');
  else { circ(c, 492, 58, 6, '#e6d3ac'); circ(c, 514, 78, 4.5, '#e6d3ac'); }
  box(c, 0, 408, 580, 92, '#2c2344');                        // ground
  for (let i = 0; i < 9; i++) ell(c, 36 + i * 66, 452, 26, 7, '#382c54');
  // string lights (diff: one bulb missing)
  c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(290, 150, 580, 76);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 20 + t * 540, y = 88 + Math.sin(t * Math.PI) * 34 - t * 8;
    if (alt && i === 6) continue;
    circ(c, x, y + 10, 13, 'rgba(255,214,120,.25)');
    circ(c, x, y + 10, 6, ['#ffd678', '#ff9d76', '#9de2c0', '#f2a7c3'][i % 4]);
  }
  // big lantern (diff: colour)
  line(c, 92, 0, 92, 44, '#141126', 4);
  ell(c, 92, 96, 40, 52, alt ? '#8b5fd6' : '#e2543e');
  ell(c, 92, 96, 26, 52, alt ? '#a37fe0' : '#ef7a5c');
  ell(c, 92, 96, 12, 52, alt ? '#bda0ec' : '#f7a582');
  box(c, 74, 40, 36, 10, '#3a2c1e'); box(c, 74, 142, 36, 10, '#3a2c1e');
  line(c, 92, 152, 92, 182, '#e3c878', 4); circ(c, 92, 188, 6, '#e3c878');
  // small lanterns
  [[196, 130, '#e8a33c'], [420, 120, '#3fae8c']].forEach(([x, y, col]) => {
    line(c, x, 70, x, y - 34, '#141126', 3);
    ell(c, x, y, 24, 32, col); ell(c, x, y, 12, 32, 'rgba(255,255,255,.25)');
    box(c, x - 12, y - 36, 24, 7, '#3a2c1e'); box(c, x - 12, y + 29, 24, 7, '#3a2c1e');
  });
  // stall
  box(c, 170, 300, 240, 16, '#6b4a2c'); box(c, 182, 316, 216, 96, '#7d5836');
  box(c, 182, 316, 216, 14, '#8f683f');
  tri(c, 150, 236, 430, 236, 396, 178, '#c14f4f'); tri(c, 150, 236, 290, 236, 290, 178, '#e0a83c');
  tri(c, 290, 236, 430, 236, 396, 178, '#c14f4f');
  box(c, 186, 236, 10, 76, '#5d4030'); box(c, 384, 236, 10, 76, '#5d4030');
  // sign (diff: fish -> star)
  rr(c, 248, 158, 84, 56, 8); c.fillStyle = '#f7ead2'; c.fill();
  rr(c, 248, 158, 84, 56, 8); c.strokeStyle = '#6b4a2c'; c.lineWidth = 5; c.stroke();
  if (alt) star(c, 290, 186, 20, '#e0a83c');
  else { ell(c, 286, 186, 24, 13, '#3f8cae'); tri(c, 306, 186, 326, 172, 326, 200, '#3f8cae');
         circ(c, 274, 182, 3.5, '#fff'); }
  // goods on stall: jars, fruit, skewers
  [[210, '#e2543e'], [244, '#e8a33c'], [278, '#7fae7a']].forEach(([x, col]) => {
    rr(c, x - 14, 262, 28, 38, 6); c.fillStyle = col; c.fill(); box(c, x - 15, 256, 30, 8, '#3a2c1e'); });
  for (let i = 0; i < 5; i++) circ(c, 326 + (i % 3) * 24, 288 - Math.floor(i / 3) * 20, 12, '#f08c3c');
  ell(c, 350, 300, 44, 8, '#5d4030');
  // crates + cat (diff: scarf)
  box(c, 52, 372, 92, 66, '#8a6238'); box(c, 64, 330, 76, 46, '#9c7142');
  line(c, 52, 405, 144, 405, '#6b4a2c', 4); line(c, 98, 372, 98, 438, '#6b4a2c', 4);
  cat(c, 142, 410, 1.0, '#8d93a8', null);
  if (alt) { rr(c, 116, 390, 38, 15, 7); c.fillStyle = '#e2543e'; c.fill();
             box(c, 140, 402, 13, 30, '#e2543e');
             line(c, 143, 432, 143, 442, '#e2543e', 3); line(c, 150, 432, 150, 442, '#e2543e', 3); }
  // balloons (diff: one popped)
  const balloon = (x, y, col) => { ell(c, x, y, 26, 32, col);
    ell(c, x - 9, y - 11, 8, 12, 'rgba(255,255,255,.45)');
    tri(c, x - 5, y + 34, x + 5, y + 34, x, y + 42, col);
    c.beginPath(); c.moveTo(x, y + 42); c.quadraticCurveTo(x - 12, y + 80, x + 4, y + 118);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.stroke(); };
  balloon(452, 238, '#e56b8c'); balloon(512, 262, '#5b9bd9');
  if (!alt) balloon(482, 206, '#f2c14e');
  // umbrella stall right (diff: stripe)
  line(c, 438, 330, 438, 452, '#3a2c1e', 6);
  const stripes = alt ? ['#3fae8c', '#f7ead2', '#3fae8c', '#f7ead2']
                      : ['#3fae8c', '#e2543e', '#3fae8c', '#e2543e'];
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(438, 316);
    c.arc(438, 360, 92, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
    c.closePath(); c.fillStyle = stripes[i]; c.fill();
  }
  box(c, 392, 428, 96, 14, '#6b4a2c');
  [[412, '#f2c14e'], [440, '#e56b8c'], [468, '#9de2c0']].forEach(([x, col]) => circ(c, x, 416, 12, col));
  // paper fan + stools
  ell(c, 250, 452, 30, 9, '#5d4030'); ell(c, 340, 458, 30, 9, '#5d4030');
}

// ---------- picture 3: harbor ----------
function drawHarbor(c, alt) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#aee0f2'); sky.addColorStop(1, '#e8f6ec');
  box(c, 0, 0, 580, 500, sky);
  // sun + cloud (diff: cloud covers sun)
  circ(c, 162, 78, 34, '#ffd968'); circ(c, 162, 78, 44, 'rgba(255,217,104,.3)');
  const cloud = (x, y, s) => { ell(c, x, y, 40 * s, 17 * s, '#ffffff');
    ell(c, x - 26 * s, y + 5 * s, 26 * s, 13 * s, '#ffffff');
    ell(c, x + 28 * s, y + 5 * s, 28 * s, 14 * s, '#ffffff'); };
  cloud(330, 62, 0.9); cloud(66, 150, 0.7);
  if (alt) cloud(162, 82, 1.15);
  // gulls (diff: one missing)
  const gull = (x, y, s) => { c.beginPath();
    c.moveTo(x - 18 * s, y); c.quadraticCurveTo(x - 6 * s, y - 12 * s, x, y);
    c.quadraticCurveTo(x + 6 * s, y - 12 * s, x + 18 * s, y);
    c.strokeStyle = '#3d5a6b'; c.lineWidth = 3.4 * s; c.lineCap = 'round'; c.stroke(); };
  gull(408, 70, 1); gull(496, 116, 0.85);
  if (!alt) gull(452, 92, 1.1);
  // distant hills + sea
  ell(c, 60, 330, 190, 60, '#7fb08a'); ell(c, 540, 334, 170, 54, '#6ba37c');
  box(c, 0, 322, 580, 178, '#3f8cae');
  for (let i = 0; i < 14; i++) {
    const y = 344 + (i % 5) * 32, x = 24 + ((i * 83) % 520);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 7, x + 32, y);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.stroke();
  }
  // lighthouse (diff: stripe order)
  tri(c, 58, 322, 126, 322, 112, 150, '#f4efe2'); tri(c, 58, 322, 92, 322, 92, 150, '#e8e0cc');
  const stripeA = alt ? '#f4efe2' : '#d94f4f', stripeB = alt ? '#d94f4f' : '#f4efe2';
  box(c, 68, 262, 48, 30, stripeA); box(c, 74, 202, 38, 28, stripeB); box(c, 80, 158, 26, 20, stripeA);
  box(c, 70, 128, 44, 24, '#37424e'); circ(c, 92, 140, 9, '#ffe9a8');
  tri(c, 62, 128, 122, 128, 92, 100, '#d94f4f');
  rr(c, 84, 282, 17, 40, 7); c.fillStyle = '#37424e'; c.fill();
  ell(c, 92, 330, 66, 16, '#8d93a8'); ell(c, 60, 338, 34, 12, '#767e94');
  // big sailboat (diff: sail colour)
  line(c, 302, 150, 302, 348, '#6b4a2c', 6);
  tri(c, 310, 160, 310, 330, 392, 330, alt ? '#f2765c' : '#fdf6e3');
  tri(c, 294, 176, 294, 330, 228, 330, '#f2e3b8');
  line(c, 302, 150, 392, 330, 'rgba(60,50,40,.5)', 2);
  line(c, 302, 150, 228, 330, 'rgba(60,50,40,.5)', 2);
  tri(c, 302, 150, 302, 172, 330, 161, '#d94f4f');
  tri(c, 222, 348, 398, 348, 368, 392, '#8a5a36'); box(c, 222, 340, 176, 12, '#6b4a2c');
  circ(c, 272, 366, 9, '#f7ead2'); circ(c, 306, 366, 9, '#f7ead2'); circ(c, 340, 366, 9, '#f7ead2');
  // small boat (diff: number)
  tri(c, 140, 398, 292, 398, 262, 438, '#3f7f8c'); box(c, 140, 390, 152, 12, '#2f6472');
  rr(c, 196, 356, 52, 36, 5); c.fillStyle = '#f4efe2'; c.fill();
  box(c, 206, 364, 14, 14, '#aee0f2'); box(c, 228, 364, 14, 14, '#aee0f2');
  text(c, alt ? 'No. 9' : 'No. 4', 214, 418, 22, '#fdf6e3');
  line(c, 164, 390, 164, 344, '#6b4a2c', 5);
  tri(c, 168, 348, 168, 386, 196, 386, '#f2c14e');
  // flag pole right (diff: flag shape)
  line(c, 522, 120, 522, 330, '#6b4a2c', 6);
  if (alt) { tri(c, 522, 124, 522, 164, 574, 144, '#7d5ba6'); }
  else { box(c, 522, 124, 48, 30, '#3fae8c'); star(c, 546, 139, 9, '#fdf6e3'); }
  ell(c, 522, 336, 44, 13, '#8d93a8');
  // buoy (diff: stripe missing)
  ell(c, 478, 452, 30, 9, 'rgba(255,255,255,.45)');
  tri(c, 456, 448, 500, 448, 490, 398, '#e2543e'); tri(c, 456, 448, 478, 448, 478, 398, '#c9402e');
  if (!alt) box(c, 463, 420, 30, 12, '#fdf6e3');
  circ(c, 478, 394, 8, '#37424e'); circ(c, 478, 394, 4, '#ffd968');
  // crates on dock
  box(c, 0, 452, 150, 48, '#8a6238');
  for (let i = 0; i < 4; i++) line(c, 0, 464 + i * 12, 150, 464 + i * 12, '#75522e', 3);
  box(c, 22, 414, 44, 40, '#9c7142'); box(c, 72, 424, 38, 32, '#8a6238');
  circ(c, 44, 408, 11, '#f08c3c'); circ(c, 66, 410, 10, '#f2c14e');
}

// ---------- picture 4: greenhouse ----------
function drawGreenhouse(c, alt) {
  box(c, 0, 0, 580, 500, '#dcefd8');
  // glass panes
  for (let i = 0; i <= 4; i++) line(c, i * 145, 0, i * 145, 360, 'rgba(90,140,110,.4)', 5);
  for (let i = 0; i <= 3; i++) line(c, 0, i * 120, 580, i * 120, 'rgba(90,140,110,.4)', 5);
  tri(c, 0, 0, 580, 0, 290, 0, '#cfe8d2');
  circ(c, 84, 64, 28, 'rgba(255,217,104,.75)');
  // star in glass (diff: appears)
  if (alt) star(c, 502, 104, 22, '#e8a33c');
  else { ell(c, 502, 104, 30, 14, 'rgba(255,255,255,.8)');
         ell(c, 480, 112, 20, 11, 'rgba(255,255,255,.8)'); }
  box(c, 0, 392, 580, 108, '#9c7a52');                      // soil floor
  for (let i = 0; i < 16; i++) ell(c, 24 + (i * 71) % 540, 420 + (i % 4) * 20, 13, 5, '#86663f');
  // tall flower (diff: petal count)
  line(c, 302, 392, 302, 226, '#4e7d4a', 8);
  ell(c, 272, 322, 30, 13, '#5d9463'); ell(c, 334, 296, 30, 13, '#6fae72');
  const petals = alt ? 4 : 7;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
    ell(c, 302 + Math.cos(a) * 34, 196 + Math.sin(a) * 34, 22, 15, '#e56b8c');
  }
  circ(c, 302, 196, 24, '#8a5a2e'); circ(c, 302, 196, 15, '#a06a36');
  [[292, 188], [310, 202], [314, 186], [294, 206]].forEach(([x, y]) => circ(c, x, y, 3, '#6b4423'));
  // butterfly (diff: wing colour)
  const wing = alt ? '#5b7fd9' : '#f08c3c';
  ell(c, 428, 134, 24, 16, wing); ell(c, 468, 134, 24, 16, wing);
  ell(c, 432, 162, 18, 12, wing); ell(c, 464, 162, 18, 12, wing);
  circ(c, 424, 130, 5, '#fff3f6'); circ(c, 472, 130, 5, '#fff3f6');
  ell(c, 448, 150, 7, 22, '#37424e'); circ(c, 448, 126, 8, '#37424e');
  line(c, 444, 120, 432, 104, '#37424e', 3); line(c, 452, 120, 464, 104, '#37424e', 3);
  // bees (diff: second bee)
  const bee = (x, y) => { ell(c, x, y, 17, 13, '#f2c14e');
    box(c, x - 8, y - 12, 6, 24, '#37424e'); box(c, x + 3, y - 12, 6, 24, '#37424e');
    ell(c, x - 2, y - 17, 11, 7, 'rgba(255,255,255,.85)');
    circ(c, x - 13, y - 2, 3, '#37424e'); };
  bee(356, 282);
  if (alt) bee(408, 318);
  c.beginPath(); c.setLineDash([4, 6]);
  c.moveTo(300, 300); c.quadraticCurveTo(340, 262, 356, 282);
  c.strokeStyle = 'rgba(90,90,90,.5)'; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]);
  // watering can (diff: colour)
  const can = alt ? '#d94f4f' : '#3f8cae';
  rr(c, 84, 388, 76, 52, 10); c.fillStyle = can; c.fill();
  tri(c, 88, 402, 44, 376, 52, 362, can); circ(c, 48, 368, 11, can);
  c.beginPath(); c.arc(160, 414, 22, -1.3, 1.3); c.strokeStyle = can; c.lineWidth = 9; c.stroke();
  c.beginPath(); c.arc(122, 388, 26, Math.PI, 0); c.strokeStyle = can; c.lineWidth = 8; c.stroke();
  [[40, 396], [54, 410], [34, 420]].forEach(([x, y]) => ell(c, x, y, 4, 7, '#7fc4de'));
  // mushroom (diff: spots)
  rr(c, 188, 442, 32, 42, 10); c.fillStyle = '#f4ead2'; c.fill();
  c.beginPath(); c.arc(204, 448, 42, Math.PI, 0); c.closePath();
  c.fillStyle = '#c9402e'; c.fill();
  if (!alt) { circ(c, 182, 428, 8, '#fdf6e3'); circ(c, 214, 416, 10, '#fdf6e3');
              circ(c, 230, 436, 6, '#fdf6e3'); }
  // big pot (diff: stripes)
  c.beginPath(); c.moveTo(472, 398); c.lineTo(564, 398); c.lineTo(548, 472);
  c.lineTo(488, 472); c.closePath(); c.fillStyle = '#b45a3c'; c.fill();
  box(c, 464, 384, 108, 20, '#c96a48');
  if (alt) { box(c, 488, 418, 60, 10, '#f2e3b8'); box(c, 494, 440, 48, 10, '#f2e3b8'); }
  line(c, 518, 384, 518, 322, '#4e7d4a', 7);
  ell(c, 492, 348, 24, 12, '#5d9463'); ell(c, 544, 348, 24, 12, '#6fae72');
  flower(c, 518, 310, 17, '#f2c14e', '#c96a48');
  flower(c, 488, 330, 11, '#e56b8c', '#ffd968'); flower(c, 548, 330, 11, '#e56b8c', '#ffd968');
  // small pots row
  [[268, '#7d5ba6'], [330, '#e56b8c'], [392, '#f08c3c']].forEach(([x, col]) => {
    tri(c, x - 26, 438, x + 26, 438, x + 18, 482, '#a8623e'); box(c, x - 29, 428, 58, 13, '#b96f45');
    line(c, x, 428, x, 398, '#4e7d4a', 5);
    ell(c, x - 14, 412, 14, 8, '#5d9463'); ell(c, x + 14, 412, 14, 8, '#6fae72');
    flower(c, x, 390, 12, col, '#ffd968');
  });
  // hanging plant + tools
  line(c, 150, 0, 150, 84, '#6b4a2c', 3);
  tri(c, 118, 84, 182, 84, 168, 130, '#3f7f8c');
  ell(c, 128, 142, 12, 22, '#5d9463'); ell(c, 152, 152, 12, 26, '#6fae72'); ell(c, 174, 140, 12, 20, '#5d9463');
  line(c, 24, 300, 24, 392, '#8a5a36', 7); tri(c, 12, 392, 36, 392, 24, 428, '#9aa3b2');
}

// ---------- rendering ----------
function drawPanel(side) {
  const x = side ? PANEL.right : PANEL.left, y = PANEL.y;
  const shake = performance.now() < G.shakeUntil ? Math.sin(performance.now() / 18) * 5 : 0;
  c_save_translate(x + shake, y);
  rr(ctx, -6, -6, PANEL.w + 12, PANEL.h + 12, 16);
  ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.save(); rr(ctx, 0, 0, PANEL.w, PANEL.h, 10); ctx.clip();
  LEVELS[G.level].draw(ctx, side === 1);
  // found rings on both pictures
  const now = performance.now();
  LEVELS[G.level].diffs.forEach((d, i) => {
    if (!G.found.has(i)) return;
    const pulse = 1 + Math.sin(now / 240 + i) * 0.05;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, 7);
    ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, 7);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, d.x + d.r * 0.58, d.y - d.r * 0.58, 13, '#2e9e5b');
    text(ctx, '✓', d.x + d.r * 0.58, d.y - d.r * 0.57, 17, '#fff');
  });
  // hint lantern glow
  if (G.hintAt >= 0 && now < G.hintUntil) {
    const d = LEVELS[G.level].diffs[G.hintAt];
    const a = 0.35 + Math.sin(now / 130) * 0.2;
    circ(ctx, d.x, d.y, d.r + 26, 'rgba(255,214,104,' + a + ')');
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 8, 0, 7);
    ctx.setLineDash([8, 8]); ctx.strokeStyle = '#e8a33c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]);
  }
  // wrong-click X
  if (G.wrongAt && G.wrongAt.side === side && now - G.wrongAt.at < 650) {
    const { x: wx, y: wy } = G.wrongAt;
    line(ctx, wx - 16, wy - 16, wx + 16, wy + 16, '#d94f4f', 7);
    line(ctx, wx + 16, wy - 16, wx - 16, wy + 16, '#d94f4f', 7);
  }
  // keyboard magnifier
  if (G.cursor.side === side && G.showCursor) {
    ctx.beginPath(); ctx.arc(G.cursor.x, G.cursor.y, 30, 0, 7);
    ctx.strokeStyle = '#37424e'; ctx.lineWidth = 4; ctx.stroke();
    line(ctx, G.cursor.x + 21, G.cursor.y + 21, G.cursor.x + 40, G.cursor.y + 40, '#37424e', 8);
  }
  ctx.restore();
  text(ctx, side ? '— THE COPY —' : '— THE ORIGINAL —', PANEL.w / 2, -14, 17,
       side ? '#f2a7c3' : '#9de2c0');
  ctx.restore();
}
function c_save_translate(x, y) { ctx.save(); ctx.translate(x, y); }

function drawHUD() {
  box(ctx, 0, 0, W, H, '#241b33');
  // header
  text(ctx, 'THE COPYCAT ALBUM', 34, 38, 40, '#fdf6e3', 'left');
  text(ctx, 'Someone repainted your album. Spot the 7 changes in each picture — click either side!',
       34, 76, 20, '#cbb8e8', 'left', 'normal');
  text(ctx, LEVELS[G.level].name, 34, 108, 21, '#ffd968', 'left');
  // score / combo / hints (top right)
  text(ctx, 'SCORE ' + G.score, W - 34, 34, 30, '#fdf6e3', 'right');
  if (G.combo > 1) text(ctx, 'COMBO ×' + G.combo + ' 🔥', W - 34, 68, 23, '#ff9d76', 'right');
  text(ctx, '💡 hints: ' + G.hints + '  (H)', W - 34, 100, 20, '#cbb8e8', 'right', 'normal');
  // candle timer bar
  const frac = Math.max(0, G.timeLeft / LEVELS[G.level].time);
  rr(ctx, 34, 120, W - 68, 13, 7); ctx.fillStyle = '#3a2c54'; ctx.fill();
  rr(ctx, 34, 120, (W - 68) * frac, 13, 7);
  ctx.fillStyle = frac < 0.22 ? '#d94f4f' : frac < 0.45 ? '#e8a33c' : '#2e9e5b'; ctx.fill();
  text(ctx, Math.ceil(G.timeLeft) + 's', W / 2, 127, 15, '#fff');
  // found checklist (bottom)
  const diffs = LEVELS[G.level].diffs;
  text(ctx, 'FOUND ' + G.found.size + ' / 7', 34, 682, 26, '#fdf6e3', 'left');
  diffs.forEach((d, i) => {
    const x = 220 + i * 52;
    circ(ctx, x, 682, 19, G.found.has(i) ? '#2e9e5b' : '#3a2c54');
    text(ctx, G.found.has(i) ? '✓' : '?', x, 683, 20, G.found.has(i) ? '#fff' : '#8d7bb5');
  });
  const last = G.lastLabel;
  if (last) text(ctx, '✓ ' + last, 34, 722, 21, '#9de2c0', 'left', 'italic');
  else text(ctx, 'Click a difference on either picture. Wrong clicks cost 5 seconds!',
            34, 722, 20, '#8d7bb5', 'left', 'normal');
  text(ctx, 'H hint · P pause · R restart · M mute · arrows + Enter',
       W - 34, 722, 18, '#8d7bb5', 'right', 'normal');
  text(ctx, 'Picture ' + (G.level + 1) + ' of 4', W - 34, 682, 22, '#cbb8e8', 'right');
  if (G.mistakes) text(ctx, 'mistakes: ' + G.mistakes, W - 34, 756, 17, '#a88fc4', 'right', 'normal');
}

function drawBanner(now) {
  if (now > G.bannerUntil || G.mode !== 'playing' || SHOT) return;
  const a = Math.min(1, (G.bannerUntil - now) / 500);
  ctx.globalAlpha = a;
  rr(ctx, W / 2 - 330, 300, 660, 104, 18); ctx.fillStyle = 'rgba(25,18,40,.88)'; ctx.fill();
  text(ctx, LEVELS[G.level].name, W / 2, 336, 34, '#ffd968');
  text(ctx, 'Find 7 changes before the candle burns down!', W / 2, 374, 22, '#fdf6e3', 'center', 'normal');
  ctx.globalAlpha = 1;
}
function overlay(title, lines, button) {
  box(ctx, 0, 0, W, H, 'rgba(20,14,34,.72)');
  rr(ctx, W / 2 - 360, 210, 720, 380, 24); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  rr(ctx, W / 2 - 360, 210, 720, 380, 24); ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = 6; ctx.stroke();
  text(ctx, title, W / 2, 282, 46, '#3a2c54');
  lines.forEach((s, i) => text(ctx, s, W / 2, 344 + i * 38, 24, '#5d4a7a', 'center', 'normal'));
  rr(ctx, W / 2 - 170, 486, 340, 62, 31); ctx.fillStyle = '#2e9e5b'; ctx.fill();
  text(ctx, button, W / 2, 518, 27, '#fff');
  G.button = { x: W / 2 - 170, y: 486, w: 340, h: 62 };
}
function drawOverlay() {
  if (G.mode === 'paused') overlay('Paused ☕', ['The candle waits for you.'], 'Keep spotting');
  else if (G.mode === 'clear') {
    const stars = G.mistakes === 0 ? '★★★' : G.mistakes <= 2 ? '★★☆' : '★☆☆';
    overlay('Picture restored! ' + stars, [
      'All 7 changes found with ' + Math.ceil(G.timeLeft) + 's to spare.',
      'Time bonus +' + G.lastBonus + ' · Score ' + G.score,
      G.level < 3 ? 'Next: ' + LEVELS[G.level + 1].name : 'That was the last picture…',
    ], G.level < 3 ? 'Next picture →' : 'Finish the album →');
  } else if (G.mode === 'over') {
    overlay('The candle went out 🕯', [
      'You found ' + G.found.size + ' of 7 changes.',
      'The copycat keeps this one… for now.',
      'Score ' + G.score,
    ], 'Try this picture again');
  } else if (G.mode === 'done') {
    overlay('Album restored! 🏆', [
      'All four pictures are true again.',
      'Final score ' + G.score + ' · best combo ×' + G.bestCombo,
      'The copycat has retired. Probably.',
    ], 'Play the album again');
  } else G.button = null;
}

function render(now) {
  drawHUD();
  drawPanel(0); drawPanel(1);
  // particles + floaters
  G.particles = G.particles.filter(p => now - p.born < p.life * 1000);
  G.particles.forEach(p => {
    const t = (now - p.born) / 1000;
    circ(ctx, p.x + p.vx * t, p.y + p.vy * t + 220 * t * t, p.r, p.color);
  });
  G.floaters = G.floaters.filter(f => now - f.born < 1100);
  G.floaters.forEach(f => {
    const t = (now - f.born) / 1000;
    ctx.globalAlpha = 1 - t / 1.1;
    text(ctx, f.s, f.x, f.y - t * 56, 30, f.color);
    ctx.globalAlpha = 1;
  });
  drawBanner(now);
  drawOverlay();
}

// ---------- play ----------
function pick(side, lx, ly) {
  if (G.mode !== 'playing') return;
  const diffs = LEVELS[G.level].diffs;
  const hit = diffs.findIndex((d, i) =>
    !G.found.has(i) && Math.hypot(lx - d.x, ly - d.y) <= d.r + 14);
  const px = (side ? PANEL.right : PANEL.left) + lx, py = PANEL.y + ly;
  if (hit >= 0) {
    G.found.add(hit); G.totalFound++;
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    const pts = 100 + (G.combo - 1) * 25;
    G.score += pts; G.lastLabel = diffs[hit].label;
    if (G.hintAt === hit) G.hintAt = -1;
    sfx.found(G.combo);
    burst(px, py, ['#2e9e5b', '#ffd968', '#f2a7c3', '#9de2c0']);
    floater(px, py - 30, '+' + pts, '#2e9e5b');
    if (G.found.size === 7) {
      G.lastBonus = Math.ceil(G.timeLeft) * 5;
      G.score += G.lastBonus; G.mode = 'clear'; sfx.clear();
      burst(W / 2, 360, ['#ffd968', '#e56b8c', '#5b9bd9', '#2e9e5b']);
    }
  } else {
    // clicking an already-found ring is forgiven
    const already = diffs.some((d, i) =>
      G.found.has(i) && Math.hypot(lx - d.x, ly - d.y) <= d.r + 14);
    if (already) return;
    G.mistakes++; G.combo = 0; G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.wrongAt = { side, x: lx, y: ly, at: performance.now() };
    G.shakeUntil = performance.now() + 320;
    floater(px, py - 24, '−5s', '#d94f4f');
    sfx.wrong();
    if (G.timeLeft <= 0) { G.mode = 'over'; sfx.lose(); }
  }
}
function useHint() {
  if (G.mode !== 'playing' || G.hints <= 0) return;
  const left = LEVELS[G.level].diffs.map((d, i) => i).filter(i => !G.found.has(i));
  if (!left.length) return;
  G.hints--; G.hintAt = left[Math.floor(Math.random() * left.length)];
  G.hintUntil = performance.now() + 2600;
  G.timeLeft = Math.max(1, G.timeLeft - 8);
  G.combo = 0; sfx.hint();
  floater(W / 2, 190, '💡 −8s', '#e8a33c');
}
function advance() {
  if (G.mode === 'paused') G.mode = 'playing';
  else if (G.mode === 'clear') {
    if (G.level < 3) startLevel(G.level + 1, true);
    else { G.mode = 'done'; }
  } else if (G.mode === 'over') startLevel(G.level, true);
  else if (G.mode === 'done') startLevel(0, false);
}
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (G.mode !== 'playing') {
    if (G.button && x >= G.button.x && x <= G.button.x + G.button.w &&
        y >= G.button.y && y <= G.button.y + G.button.h) advance();
    return;
  }
  G.showCursor = false;
  for (const side of [0, 1]) {
    const px = side ? PANEL.right : PANEL.left;
    if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      pick(side, x - px, y - PANEL.y); return;
    }
  }
});
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') muted = !muted;
  else if (k === 'p' || k === 'escape') {
    if (G.mode === 'playing') G.mode = 'paused';
    else if (G.mode === 'paused') G.mode = 'playing';
  }
  else if (k === 'r' && G.mode === 'playing') startLevel(G.level, true);
  else if (k === 'enter' || k === ' ') {
    if (G.mode !== 'playing') advance();
    else pick(G.cursor.side, G.cursor.x, G.cursor.y);
  } else if (k.startsWith('arrow')) {
    G.showCursor = true;
    const step = e.shiftKey ? 8 : 26;
    if (k === 'arrowleft') { G.cursor.x -= step; if (G.cursor.x < 0) { G.cursor.side = 0; G.cursor.x = PANEL.w - 20; } }
    if (k === 'arrowright') { G.cursor.x += step; if (G.cursor.x > PANEL.w) { G.cursor.side = 1; G.cursor.x = 20; } }
    if (k === 'arrowup') G.cursor.y = Math.max(16, G.cursor.y - step);
    if (k === 'arrowdown') G.cursor.y = Math.min(PANEL.h - 16, G.cursor.y + step);
    e.preventDefault();
  }
});

// ---------- deterministic screenshot scenes ----------
if (SHOT) {
  const scenes = { cafe: 0, market: 1, harbor: 2, greenhouse: 3, win: 3 };
  startLevel(scenes[SHOT] ?? 0, false);
  G.bannerUntil = 0; G.score = 850; G.combo = 3; G.bestCombo = 3;
  G.timeLeft = LEVELS[G.level].time * 0.62;
  [0, 3, 5].forEach(i => G.found.add(i));
  G.lastLabel = LEVELS[G.level].diffs[5].label;
  if (SHOT === 'win') {
    LEVELS[G.level].diffs.forEach((d, i) => G.found.add(i));
    G.score = 3425; G.lastBonus = 340; G.mode = 'done';
  }
}

window.__album = { G, LEVELS, pick, useHint, startLevel };
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.mode === 'playing' && !SHOT) {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; G.mode = 'over'; sfx.lose(); }
  }
  render(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
