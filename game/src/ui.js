// HUD: title, catch counter, the right-hand dock (day log + shop), the
// telegraph panel and the tension bar. Panels hug the edges — the water
// stays the picture.
import { drawFish } from './fish.js';
import { snapRisk, currentTell } from './tension.js';

export const DOCK_W = 304;
export const buttons = []; // {x,y,w,h,id} rebuilt each frame for mouse play

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(7,22,34,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,235,0.35)'; ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawTitle(ctx, timeLabel) {
  ctx.textAlign = 'left';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(6,20,32,0.45)';
  ctx.fillText('STRATA', 27, 57);
  ctx.fillStyle = '#f4fbff';
  ctx.fillText('STRATA', 24, 54);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(244,251,255,0.92)';
  ctx.fillStyle='rgba(6,20,32,0.55)'; ctx.fillText('every fish telegraphs its pull', 27, 81);
  ctx.fillStyle='rgba(244,251,255,0.95)'; ctx.fillText('every fish telegraphs its pull', 26, 80);
  // time chip
  ctx.font = '800 15px system-ui, sans-serif';
  const label = `◐ ${timeLabel}  ·  T changes time`;
  const w = ctx.measureText(label).width + 26;
  panel(ctx, 726, 96, w, 30, 15);
  ctx.fillStyle = '#ffe2a0';
  ctx.fillText(label, 739, 116);
}

export function drawCounter(ctx, W, state) {
  const x = W - DOCK_W - 196, y = 18;
  panel(ctx, x, y, 182, 64);
  ctx.textAlign = 'left';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText('CAUGHT TODAY', x + 16, y + 24);
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(state.caught), x + 16, y + 56);
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76e';
  ctx.textAlign = 'right';
  ctx.fillText(`◉ ${state.coins}`, x + 168, y + 54);
  ctx.textAlign = 'left';
}

// Right dock: day log (what the day was worth) over the shop (gear that
// changes the cast). Always visible, never over the water's centre.
export function drawDock(ctx, W, H, state, shopItems) {
  const x = W - DOCK_W + 14, w = DOCK_W - 28;
  panel(ctx, x, 14, w, H - 28);
  ctx.textAlign = 'left';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`DAY LOG · ${state.caught} caught`, x + 18, 48);
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText(`worth ◉ ${state.dayWorth} · best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'}`, x + 18, 70);
  let y = 86;
  if (state.log.length === 0) {
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(220,240,248,0.75)';
    ctx.fillText('No fish yet. Cast deep,', x + 18, y + 16);
    ctx.fillText('read the pull, land one.', x + 18, y + 38);
    y += 56;
  }
  for (const entry of state.log.slice(-5).reverse()) {
    panel(ctx, x + 12, y, w - 24, 52, 10);
    drawFish(ctx, entry.species, x + 62, y + 27, 1, 0.52);
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(entry.species.name, x + 112, y + 24);
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = '#ffd76e';
    ctx.fillText(`${entry.kg.toFixed(1)} kg · ${entry.depth.toFixed(0)}m · ◉${entry.coins}`, x + 112, y + 44);
    y += 60;
  }
  // shop
  const shopY = Math.max(y + 8, H - 316);
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TACKLE SHOP', x + 18, shopY);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText('gear changes where the lure stops', x + 18, shopY + 20);
  let sy = shopY + 32;
  for (const item of shopItems) {
    const owned = state.gear[item.id];
    const active = state.activeGear === item.id || (item.kind === 'sinker' && state.sinker === item.id);
    panel(ctx, x + 12, sy, w - 24, 56, 10);
    if (active) { ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x + 12, sy, w - 24, 56, 10); ctx.stroke(); }
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(item.name, x + 26, sy + 24);
    ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(220,240,248,0.85)';
    ctx.fillText(item.desc, x + 26, sy + 44);
    ctx.textAlign = 'right';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillStyle = active ? '#ffd76e' : owned ? '#8fe3b0' : state.coins >= item.price ? '#ffd76e' : 'rgba(255,150,130,0.9)';
    ctx.fillText(active ? 'IN USE' : owned ? 'USE' : `◉ ${item.price}`, x + w - 26, sy + 34);
    ctx.textAlign = 'left';
    buttons.push({ x: x + 12, y: sy, w: w - 24, h: 56, id: `shop:${item.id}` });
    sy += 64;
  }
}

