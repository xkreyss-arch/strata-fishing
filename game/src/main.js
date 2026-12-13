// STRATA — a cutaway lake where every fish telegraphs its pull.
// Cast into a depth band, watch the sinker stop where the species live,
// then read the fight: GIVE LINE when it runs, HOLD when it shakes.
import { SPECIES, speciesById, drawFish } from './fish.js';
import { drawSky, TIMES, TIME_ORDER } from './sky.js';
import { drawWater, depthY, BANDS } from './water.js';
import { drawDockAndAngler, drawLine, rodTip, drawCastArc, castPoint } from './rod.js';
import { newFight, answer, tickFight } from './tension.js';
import { drawTitle, drawCounter, drawDock, drawTelegraph, drawTension, drawHint, drawBanner, buttons, DOCK_W } from './ui.js';
import { sfx, ensureAudio } from './audio.js';

const W = 1280, H = 800, WATER_W = W - DOCK_W;
const SURFACE = 248, BOTTOM = H;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 7);
function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

const SINKERS = {
  light:  { name: 'Light sinker',  depth: 3.0,  band: 0 },
  medium: { name: 'Medium sinker', depth: 6.6,  band: 1 },
  heavy:  { name: 'Heavy sinker',  depth: 11.4, band: 2 },
  abyss:  { name: 'Abyss sinker',  depth: 16.2, band: 3 },
};
const SHOP = [
  { id: 'heavy',  kind: 'sinker', name: 'Heavy sinker',  desc: '11m · drop-off zander', price: 40 },
  { id: 'abyss',  kind: 'sinker', name: 'Abyss sinker',  desc: '16m · catfish, burbot', price: 90 },
  { id: 'carbon', kind: 'rod',    name: 'Carbon rod',    desc: 'longer cast, softer tension', price: 60 },
  { id: 'glow',   kind: 'bait',   name: 'Glow bait',     desc: 'deep fish bite twice as fast', price: 35 },
];

const state = {
  time: 'dusk',
  phase: 'idle', // idle charging flying sinking waiting bite fight banner
  caught: 0, coins: 25, dayWorth: 0, bestKg: 0, log: [],
  sinker: 'medium', gear: { light: true, medium: true }, activeGear: null,
  power: 0, chargeDir: 1, lure: null, flyT: 0, castFrom: null, castPower: 0,
  biteTimer: 0, biteWindow: 0, approaching: null, fight: null,
  banner: null, bannerTimer: 0, landed: null, message: '',
  particles: [],
};

// Ambient fish: one or two per species cruising their band.
const ambient = SPECIES.flatMap((sp, i) => [0, 1].map((k) => ({
  sp, phase: rng() * 10 + i * 2 + k * 5, speed: 14 + rng() * 16, lane: (rng() - 0.5) * 1.6,
})));

function activeBand() { return SINKERS[state.sinker].band; }
function lureDepth() { return SINKERS[state.sinker].depth; }

