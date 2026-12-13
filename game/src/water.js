// The cutaway lake: four depth bands, a ruler, light that gives up with
// depth, weeds in the shallows and black rock at the bottom. The bands are
// the spots — where your sinker stops is where you fish.
import { TIMES } from './sky.js';

export const MAX_DEPTH = 18;
export const BANDS = [
  { name: 'SHALLOWS', from: 0,    to: 4.4,  col: 'rgba(64,178,196,0.30)',  label: 'perch · pike' },
  { name: 'MIDWATER', from: 4.4,  to: 8.8,  col: 'rgba(34,128,158,0.34)',  label: 'rainbow trout' },
  { name: 'DROP-OFF', from: 8.8,  to: 13.6, col: 'rgba(20,84,120,0.40)',   label: 'zander' },
  { name: 'THE DEEP', from: 13.6, to: 18,   col: 'rgba(8,34,64,0.52)',     label: 'catfish · burbot' },
];

export function depthY(depth, surfaceY, bottomY) {
  return surfaceY + (depth / MAX_DEPTH) * (bottomY - surfaceY);
}
export function yDepth(y, surfaceY, bottomY) {
  return ((y - surfaceY) / (bottomY - surfaceY)) * MAX_DEPTH;
}

export function drawWater(ctx, W, surfaceY, bottomY, time, t, activeBand, water) {
  const T = TIMES[time];
  // base gradient: the current water's palette, surface to ink
  const g = ctx.createLinearGradient(0, surfaceY, 0, bottomY);
  const stops = time === 'night' ? water.night : water.water;
  stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col));
  ctx.fillStyle = g;
  ctx.fillRect(0, surfaceY, W, bottomY - surfaceY);
  // band tints + boundary lines
  for (let i = 0; i < BANDS.length; i++) {
    const b = BANDS[i];
    const y0 = depthY(b.from, surfaceY, bottomY), y1 = depthY(b.to, surfaceY, bottomY);
    ctx.fillStyle = b.col;
    ctx.fillRect(0, y0, W, y1 - y0);
    if (i === activeBand) {
      ctx.fillStyle = 'rgba(255,214,120,0.10)';
      ctx.fillRect(0, y0, W, y1 - y0);
      ctx.strokeStyle = 'rgba(255,214,120,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([10, 7]);
      ctx.strokeRect(3, y0 + 2, W - 6, y1 - y0 - 4);
      ctx.setLineDash([]);
    }
    if (i > 0) {
      ctx.strokeStyle = 'rgba(220,245,250,0.28)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke();
    }
  }
  drawShafts(ctx, W, surfaceY, bottomY, T.shaft, t);
  drawWeeds(ctx, W, surfaceY, bottomY, t);
  drawBottom(ctx, W, bottomY);
  drawParticles(ctx, W, surfaceY, bottomY, t);
  drawSurface(ctx, W, surfaceY, time, t);
  // ruler + band labels are drawn by main AFTER the fish, so no label
  // ever sits behind a fish (panel round 2).
}

function drawShafts(ctx, W, surfaceY, bottomY, strength, t) {
  if (strength <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x0 = W * (0.18 + i * 0.17) + Math.sin(t * 0.4 + i) * 14;
    const len = (bottomY - surfaceY) * (0.85 - i * 0.09);
    const g = ctx.createLinearGradient(0, surfaceY, 0, surfaceY + len);
    g.addColorStop(0, `rgba(255,236,180,${strength})`);
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 - 26, surfaceY);
    ctx.lineTo(x0 + 30, surfaceY);
    ctx.lineTo(x0 + 118, surfaceY + len);
    ctx.lineTo(x0 + 30, surfaceY + len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawWeeds(ctx, W, surfaceY, bottomY, t) {
  ctx.strokeStyle = 'rgba(38,110,74,0.8)'; ctx.lineCap = 'round';
  const baseY = depthY(4.4, surfaceY, bottomY);
  for (let i = 0; i < 26; i++) {
    const x = 30 + ((i * 149) % 900) / 900 * (W - 60);
    const h = 34 + ((i * 67) % 70);
    const sway = Math.sin(t * 1.1 + i * 1.7) * 7;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, baseY + 26);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY + 26 - h * 0.6, x + sway, baseY + 26 - h);
    ctx.stroke();
  }
  // lily pads on the surface
  ctx.fillStyle = 'rgba(52,128,78,0.95)';
  for (let i = 0; i < 7; i++) {
    const x = 120 + ((i * 211) % 760), y = surfaceY + 3 + (i % 3) * 3;
    ctx.beginPath(); ctx.ellipse(x, y, 22 - (i % 3) * 4, 6, 0, 0.3, Math.PI * 2 - 0.3); ctx.fill();
  }
}