// The read panel: the fish's telegraphed pattern, current tell huge.
export function drawTelegraph(ctx, W, H, fight, t) {
  const w = 470, h = 118, x = 22, y = H - h - 18;
  panel(ctx, x, y, w, h, 16);
  if (fight.flash > 0) {
    ctx.strokeStyle = fight.lastRead === 'right' ? '#7fe8a8' : '#ff7a66';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  }
  const tell = currentTell(fight);
  ctx.textAlign = 'left';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText(`${fight.species.name.toUpperCase()} IS PULLING — READ IT`, x + 20, y + 28);
  // pattern chips
  let cx = x + 20;
  fight.pattern.forEach((p, i) => {
    const cur = i === fight.step % fight.pattern.length;
    const done = i < fight.step % fight.pattern.length;
    ctx.beginPath(); ctx.roundRect(cx, y + 40, 58, 34, 9);
    ctx.fillStyle = cur ? '#ffd76e' : done ? 'rgba(127,232,168,0.35)' : 'rgba(160,205,225,0.22)';
    ctx.fill();
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillStyle = cur ? '#24303a' : '#eaf6fb';
    ctx.textAlign = 'center';
    ctx.fillText(p === 'give' ? '←' : '→', cx + 29, y + 65);
    ctx.textAlign = 'left';
    cx += 66;
  });
  // the answer, huge
  ctx.textAlign = 'right';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillStyle = tell === 'give' ? '#8fd8ff' : '#ffb35c';
  const pulse = 1 + Math.sin(t * 9) * 0.04;
  ctx.save();
  ctx.translate(x + w - 20, y + 66); ctx.scale(pulse, pulse);
  ctx.fillText(tell === 'give' ? '← GIVE LINE' : 'HOLD →', 0, 0);
  ctx.restore();
  // answer timer
  const frac = Math.max(0, fight.timer / 1.15);
  ctx.fillStyle = 'rgba(160,205,225,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 20, y + h - 18, w - 40, 8, 4); ctx.fill();
  ctx.fillStyle = frac > 0.35 ? '#7fe8a8' : '#ff7a66';
  ctx.beginPath(); ctx.roundRect(x + 20, y + h - 18, (w - 40) * frac, 8, 4); ctx.fill();
  ctx.textAlign = 'left';
}

// Tension + stamina bars, thick enough to read in a thumbnail.
export function drawTension(ctx, W, fight) {
  const w = 430, x = (W - DOCK_W - w) / 2, y = 18;
  panel(ctx, x, y, w, 76, 14);
  ctx.textAlign = 'left';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText('LINE TENSION', x + 16, y + 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = fight.tension > 0.72 ? '#ff7a66' : '#ffd76e';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText(`SNAP RISK ${snapRisk(fight)}%`, x + w - 16, y + 24);
  ctx.textAlign = 'left';
  // tension track with red zone
  const tx = x + 16, tw = w - 32;
  ctx.fillStyle = 'rgba(160,205,225,0.22)';
  ctx.beginPath(); ctx.roundRect(tx, y + 32, tw, 16, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,90,74,0.55)';
  ctx.beginPath(); ctx.roundRect(tx + tw * 0.78, y + 32, tw * 0.22, 16, 8); ctx.fill();
  const tg = ctx.createLinearGradient(tx, 0, tx + tw, 0);
  tg.addColorStop(0, '#7fe8a8'); tg.addColorStop(0.6, '#ffd76e'); tg.addColorStop(1, '#ff5a4a');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.roundRect(tx, y + 32, tw * Math.min(1, fight.tension), 16, 8); ctx.fill();
  // stamina
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillStyle = '#9fd4e4';
  ctx.fillText('FISH STAMINA', tx, y + 66);
  ctx.fillStyle = 'rgba(160,205,225,0.22)';
  ctx.beginPath(); ctx.roundRect(tx + 104, y + 56, tw - 104, 10, 5); ctx.fill();
  ctx.fillStyle = '#8fd8ff';
  ctx.beginPath(); ctx.roundRect(tx + 104, y + 56, (tw - 104) * Math.max(0, fight.stamina), 10, 5); ctx.fill();
}

export function drawHint(ctx, W, H, text) {
  ctx.font = '800 19px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  const x = (W - DOCK_W - w) / 2, y = H - 72;
  panel(ctx, x, y, w, 46, 23);
  ctx.fillStyle = '#f4fbff';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 30);
  ctx.textAlign = 'left';
}

export function drawBanner(ctx, W, H, title, sub, col = '#ffd76e') {
  const w = 560, h = 128, x = (W - DOCK_W - w) / 2, y = H * 0.30;
  panel(ctx, x, y, w, h, 18);
  ctx.textAlign = 'center';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillStyle = col;
  ctx.fillText(title, x + w / 2, y + 56);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#eaf6fb';
  ctx.fillText(sub, x + w / 2, y + 92);
  ctx.textAlign = 'left';
}
