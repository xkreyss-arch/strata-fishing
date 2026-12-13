// Sky, time of day and mood. Time is a mechanic: it decides which depth
// bands wake up, and the light shafts show it.
export const TIMES = {
  dawn:  { label: 'DAWN',  sky: ['#2e4a6b', '#c97e5a', '#f2c184'], sun: [0.78, 0.30], sunCol: '#ffd9a0', shaft: 0.30, hill: '#33506b', hill2: '#223c55' },
  day:   { label: 'DAY',   sky: ['#7ec3e8', '#bfe6f2', '#eaf7ee'], sun: [0.72, 0.16], sunCol: '#fff3c4', shaft: 0.42, hill: '#5d8a72', hill2: '#40705c' },
  dusk:  { label: 'DUSK',  sky: ['#3a3a6e', '#b45a6e', '#f0a868'], sun: [0.80, 0.34], sunCol: '#ffb37a', shaft: 0.26, hill: '#3c4468', hill2: '#2a3050' },
  night: { label: 'NIGHT', sky: ['#060d24', '#10203e', '#1c3350'], sun: [0.82, 0.18], sunCol: '#e8eef7', shaft: 0.05, hill: '#12233c', hill2: '#0a182c' },
};
export const TIME_ORDER = ['dawn', 'day', 'dusk', 'night'];

export function drawSky(ctx, W, surfaceY, time, t, water) {
  const T = TIMES[time];
  const g = ctx.createLinearGradient(0, 0, 0, surfaceY);
  g.addColorStop(0, T.sky[0]); g.addColorStop(0.62, T.sky[1]); g.addColorStop(1, T.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, surfaceY);
  if (water) { ctx.fillStyle = water.tint; ctx.fillRect(0, 0, W, surfaceY); }
  if (time === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 173) % 1000) / 1000 * W, sy = ((i * 97) % 100) / 100 * surfaceY * 0.8;
      ctx.globalAlpha = 0.35 + ((i * 31) % 60) / 100;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon with halo
  const sx = T.sun[0] * W, sy = T.sun[1] * surfaceY * 2.2;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
  halo.addColorStop(0, time === 'night' ? 'rgba(220,232,250,0.35)' : 'rgba(255,205,130,0.55)');
  halo.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = T.sunCol;
  ctx.beginPath(); ctx.arc(sx, sy, time === 'night' ? 24 : 34, 0, Math.PI * 2); ctx.fill();
  if (time === 'night') {
    ctx.fillStyle = 'rgba(160,175,200,0.5)';
    ctx.beginPath(); ctx.arc(sx - 8, sy - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 9, sy + 8, 4, 0, Math.PI * 2); ctx.fill();
  }
  // far hills, then near shore
  ridge(ctx, W, surfaceY, T.hill, 46, 0.9);
  ridge(ctx, W, surfaceY, T.hill2, 24, 2.3);
  // drifting clouds (not at night)
  if (time !== 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 + t * 6) % (W + 240)) - 120, cy = 34 + i * 26;
      cloud(ctx, cx, cy, 1 - i * 0.14);
    }
  }
}

function ridge(ctx, W, surfaceY, col, amp, seed) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, surfaceY);
  for (let x = 0; x <= W; x += 16) {
    const y = surfaceY - amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.004 + seed) * Math.cos(x * 0.0016 + seed * 2)));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, surfaceY);
  ctx.closePath(); ctx.fill();
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 58 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 5 * s, 36 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 38 * s, y + 6 * s, 40 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}
