// The angler on the dock, the bending rod, the cast arc and the line.
// The line is the game's sentence: slack, straight, or about to snap.
export const DOCK = { x: 128, deckY: 0 }; // deckY set from surface

export function rodTip(surfaceY, bend) {
  // bend 0 = relaxed, 1 = full fight bend pulling the tip down-right
  return { x: 268 - bend * 46, y: surfaceY - 148 + bend * 66 };
}

export function drawDockAndAngler(ctx, surfaceY, bend, time, t) {
  const deckY = surfaceY - 16;
  // posts into the water
  ctx.fillStyle = '#4a3524';
  for (const px of [36, 118, 196]) ctx.fillRect(px, deckY, 13, 92);
  // deck planks
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(8, deckY - 12, 252, 13);
  ctx.fillStyle = '#8d6a42';
  for (let i = 0; i < 6; i++) ctx.fillRect(12 + i * 42, deckY - 12, 38, 5);
  ctx.strokeStyle = 'rgba(40,26,14,0.6)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 42, deckY - 12); ctx.lineTo(10 + i * 42, deckY + 1); ctx.stroke(); }
  // tackle box + bucket with a caught fish tail
  ctx.fillStyle = '#b8452e'; ctx.fillRect(30, deckY - 34, 44, 22);
  ctx.fillStyle = '#93351f'; ctx.fillRect(30, deckY - 34, 44, 7);
  ctx.fillStyle = '#d8dde2'; ctx.fillRect(47, deckY - 40, 10, 7);
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath(); ctx.moveTo(84, deckY - 30); ctx.lineTo(112, deckY - 30); ctx.lineTo(108, deckY - 12); ctx.lineTo(88, deckY - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(98, deckY - 30); ctx.lineTo(88, deckY - 46); ctx.lineTo(104, deckY - 42); ctx.lineTo(110, deckY - 48);
  ctx.closePath(); ctx.fill();
  drawAngler(ctx, deckY, bend, time, t);
  drawRod(ctx, surfaceY, bend);
}

function drawAngler(ctx, deckY, bend, time, t) {
  const x = 168, hipY = deckY - 58, shoulderY = deckY - 104;
  const lean = bend * 10;
  ctx.lineCap = 'round';
  // legs + boots
  ctx.strokeStyle = '#2e3d4d'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x - 4, hipY); ctx.lineTo(x - 16, deckY - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, hipY); ctx.lineTo(x + 22, deckY - 14); ctx.stroke();
  ctx.fillStyle = '#22282e';
  ctx.fillRect(x - 26, deckY - 16, 24, 8);
  ctx.fillRect(x + 12, deckY - 16, 26, 8);
  // coat body
  const g = ctx.createLinearGradient(x, shoulderY, x, hipY);
  g.addColorStop(0, time === 'night' ? '#c98a2e' : '#e0a83c'); g.addColorStop(1, '#b97e26');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 20 + lean * 0.4, hipY + 6);
  ctx.quadraticCurveTo(x - 24 + lean, shoulderY + 16, x - 12 + lean, shoulderY);
  ctx.lineTo(x + 16 + lean, shoulderY);
  ctx.quadraticCurveTo(x + 26 + lean, shoulderY + 30, x + 20, hipY + 6);
  ctx.closePath(); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = '#c98a2e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 12 + lean, shoulderY + 12); ctx.lineTo(x + 44, shoulderY + 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6 + lean, shoulderY + 20); ctx.lineTo(x + 34, shoulderY + 48); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 46, shoulderY + 35, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 36, shoulderY + 49, 7, 0, Math.PI * 2); ctx.fill();
  // head + hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 3 + lean, shoulderY - 16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33566b';
  ctx.beginPath(); ctx.ellipse(x + 3 + lean, shoulderY - 27, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3 + lean, shoulderY - 28, 14, Math.PI, 0); ctx.fill();
  if (time === 'night') {
    // headlamp
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x + 17 + lean, shoulderY - 24, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRod(ctx, surfaceY, bend) {
  const grip = { x: 214, y: surfaceY - 108 };
  const tip = rodTip(surfaceY, bend);
  ctx.strokeStyle = '#26313a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 22);
  ctx.quadraticCurveTo(grip.x + 70, grip.y - 66 + bend * 26, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,170,190,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 22);
  ctx.quadraticCurveTo(grip.x + 70, grip.y - 66 + bend * 26, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(grip.x + 6, grip.y + 14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d858e';
  ctx.beginPath(); ctx.arc(grip.x + 6, grip.y + 14, 4.5, 0, Math.PI * 2); ctx.fill();
}

// Line from rod tip to the lure/fish. tension 0..1 colours it white->red;
// slack sags it. Returns nothing; draws splash ring at the surface crossing.
export function drawLine(ctx, tip, end, tension, surfaceY, t) {
  const col = tension > 0.78 ? '#ff5a4a' : tension > 0.5 ? '#ffb35c' : 'rgba(245,250,252,0.95)';
  ctx.strokeStyle = col;
  ctx.lineWidth = tension > 0.5 ? 3 : 2.2;
  const sag = (1 - tension) * 46;
  const mx = (tip.x + end.x) / 2, my = (tip.y + end.y) / 2 + sag;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mx, my, end.x, end.y);
  ctx.stroke();
  // vibration when near snapping
  if (tension > 0.72) {
    ctx.strokeStyle = 'rgba(255,90,74,0.45)'; ctx.lineWidth = 1.6;
    for (const off of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo(mx + off + Math.sin(t * 40) * 2, my, end.x, end.y);
      ctx.stroke();
    }
  }
  // surface crossing ring
  if (end.y > surfaceY && tip.y < surfaceY) {
    const f = (surfaceY - tip.y) / (end.y - tip.y);
    const cx = tip.x + (end.x - tip.x) * f;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 8 + ((t * 26 + i * 13) % 30);
      ctx.globalAlpha = 0.8 - r / 44;
      ctx.beginPath(); ctx.ellipse(cx, surfaceY + 2, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// Dotted cast arc preview / flight path.
export function castPoint(from, power, angle, k) {
  const vx = Math.cos(angle) * power, vy = -Math.sin(angle) * power;
  return { x: from.x + vx * k, y: from.y + vy * k + 0.5 * 620 * k * k };
}
export function drawCastArc(ctx, from, power, angle) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let k = 0.08; k < 1.45; k += 0.085) {
    const p = castPoint(from, power, angle, k);
    ctx.globalAlpha = 0.95 - k * 0.4;
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fillStyle='rgba(10,30,44,0.55)'; ctx.fill(); ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}