function drawBottom(ctx, W, bottomY) {
  ctx.fillStyle = '#0b1c28';
  ctx.beginPath();
  ctx.moveTo(0, bottomY);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, bottomY - 8 - Math.abs(Math.sin(x * 0.011)) * 20 - ((x * 7) % 13));
  }
  ctx.lineTo(W, bottomY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,150,160,0.35)';
  for (let i = 0; i < 22; i++) {
    const x = ((i * 173) % 960) + 10, y = bottomY - 6 - ((i * 41) % 18);
    ctx.beginPath(); ctx.ellipse(x, y, 9 + (i % 4) * 4, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // drowned tree silhouette in the deep
  ctx.strokeStyle = 'rgba(6,16,24,0.9)'; ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(W * 0.86, bottomY - 4); ctx.quadraticCurveTo(W * 0.845, bottomY - 90, W * 0.83, bottomY - 150); ctx.stroke();
  ctx.lineWidth = 5;
  for (const [dx, dy] of [[-52, -196], [38, -188], [-16, -222]]) {
    ctx.beginPath();
    ctx.moveTo(W * 0.83, bottomY - 150);
    ctx.quadraticCurveTo(W * 0.83 + dx * 0.6, bottomY - 150 + dy * 0.35, W * 0.83 + dx, bottomY - 150 + dy * 0.55);
    ctx.stroke();
  }
}

function drawParticles(ctx, W, surfaceY, bottomY, t) {
  ctx.fillStyle = 'rgba(230,248,252,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 197 + t * (4 + (i % 5))) % (W + 20)) - 10;
    const y = surfaceY + 14 + ((i * 89) % 100) / 100 * (bottomY - surfaceY - 30);
    ctx.globalAlpha = 0.16 + ((i * 29) % 50) / 100;
    ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSurface(ctx, W, surfaceY, time, t) {
  ctx.strokeStyle = time === 'night' ? 'rgba(190,220,245,0.8)' : 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const y = surfaceY + Math.sin(x * 0.045 + t * 2.2) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // sparkle dashes
  ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = ((i * 167 + t * 22) % W), y = surfaceY + 7 + (i % 4) * 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16 + (i % 3) * 8, y); ctx.stroke();
  }
}

export function drawRuler(ctx, surfaceY, bottomY) {
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (const d of [0, 4, 9, 14, 18]) {
    const y = Math.min(depthY(d, surfaceY, bottomY), bottomY - 14);
    ctx.fillStyle = 'rgba(6,24,36,0.55)';
    ctx.fillRect(8, y - 11, 52, 22);
    ctx.fillStyle = '#dff4f8';
    ctx.fillText(`${d}m`, 15, y + 5);
    ctx.strokeStyle = 'rgba(223,244,248,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(76, y); ctx.stroke();
  }
}

export function drawBandLabels(ctx, W, surfaceY, bottomY, activeBand, bandSpecies) {
  // Text only, no backing box: the label floats on the water instead of
  // covering it, and main draws it after the fish so it stays readable.
  ctx.textAlign = 'right';
  for (let i = 0; i < BANDS.length; i++) {
    const b = BANDS[i];
    const y = depthY((b.from + b.to) / 2, surfaceY, bottomY);
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(6,24,36,0.55)';
    ctx.fillText(b.name, W - 13, y - 1);
    ctx.fillStyle = i === activeBand ? 'rgba(255,224,150,0.95)' : 'rgba(214,240,246,0.72)';
    ctx.fillText(b.name, W - 14, y - 2);
    ctx.font = '600 12.5px system-ui, sans-serif';
    const who = bandSpecies && bandSpecies[i] ? bandSpecies[i].name.toLowerCase() : b.label;
    ctx.fillStyle = 'rgba(6,24,36,0.5)';
    ctx.fillText(who, W - 13, y + 16);
    ctx.fillStyle = 'rgba(214,240,246,0.6)';
    ctx.fillText(who, W - 14, y + 15);
  }
  ctx.textAlign = 'left';
}