function startCharge() {
  if (state.phase !== 'idle') return;
  ensureAudio();
  state.phase = 'charging'; state.power = 0.15; state.chargeDir = 1;
}
function releaseCast() {
  if (state.phase !== 'charging') return;
  const tip = rodTip(SURFACE, 0);
  state.castFrom = tip;
  state.castPower = (270 + state.power * 250) * (state.gear.carbon ? 1.18 : 1);
  state.flyT = 0;
  state.phase = 'flying';
  sfx.cast();
}
function hook() {
  if (state.phase === 'bite' && state.approaching) {
    state.fight = newFight(state.approaching, rng);
    state.phase = 'fight';
    sfx.bite();
  }
}
function answerFight(choice) {
  if (state.phase !== 'fight' || !state.fight) return;
  const res = answer(state.fight, choice);
  if (res === 'right') sfx.right(); else sfx.wrong();
  splash(state.lure.x, state.lure.y, res === 'right' ? 10 : 18);
  checkFightEnd();
}
function checkFightEnd() {
  const f = state.fight;
  if (!f) return;
  if (f.phase === 'caught') landFish();
  else if (f.phase === 'snapped') {
    sfx.snap();
    showBanner('LINE SNAPPED', `the ${f.species.name.toLowerCase()} read you better — watch the telegraph`, '#ff8a76');
    state.fight = null; state.lure = null; state.phase = 'banner';
  }
}
function landFish() {
  const sp = state.fight.species;
  const kg = sp.kg[0] + rng() * (sp.kg[1] - sp.kg[0]);
  const coins = Math.round(sp.coins * (0.7 + kg / sp.kg[1] * 0.7));
  const depth = state.lure ? state.lure.depth : lureDepth();
  state.caught += 1; state.coins += coins; state.dayWorth += coins;
  state.bestKg = Math.max(state.bestKg, kg);
  state.log.push({ species: sp, kg, depth, coins });
  state.landed = { species: sp, kg, coins, x: 330, y: SURFACE - 34 };
  splash(330, SURFACE, 26);
  sfx.caught(); setTimeout(() => sfx.coin(), 260);
  showBanner(`${sp.name.toUpperCase()} LANDED`, `${kg.toFixed(1)} kg from ${depth.toFixed(0)}m · +◉${coins} · caught today: ${state.caught}`);
  state.fight = null; state.lure = null; state.phase = 'banner';
}
function showBanner(title, sub, col) {
  state.banner = { title, sub, col }; state.bannerTimer = 2.6;
}
function splash(x, y, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (rng() - 0.5) * 190, vy: -rng() * 190 - 30,
      life: 0.7 + rng() * 0.5, r: 2 + rng() * 3.4,
    });
  }
}

function pickBiter() {
  const depth = lureDepth();
  const pool = SPECIES.filter((sp) => depth >= sp.depth[0] - 1.2 && depth <= sp.depth[1] + 1.2);
  const awake = pool.filter((sp) => sp.times.includes(state.time));
  const list = awake.length ? awake : pool;
  return list[Math.floor(rng() * list.length)] || speciesById('perch');
}

function update(dt, t) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.phase === 'charging') {
    state.power += state.chargeDir * dt * 0.85;
    if (state.power > 1) { state.power = 1; state.chargeDir = -1; }
    if (state.power < 0.08) { state.power = 0.08; state.chargeDir = 1; }
  } else if (state.phase === 'flying') {
    state.flyT += dt;
    const p = castPoint(state.castFrom, state.castPower, 0.72, state.flyT);
    state.lure = { x: p.x, y: p.y, depth: 0 };
    if (p.y >= SURFACE && state.flyT > 0.3) {
      state.lure.x = Math.min(p.x, WATER_W - 70);
      state.lure.y = SURFACE + 4;
      state.phase = 'sinking';
      splash(state.lure.x, SURFACE, 16);
      sfx.plip();
    }
  } else if (state.phase === 'sinking') {
    const targetY = depthY(lureDepth(), SURFACE, BOTTOM);
    state.lure.y += (targetY - state.lure.y) * Math.min(1, dt * 1.6) + dt * 26;
    state.lure.depth = lureDepth() * Math.min(1, (state.lure.y - SURFACE) / (targetY - SURFACE));
    if (Math.abs(state.lure.y - targetY) < 6) {
      state.lure.y = targetY; state.lure.depth = lureDepth();
      state.phase = 'waiting';
      state.approaching = pickBiter();
      const deep = lureDepth() > 9;
      state.biteTimer = (2.2 + rng() * 3.4) * (deep && state.gear.glow ? 0.5 : 1);
    }
  } else if (state.phase === 'waiting') {
    state.biteTimer -= dt;
    state.lure.y = depthY(lureDepth(), SURFACE, BOTTOM) + Math.sin(t * 2.4) * 5;
    if (state.biteTimer <= 0) {
      state.phase = 'bite'; state.biteWindow = 0.95;
      sfx.bite();
      splash(state.lure.x, SURFACE, 8);
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    state.lure.y += Math.sin(t * 30) * 1.6;
    if (state.biteWindow <= 0) {
      state.phase = 'idle'; state.lure = null;
      showBanner('IT SPAT THE HOOK', 'press SPACE the instant the ! flashes', '#ffb35c');
      state.phase = 'banner';
    }
  } else if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    const ev = tickFight(f, dt);
    // fish surges away on a give tell, shakes on hold; line follows
    const surge = Math.sin(t * 3.1) * 26;
    state.lure.x += ((state.fightX || 580) + surge - state.lure.x) * dt * 2.2;
    state.lure.y += (depthY(Math.max(0.8, lureDepth() - f.stamina * 2.4), SURFACE, BOTTOM) - state.lure.y) * dt * 1.4;
    if (ev === 'late') sfx.wrong();
    checkFightEnd();
  } else if (state.phase === 'banner') {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) { state.banner = null; state.landed = null; state.phase = 'idle'; }
  }
}

