// Species table and silhouettes. Every species owns a depth band, a body
// shape, a colour signature and a pull pattern, so a fish reads as itself
// even in a small screenshot cell.
export const SPECIES = [
  { id: 'perch',  name: 'Perch',        band: 0, depth: [0.6, 3.4],  len: 62,  body: '#d9a441', belly: '#f2d492', fin: '#c2542e', mark: 'bars',   kg: [0.3, 1.1],  coins: 6,  pull: ['hold', 'give'],                 times: ['dawn', 'day', 'dusk'] },
  { id: 'pike',   name: 'Pike',         band: 0, depth: [1.2, 4.2],  len: 118, body: '#6d7f3a', belly: '#cfd6a4', fin: '#4c5c28', mark: 'spots',  kg: [1.8, 5.4],  coins: 16, pull: ['give', 'give', 'hold'],         times: ['dawn', 'day'] },
  { id: 'trout',  name: 'Rainbow Trout',band: 1, depth: [4.4, 8.6],  len: 92,  body: '#7fa3a8', belly: '#e8e4d2', fin: '#5d7f86', mark: 'stripe', kg: [0.9, 3.2],  coins: 14, pull: ['hold', 'give', 'hold'],         times: ['dawn', 'dusk', 'day'] },
  { id: 'zander', name: 'Zander',       band: 2, depth: [8.8, 13.4], len: 104, body: '#9aa78e', belly: '#e6e8da', fin: '#6d7a62', mark: 'saddle', kg: [1.4, 4.6],  coins: 20, pull: ['give', 'hold', 'give', 'hold'], times: ['dusk', 'night'] },
  { id: 'catfish',name: 'Wels Catfish', band: 3, depth: [13.6, 17.6],len: 142, body: '#4a4f57', belly: '#b9bcc0', fin: '#33373e', mark: 'whisker',kg: [4.5, 14.0], coins: 34, pull: ['give', 'give', 'hold', 'give'], times: ['night', 'dusk'] },
  { id: 'burbot', name: 'Burbot',       band: 3, depth: [14.2, 18.0],len: 108, body: '#6b5a43', belly: '#d8c9a8', fin: '#4e4130', mark: 'mottle', kg: [1.2, 4.0],  coins: 24, pull: ['hold', 'hold', 'give'],         times: ['night'] },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

// Draw one fish centred at (x, y), facing dir (+1 right, -1 left).
// scale multiplies the species length. bend curls the body while fighting.
export function drawFish(ctx, sp, x, y, dir, scale = 1, bend = 0, alpha = 1) {
  const L = sp.len * scale, H = L * (sp.id === 'perch' ? 0.46 : sp.id === 'catfish' ? 0.30 : 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  ctx.rotate(bend * 0.18);
  const nose = L * 0.5, tail = -L * 0.5;
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(tail + L * 0.10, 0);
  ctx.quadraticCurveTo(tail - L * 0.16, -H * 0.72, tail - L * 0.20, -H * 0.78);
  ctx.quadraticCurveTo(tail - L * 0.06, 0, tail - L * 0.20, H * 0.78);
  ctx.quadraticCurveTo(tail - L * 0.16, H * 0.72, tail + L * 0.10, 0);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(L * 0.30, -H * 0.58, -L * 0.18, -H * 0.52, tail + L * 0.08, -H * 0.10);
  ctx.lineTo(tail + L * 0.08, H * 0.10);
  ctx.bezierCurveTo(-L * 0.18, H * 0.52, L * 0.30, H * 0.56, nose, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.16, -H * 0.42);
  ctx.quadraticCurveTo(-L * 0.05, -H * 0.86, -L * 0.26, -H * 0.40);
  ctx.quadraticCurveTo(-L * 0.05, -H * 0.30, L * 0.16, -H * 0.42);
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.moveTo(L * 0.20, H * 0.18);
  ctx.quadraticCurveTo(L * 0.02, H * 0.62, -L * 0.10, H * 0.52);
  ctx.quadraticCurveTo(L * 0.04, H * 0.16, L * 0.20, H * 0.18);
  ctx.fill();
  drawMark(ctx, sp, L, H);
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(10,20,24,0.35)'; ctx.lineWidth = Math.max(1.4, L * 0.018);
  ctx.beginPath(); ctx.arc(L * 0.26, 0, H * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.12, Math.max(2, L * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(L * 0.375, -H * 0.16, Math.max(0.8, L * 0.013), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,24,0.5)';
  ctx.beginPath(); ctx.moveTo(nose, H * 0.06); ctx.quadraticCurveTo(L * 0.40, H * 0.14, L * 0.33, H * 0.10); ctx.stroke();
  ctx.restore();
}

function drawMark(ctx, sp, L, H) {
  ctx.save();
  if (sp.mark === 'bars') {
    ctx.fillStyle = 'rgba(52,64,30,0.55)';
    for (let i = 0; i < 5; i++) {
      const bx = L * (0.22 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.46); ctx.lineTo(bx - L * 0.05, -H * 0.46);
      ctx.lineTo(bx - L * 0.09, H * 0.40); ctx.lineTo(bx - L * 0.03, H * 0.40);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.mark === 'stripe') {
    const g = ctx.createLinearGradient(-L / 2, 0, L / 2, 0);
    g.addColorStop(0, 'rgba(214,90,120,0.15)'); g.addColorStop(0.5, 'rgba(226,84,120,0.85)'); g.addColorStop(1, 'rgba(214,90,120,0.25)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-L * 0.42, H * 0.02);
    ctx.quadraticCurveTo(0, -H * 0.16, L * 0.42, -H * 0.02);
    ctx.quadraticCurveTo(0, H * 0.20, -L * 0.42, H * 0.14);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,44,48,0.6)';
    for (let i = 0; i < 14; i++) {
      const px = -L * 0.38 + (i % 7) * L * 0.12, py = -H * 0.30 + Math.floor(i / 7) * H * 0.34;
      ctx.beginPath(); ctx.arc(px, py, Math.max(1.2, L * 0.016), 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.mark === 'spots' || sp.mark === 'mottle') {
    ctx.fillStyle = sp.mark === 'spots' ? 'rgba(226,232,178,0.75)' : 'rgba(40,32,20,0.5)';
    for (let i = 0; i < 16; i++) {
      const px = -L * 0.40 + ((i * 37) % 80) / 100 * L, py = -H * 0.32 + ((i * 53) % 60) / 100 * H;
      ctx.beginPath(); ctx.ellipse(px, py, L * 0.035, H * 0.09, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.mark === 'saddle') {
    ctx.fillStyle = 'rgba(58,70,52,0.55)';
    for (let i = 0; i < 4; i++) {
      const bx = L * (0.18 - i * 0.19);
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.48); ctx.lineTo(bx - L * 0.09, -H * 0.44);
      ctx.lineTo(bx - L * 0.05, H * 0.10); ctx.lineTo(bx + L * 0.02, H * 0.06);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.mark === 'whisker') {
    ctx.strokeStyle = 'rgba(230,232,234,0.9)'; ctx.lineWidth = Math.max(1.6, L * 0.02); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, s * H * 0.10);
      ctx.quadraticCurveTo(L * 0.66, s * H * 0.30, L * 0.78, s * H * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(L * 0.44, s * H * 0.20);
      ctx.quadraticCurveTo(L * 0.60, s * H * 0.52, L * 0.70, s * H * 0.44);
      ctx.stroke();
    }
  }
  ctx.restore();
}
