// Species table and silhouettes. 24 species across 6 waters, one per
// depth band in each water. Every species owns a body shape, a colour
// signature, a habit and a pull pattern, so a fish reads as itself —
// and fights as itself — even in a small screenshot cell.
// Row: id, water, name, band, depth range, length, colours, mark,
// weight range, coin worth, pull pattern, awake times, habit, window, load.
function sp(id, water, name, band, depth, len, body, belly, fin, mark, kg, coins, pull, times, habit, window, load) {
  return { id, water, name, band, depth, len, body, belly, fin, mark, kg, coins, pull, times, habit, window, load };
}
const G = 'give', H = 'hold';
export const SPECIES = [
  // Glassmere Lake — clear trout water
  sp('perch', 'glassmere', 'Perch', 0, [0.6, 3.4], 62, '#d9a441', '#f2d492', '#c2542e', 'bars', [0.3, 1.1], 6, [H, G], ['dawn', 'day', 'dusk'], 'shakes, then darts', 1.2, 0.8),
  sp('trout', 'glassmere', 'Rainbow Trout', 1, [4.4, 8.6], 92, '#7fa3a8', '#e8e4d2', '#5d7f86', 'stripe', [0.9, 3.2], 14, [H, G, H], ['dawn', 'dusk', 'day'], 'shakes, runs, shakes', 1.05, 1.0),
  sp('zander', 'glassmere', 'Zander', 2, [8.8, 13.4], 104, '#9aa78e', '#e6e8da', '#6d7a62', 'saddle', [1.4, 4.6], 20, [G, H, G, H], ['dusk', 'night'], 'run-shake, run-shake', 0.9, 1.15),
  sp('catfish', 'glassmere', 'Wels Catfish', 3, [13.6, 17.6], 142, '#4a4f57', '#b9bcc0', '#33373e', 'whisker', [4.5, 14.0], 34, [G, G, H, G], ['night', 'dusk'], 'long runs, heavy load', 0.85, 1.45),
  // Reedmarsh — green pike ambush
  sp('pike', 'reedmarsh', 'Marsh Pike', 0, [1.2, 4.2], 118, '#6d7f3a', '#cfd6a4', '#4c5c28', 'spots', [1.8, 5.4], 16, [G, G, H], ['dawn', 'day'], 'runs twice, then shakes', 0.95, 1.1),
  sp('tench', 'reedmarsh', 'Reed Tench', 1, [4.6, 8.2], 84, '#5a7a3c', '#d8c98a', '#3e5c2a', 'mottle', [0.8, 2.8], 12, [H, H, G], ['day', 'dusk'], 'double shake, slow run', 1.1, 0.9),
  sp('siltbream', 'reedmarsh', 'Silt Bream', 2, [8.6, 12.8], 96, '#a89a6a', '#ece2c0', '#7a6c44', 'bars', [1.2, 3.8], 18, [H, G, G, H], ['dusk', 'day'], 'shakes, then two runs', 1.0, 1.05),
  sp('burbot', 'reedmarsh', 'Burbot', 3, [14.2, 18.0], 108, '#6b5a43', '#d8c9a8', '#4e4130', 'mottle', [1.2, 4.0], 24, [H, H, G], ['night'], 'double shake, then runs', 0.95, 1.2),
  // Embermere — warm volcanic spring
  sp('rudd', 'embermere', 'Golden Rudd', 0, [0.6, 3.6], 66, '#e0a83c', '#f7e2a0', '#c46a2e', 'stripe', [0.4, 1.4], 8, [H, G, H], ['day', 'dawn'], 'quick shakes, short dart', 1.1, 0.85),
  sp('emberchar', 'embermere', 'Ember Char', 1, [4.4, 8.8], 98, '#c45a3c', '#f2c492', '#8a3428', 'spots', [1.0, 3.6], 18, [G, H, G], ['dawn', 'dusk', 'day'], 'run, shake, run hotter', 0.95, 1.15),
  sp('ashsturgeon', 'embermere', 'Ash Sturgeon', 2, [9.0, 13.6], 128, '#7a6a5e', '#d8ccc0', '#54463c', 'saddle', [2.6, 8.0], 28, [G, G, H, H], ['dusk', 'night'], 'two long runs, then holds', 0.9, 1.35),
  sp('obsidianeel', 'embermere', 'Obsidian Eel', 3, [13.8, 18.0], 122, '#2e2a34', '#8a8296', '#1c1822', 'whisker', [1.6, 5.2], 30, [H, G, H, G, G], ['night'], 'shakes into a double run', 0.85, 1.3),
  // Frostmere — cold arctic water
  sp('iceperch', 'frostmere', 'Ice Perch', 0, [0.8, 3.8], 64, '#9ac4d4', '#eef6f8', '#5d8aa8', 'bars', [0.3, 1.2], 8, [H, H, G], ['day', 'dawn'], 'two shakes, cold dart', 1.15, 0.8),
  sp('grayling', 'frostmere', 'Grayling', 1, [4.4, 8.4], 88, '#8aa8c4', '#e2ecf4', '#c47a9a', 'stripe', [0.7, 2.4], 15, [G, H, H], ['dawn', 'day'], 'runs, then double shake', 1.0, 0.95),
  sp('arcticchar', 'frostmere', 'Arctic Char', 2, [8.8, 13.2], 102, '#c47a6a', '#f4dcc8', '#9a4a44', 'spots', [1.4, 4.8], 22, [H, G, G], ['dusk', 'day', 'dawn'], 'shake, then two runs', 0.95, 1.1),
  sp('frostling', 'frostmere', 'Frostling', 3, [13.6, 17.8], 112, '#d8e6ee', '#ffffff', '#8ab0c8', 'mottle', [1.8, 6.0], 28, [G, H, G, G], ['night', 'dusk'], 'run-shake, double run', 0.9, 1.25),
  // Brinewater Estuary — tidal snapper roots
  sp('mullet', 'brinewater', 'Silver Mullet', 0, [0.6, 3.4], 78, '#b8c4c8', '#f0f4f2', '#7a9296', 'stripe', [0.6, 2.0], 10, [G, H, G], ['day', 'dawn'], 'dart, shake, dart', 1.05, 0.9),
  sp('snapper', 'brinewater', 'Mangrove Snapper', 1, [4.6, 8.8], 94, '#b05a44', '#eec9a8', '#7e3a2c', 'saddle', [1.0, 3.8], 19, [H, G, H, G], ['dusk', 'day'], 'shake-run, shake-run', 0.95, 1.15),
  sp('tarpon', 'brinewater', 'Young Tarpon', 2, [8.6, 12.6], 132, '#a8bcc4', '#eef4f6', '#6d8a94', 'spots', [2.2, 7.4], 30, [G, H, G, G], ['dawn', 'dusk'], 'runs, shakes, runs twice', 0.88, 1.4),
  sp('brinecat', 'brinewater', 'Brine Catfish', 3, [13.6, 17.6], 138, '#4e5e5a', '#c2ccc4', '#34423e', 'whisker', [3.6, 11.0], 36, [G, G, G, H], ['night', 'dusk'], 'three long runs, then shakes', 0.85, 1.5),
  // Moonmere — dark night feeders
  sp('moonperch', 'moonmere', 'Moon Perch', 0, [0.8, 3.6], 68, '#c4c8e0', '#f2f2fa', '#7a82b0', 'bars', [0.4, 1.3], 9, [H, G, G], ['night', 'dusk'], 'shake, then two darts', 1.1, 0.85),
  sp('silveride', 'moonmere', 'Silver Ide', 1, [4.4, 8.6], 90, '#aeb8cc', '#eef0f8', '#6d7a9e', 'stripe', [0.8, 2.8], 16, [G, H, G, H], ['dusk', 'night'], 'run-shake twice, pale', 0.95, 1.05),
  sp('nightzander', 'moonmere', 'Night Zander', 2, [8.8, 13.4], 108, '#6d7a94', '#d4dae8', '#46536e', 'saddle', [1.6, 5.0], 24, [H, G, H, G, G], ['night'], 'alternates, ends double run', 0.88, 1.25),
  sp('glasseel', 'moonmere', 'Glass Eel', 3, [13.8, 18.0], 118, '#9ad4d8', '#e8fbfc', '#5d9aa8', 'whisker', [1.2, 4.4], 32, [H, H, G, G], ['night'], 'double shake, double run', 0.9, 1.2),
];

export function speciesInWater(waterId) { return SPECIES.filter((s) => s.water === waterId); }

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
