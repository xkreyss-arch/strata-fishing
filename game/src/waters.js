// Six waters, one cutaway. Travelling (W, or click a water in the rail)
// changes the palette, the sky tint and which four species cruise the
// bands — the festival orders send you across waters to fill them.
export const WATERS = [
  { id: 'glassmere', name: 'Glassmere Lake', sub: 'clear · trout water',
    water: ['#57c4cf', '#2b93ad', '#16617f', '#0a3a56', '#052238'],
    night: ['#14405e', '#0d2c48', '#071c30', '#030d1a'],
    accent: '#ffd76e', tint: 'rgba(255,190,110,0.10)' },
  { id: 'reedmarsh', name: 'Reedmarsh', sub: 'green · pike ambush',
    water: ['#7fc98a', '#4a9e6e', '#2c7355', '#17493c', '#0a2c28'],
    night: ['#123c34', '#0c2c2c', '#061e24', '#03141a'],
    accent: '#c8f29a', tint: 'rgba(160,230,150,0.10)' },
  { id: 'embermere', name: 'Embermere', sub: 'warm · volcanic spring',
    water: ['#f0b26a', '#d47a4a', '#96504a', '#5c3044', '#2c1830'],
    night: ['#3c2030', '#2a1626', '#180e1e', '#0c0814'],
    accent: '#ffb35c', tint: 'rgba(255,140,80,0.14)' },
  { id: 'frostmere', name: 'Frostmere', sub: 'cold · arctic char',
    water: ['#bfe6f2', '#7ab8d4', '#4a86b0', '#2a5480', '#16324e'],
    night: ['#1c3c5e', '#122c48', '#0a1e34', '#050f1e'],
    accent: '#bfe9ff', tint: 'rgba(190,230,255,0.12)' },
  { id: 'brinewater', name: 'Brinewater', sub: 'estuary · snapper',
    water: ['#5cc8b0', '#2e9e8e', '#1a7068', '#0e4a4c', '#062c30'],
    night: ['#0e3c3e', '#0a2c34', '#061e2a', '#030f1a'],
    accent: '#8ff0d0', tint: 'rgba(120,240,200,0.10)' },
  { id: 'moonmere', name: 'Moonmere', sub: 'dark · night feeders',
    water: ['#6a7ec4', '#42569e', '#2a3a74', '#18244e', '#0a122c'],
    night: ['#141e44', '#0e1634', '#080e24', '#040714'],
    accent: '#c4c8ff', tint: 'rgba(160,170,255,0.12)' },
];

export function waterById(id) { return WATERS.find((w) => w.id === id) || WATERS[0]; }
export function nextWater(id) {
  const i = WATERS.findIndex((w) => w.id === id);
  return WATERS[(i + 1) % WATERS.length];
}