function drawAmbient(t) {
  for (const a of ambient) {
    if (state.phase === 'fight' && state.fight && a.sp === state.fight.species) continue;
    const awake = a.sp.times.includes(state.time);
    const span = WATER_W - 240;
    const cyc = ((t * a.speed + a.phase * 130) % (span * 2));
    const x = 150 + (cyc < span ? cyc : span * 2 - cyc);
    const dir = cyc < span ? 1 : -1;
    const depth = (a.sp.depth[0] + a.sp.depth[1]) / 2 + a.lane + Math.sin(t * 0.9 + a.phase) * 0.35;
    const y = depthY(depth, SURFACE, BOTTOM);
    const isBiter = (state.phase === 'waiting' || state.phase === 'bite') && state.approaching === a.sp;
    if (isBiter && state.lure) {
      // the interested fish turns toward the lure
      const bx = state.lure.x - 86 + Math.sin(t * 2) * 8;
      drawFish(ctx, a.sp, bx, state.lure.y + 6, 1, 1.05, Math.sin(t * 6) * 0.4);
      continue;
    }
    drawFish(ctx, a.sp, x, y, dir, 0.92, Math.sin(t * 3 + a.phase) * 0.25, awake ? 0.96 : 0.34);
  }
}

function drawLure(t) {
  if (!state.lure) return;
  const { x, y } = state.lure;
  if (state.phase === 'fight' && state.fight) return; // fish drawn instead
  // sinker weight + glowing bait
  ctx.fillStyle = '#39434c';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.gear.glow ? '#b8ff9e' : '#ffcf5c';
  ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
  if (state.gear.glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 44);
    g.addColorStop(0, 'rgba(160,255,150,0.5)'); g.addColorStop(1, 'rgba(160,255,150,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 46, y - 46, 92, 92);
  }
  // worm tail
  ctx.strokeStyle = '#e88ca0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 4);
  ctx.quadraticCurveTo(x + Math.sin(t * 7) * 7, y + 16, x + Math.sin(t * 7 + 1) * 10, y + 26);
  ctx.stroke();
  if (state.phase === 'waiting' || state.phase === 'sinking') {
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(6,24,36,0.65)';
    const label = `${SINKERS[state.sinker].name} · ${lureDepth().toFixed(0)}m`;
    const w = ctx.measureText(label).width + 22;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 44, w, 26, 13); ctx.fill();
    ctx.fillStyle = '#ffe2a0'; ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 26);
    ctx.textAlign = 'left';
  }
  if (state.phase === 'bite') {
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillStyle = '#ffd76e';
    ctx.strokeStyle = 'rgba(90,40,0,0.8)'; ctx.lineWidth = 6;
    const by = Math.max(SURFACE - 26, y - 64) + Math.sin(t * 16) * 4;
    ctx.textAlign = 'center';
    ctx.strokeText('!', x, by); ctx.fillText('!', x, by);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(255,215,110,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 30 + Math.sin(t * 12) * 6, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawFightFish(t) {
  if (state.phase !== 'fight' || !state.fight || !state.lure) return;
  const f = state.fight;
  const thrash = Math.sin(t * 11) * (0.4 + f.tension * 0.7);
  drawFish(ctx, f.species, state.lure.x, state.lure.y, -1, 1.45, thrash);
  // hook point + bubbles
  ctx.fillStyle = 'rgba(240,250,252,0.8)';
  for (let i = 0; i < 7; i++) {
    const bx = state.lure.x - f.species.len * 0.55 + Math.sin(t * 5 + i * 2) * 12;
    const by = state.lure.y - 16 - ((t * 46 + i * 23) % 66);
    ctx.globalAlpha = 0.75 - ((t * 46 + i * 23) % 66) / 100;
    ctx.beginPath(); ctx.arc(bx, by, 2.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // species + weight label over the fish
  ctx.font = '900 21px system-ui, sans-serif';
  const label = `${f.species.name} · ${state.lure.depth ? state.lure.depth.toFixed(0) : lureDepth().toFixed(0)}m`;
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = 'rgba(6,24,36,0.72)';
  ctx.beginPath(); ctx.roundRect(state.lure.x - w / 2, state.lure.y - 92, w, 34, 17); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.fillText(label, state.lure.x, state.lure.y - 68);
  ctx.textAlign = 'left';
}

function drawHeadlamp() {
  if (state.time !== 'night') return;
  const x = 188, y = SURFACE - 128;
  const g = ctx.createRadialGradient(x, y, 8, x + 330, SURFACE + 190, 460);
  g.addColorStop(0, 'rgba(255,238,180,0.60)'); g.addColorStop(1, 'rgba(255,238,180,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 560, SURFACE + 330);
  ctx.lineTo(x + 300, SURFACE + 470);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function render(t) {
  buttons.length = 0;
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, WATER_W, SURFACE, state.time, t);
  drawWater(ctx, WATER_W, SURFACE, BOTTOM, state.time, t, activeBand());
  drawAmbient(t);
  const bend = state.phase === 'fight' && state.fight ? 0.35 + state.fight.tension * 0.6
    : state.phase === 'charging' ? state.power * 0.45 : 0.06;
  drawDockAndAngler(ctx, SURFACE, bend, state.time, t);
  drawHeadlamp();
  const tip = rodTip(SURFACE, bend);
  if (state.phase === 'charging' || state.phase === 'idle') {
    const power = state.phase === 'charging' ? 270 + state.power * 250 : 420;
    if (state.phase === 'charging') drawCastArc(ctx, tip, power * (state.gear.carbon ? 1.18 : 1), 0.72);
  }
  if (state.lure && state.phase !== 'idle') {
    const tension = state.phase === 'fight' && state.fight ? state.fight.tension : 0.3;
    const end = state.phase === 'fight' && state.fight
      ? { x: state.lure.x - state.fight.species.len * 0.62, y: state.lure.y - 4 }
      : state.lure;
    drawLine(ctx, tip, end, tension, SURFACE, t);
  }
  drawLure(t);
  drawFightFish(t);
  if (state.landed) {
    drawFish(ctx, state.landed.species, state.landed.x, state.landed.y, -1, 1.2, Math.sin(t * 9) * 0.5);
    ctx.strokeStyle = 'rgba(245,250,252,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(state.landed.x - 52, state.landed.y); ctx.stroke();
  }
  // splash particles
  ctx.fillStyle = 'rgba(235,250,252,0.9)';
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // dock background strip so the panel sits on land, not water
  ctx.fillStyle = state.time === 'night' ? '#0a182c' : '#274b5e';
  ctx.fillRect(WATER_W, 0, DOCK_W, H);
  drawTitle(ctx, TIMES[state.time].label);
  if (state.phase === 'fight' && state.fight) {
    drawTension(ctx, W, state.fight);
    drawTelegraph(ctx, W, H, state.fight, t);
  } else {
    drawCounter(ctx, W, state);
  }
  drawDock(ctx, W, H, state, SHOP);
  if (state.banner) drawBanner(ctx, W, H, state.banner.title, state.banner.sub, state.banner.col);
  else if (state.phase === 'idle') drawHint(ctx, W, H, 'HOLD SPACE to cast · 1–4 sinker depth · T time of day');
  else if (state.phase === 'charging') drawHint(ctx, W, H, `RELEASE to cast into the ${BANDS[activeBand()].name} (${lureDepth().toFixed(0)}m)`);
  else if (state.phase === 'waiting') drawHint(ctx, W, H, `${state.approaching.name} is circling at ${lureDepth().toFixed(0)}m…`);
  else if (state.phase === 'bite') drawHint(ctx, W, H, 'SPACE — HOOK IT!');
}

// ---- deterministic screenshot states: real game states, posed ----
function poseShot(name) {
  const log3 = [
    { species: speciesById('perch'), kg: 0.8, depth: 3, coins: 6 },
    { species: speciesById('trout'), kg: 2.4, depth: 7, coins: 15 },
    { species: speciesById('pike'), kg: 3.9, depth: 3, coins: 18 },
  ];
  if (name === 'cover') {
    state.time = 'dusk'; state.caught = 7; state.coins = 84; state.dayWorth = 96; state.bestKg = 3.9;
    state.log = log3; state.sinker = 'medium';
    state.phase = 'fight';
    state.fight = newFight(speciesById('trout'), rng);
    state.fight.step = 1; state.fight.tension = 0.66; state.fight.stamina = 0.44; state.fight.timer = 0.82;
    state.lure = { x: 588, y: depthY(6.4, SURFACE, BOTTOM), depth: 6.4 };
    state.fightX = 588;
  } else if (name === 'cast') {
    state.time = 'dawn'; state.caught = 2; state.coins = 47; state.dayWorth = 21; state.bestKg = 1.1;
    state.log = log3.slice(0, 2); state.sinker = 'heavy'; state.gear.heavy = true;
    state.phase = 'charging'; state.power = 0.72;
  } else if (name === 'night') {
    state.time = 'night'; state.caught = 9; state.coins = 132; state.dayWorth = 158; state.bestKg = 8.6;
    state.log = [...log3, { species: speciesById('zander'), kg: 3.1, depth: 11, coins: 22 }];
    state.sinker = 'abyss'; state.gear.abyss = true; state.gear.glow = true;
    state.phase = 'fight';
    state.fight = newFight(speciesById('catfish'), rng);
    state.fight.step = 0; state.fight.tension = 0.86; state.fight.stamina = 0.3; state.fight.timer = 0.6;
    state.lure = { x: 660, y: depthY(15.2, SURFACE, BOTTOM), depth: 15.2 };
    state.fightX = 660;
  } else if (name === 'log') {
    state.time = 'day'; state.caught = 12; state.coins = 176; state.dayWorth = 212; state.bestKg = 8.6;
    state.log = [...log3,
      { species: speciesById('zander'), kg: 3.1, depth: 11, coins: 22 },
      { species: speciesById('catfish'), kg: 8.6, depth: 16, coins: 41 }];
    state.sinker = 'medium';
    state.phase = 'banner';
    state.landed = { species: speciesById('trout'), kg: 2.9, coins: 17, x: 352, y: SURFACE - 40 };
    state.banner = { title: 'RAINBOW TROUT LANDED', sub: '2.9 kg from 7m · +◉17 · caught today: 12 · day worth ◉212' };
    state.bannerTimer = 99;
  }
}
if (SHOT) poseShot(SHOT);

// ---- input: keyboard and mouse ----
function pressAction() {
  ensureAudio();
  if (state.phase === 'idle') startCharge();
  else if (state.phase === 'bite') hook();
}
function releaseAction() { if (state.phase === 'charging') releaseCast(); }
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  else if (e.code === 'ArrowLeft' || e.code === 'KeyA') answerFight('give');
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') answerFight('hold');
  else if (e.code === 'KeyT') {
    state.time = TIME_ORDER[(TIME_ORDER.indexOf(state.time) + 1) % TIME_ORDER.length];
    sfx.click();
  } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const id = ['light', 'medium', 'heavy', 'abyss'][Number(e.code.slice(-1)) - 1];
    if (state.gear[id]) { state.sinker = id; sfx.click(); }
  }
});
addEventListener('keyup', (e) => { if (e.code === 'Space') releaseAction(); });
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', (e) => {
  const p = toLogical(e);
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { buyOrUse(b.id); return; }
  }
  if (state.phase === 'fight') { answerFight(p.x < WATER_W / 2 ? 'give' : 'hold'); return; }
  pressAction();
});
canvas.addEventListener('pointerup', () => releaseAction());
function buyOrUse(id) {
  const item = SHOP.find((s) => `shop:${s.id}` === id);
  if (!item) return;
  ensureAudio();
  if (state.gear[item.id]) {
    if (item.kind === 'sinker') state.sinker = item.id;
    else state.activeGear = item.id;
    sfx.click();
  } else if (state.coins >= item.price) {
    state.coins -= item.price;
    state.gear[item.id] = true;
    if (item.kind === 'sinker') state.sinker = item.id; else state.activeGear = item.id;
    sfx.coin();
  } else {
    sfx.wrong();
  }
}

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = SHOT ? 2.4 : now / 1000;
  if (!SHOT) update(dt, t);
  // letterbox the 1280x800 stage
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#07131f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  render(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
