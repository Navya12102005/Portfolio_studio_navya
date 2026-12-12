// Point-cloud generators. Every shape returns a Float32Array of N*3, roughly within a radius of 1.6.
// Deterministic (seeded) so the poster, reloads and tests look the same.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const TAU = Math.PI * 2;

function gauss(r) { return (r() + r() + r() + r() - 2) * 0.5; } // cheap, roughly normal in [-1,1]

/** DNA double helix with base-pair rungs (hero). */
export function helix(N) {
  const r = rng(11), a = new Float32Array(N * 3);
  const turns = 3.2, H = 3.2, R = 0.62;
  for (let i = 0; i < N; i++) {
    const t = r() * 2 - 1, ang = t * turns * TAU, y = t * H * 0.5;
    let x, z;
    if (r() < 0.68) { const s = r() < 0.5 ? 0 : Math.PI; x = Math.cos(ang + s) * R; z = Math.sin(ang + s) * R; }
    else { const k = r() * 2 - 1; x = Math.cos(ang) * R * k; z = Math.sin(ang) * R * k; } // rung between strands
    a.set([x + gauss(r) * 0.035, y + gauss(r) * 0.035, z + gauss(r) * 0.035], i * 3);
  }
  return a;
}

/** Layered neural-network graph: node clusters joined by edges (tech). */
export function neural(N) {
  const r = rng(23), a = new Float32Array(N * 3);
  const layers = [4, 6, 6, 3], nodes = [];
  layers.forEach((n, li) => { for (let k = 0; k < n; k++) nodes.push({ li, x: (li - 1.5) * 1.05, y: (k - (n - 1) / 2) * (1.9 / Math.max(n - 1, 3)) * 1.35, z: (r() - 0.5) * 0.9 }); });
  const edges = [];
  nodes.forEach((p, i) => nodes.forEach((q, j) => { if (q.li === p.li + 1 && r() < 0.7) edges.push([i, j]); }));
  for (let i = 0; i < N; i++) {
    if (r() < 0.32) { const n = nodes[(r() * nodes.length) | 0]; const u = r() * TAU, v = Math.acos(2 * r() - 1), rad = 0.11 * Math.cbrt(r()) + 0.02; a.set([n.x + rad * Math.sin(v) * Math.cos(u), n.y + rad * Math.sin(v) * Math.sin(u), n.z + rad * Math.cos(v)], i * 3); }
    else { const [i0, i1] = edges[(r() * edges.length) | 0], p = nodes[i0], q = nodes[i1], t = r(); a.set([p.x + (q.x - p.x) * t + gauss(r) * 0.012, p.y + (q.y - p.y) * t + gauss(r) * 0.012, p.z + (q.z - p.z) * t + gauss(r) * 0.012], i * 3); }
  }
  return a;
}

/** Three biconcave red blood cells (bio), using the Evans-Fung disc profile. */
export function rbc(N) {
  const r = rng(37), a = new Float32Array(N * 3);
  const cells = [{ c: [-0.55, 0.45, 0.1], rx: 0.9, rz: -0.35, s: 1 }, { c: [0.7, -0.15, -0.3], rx: -0.5, rz: 0.55, s: 0.95 }, { c: [-0.2, -0.85, 0.35], rx: 0.2, rz: 0.2, s: 0.8 }];
  for (let i = 0; i < N; i++) {
    const cell = cells[i % 3], rho = Math.sqrt(r()), th = r() * TAU;
    const t = 0.5 * Math.sqrt(Math.max(0, 1 - rho * rho)) * (0.2072 + 2.0026 * rho * rho - 1.1228 * rho ** 4) * (r() < 0.5 ? 1 : -1);
    let x = rho * Math.cos(th), y = t, z = rho * Math.sin(th);
    const cx = Math.cos(cell.rx), sx = Math.sin(cell.rx), cz = Math.cos(cell.rz), sz = Math.sin(cell.rz);
    [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x, y] = [x * cz - y * sz, x * sz + y * cz];
    a.set([cell.c[0] + x * cell.s * 0.85, cell.c[1] + y * cell.s * 0.85 * 1.6, cell.c[2] + z * cell.s * 0.85], i * 3);
  }
  return a;
}

/** Dashboard: floor grid plus rising bars and a trend line (ops). */
export function dashboard(N) {
  const r = rng(51), a = new Float32Array(N * 3);
  const bars = [0.55, 0.9, 0.7, 1.35, 1.0, 1.65, 1.3], bw = 0.2, gap = 0.34, x0 = -(bars.length - 1) * gap * 0.5;
  for (let i = 0; i < N; i++) {
    const k = r();
    if (k < 0.3) { const gx = Math.round((r() * 2 - 1) * 5) / 5, gz = (r() * 2 - 1); const onX = r() < 0.5; a.set([onX ? gx * 1.3 : (r() * 2 - 1) * 1.3, -0.85, onX ? (r() * 2 - 1) * 1 : gz * 1], i * 3); }
    else if (k < 0.82) { const b = (r() * bars.length) | 0; a.set([x0 + b * gap + (r() - 0.5) * bw, -0.85 + r() * bars[b], (r() - 0.5) * bw * 1.2], i * 3); }
    else { const t = r(), xs = x0 + t * (bars.length - 1) * gap, ys = -0.85 + 0.6 + 1.2 * t + Math.sin(t * 9) * 0.12; a.set([xs + gauss(r) * 0.01, ys + 0.5 + gauss(r) * 0.01, 0.35 + gauss(r) * 0.01], i * 3); }
  }
  return a;
}

/** Fibonacci sphere shell with a denser glowing core (contact). */
export function sphere(N) {
  const r = rng(77), a = new Float32Array(N * 3), ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const core = r() < 0.18, y = 1 - ((i + 0.5) / N) * 2, rad = Math.sqrt(1 - y * y), th = ga * i, R = core ? 0.55 * Math.cbrt(r()) : 1.45 + gauss(r) * 0.03;
    a.set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], i * 3);
  }
  return a;
}

// Order matches the page: hero, tech, bio, ops, (team keeps ops), contact.
export const ORDER = [helix, neural, rbc, dashboard, sphere];
