import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
export const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const mod = (n, m) => ((n % m) + m) % m;
export const dist2D = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const distSq = (ax, az, bx, bz) => (ax - bx) ** 2 + (az - bz) ** 2;
export const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;

export function angleDelta(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
export function dampAngle(current, target, lambda, dt) {
  return current + angleDelta(current, target) * (1 - Math.exp(-lambda * dt));
}
// Vehicles and characters face local -Z at yaw 0.
export const yawFromDir = (dx, dz) => Math.atan2(-dx, -dz);
export const dirFromYaw = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
export function randRange(rng, a, b) { return a + (b - a) * rng(); }

export function formatPKR(n, withSymbol = true) {
  const neg = n < 0; n = Math.abs(Math.round(n));
  const s = String(n);
  let out;
  if (s.length > 3) {
    const last3 = s.slice(-3);
    let rest = s.slice(0, -3);
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    out = rest + ',' + last3;
  } else out = s;
  return (neg ? '-' : '') + (withSymbol ? 'Rs ' : '') + out;
}

export function formatClock(hours) {
  const h24 = Math.floor(mod(hours, 24));
  const m = Math.floor((mod(hours, 24) - h24) * 60);
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function fmtDist(m) {
  if (m >= 1000) return (m / 1000).toFixed(1) + ' km';
  return Math.round(m) + ' m';
}

export function makeRNG(seed = 1337) { return mulberry32(seed); }

// Resolve a circle against an axis-aligned rectangle in XZ, mutating pos {x,z}.
export function resolveCircleAABB(pos, radius, b) {
  const cx = clamp(pos.x, b.minX, b.maxX);
  const cz = clamp(pos.z, b.minZ, b.maxZ);
  let dx = pos.x - cx, dz = pos.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= radius * radius) return false;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    const push = radius - d;
    pos.x += (dx / d) * push; pos.z += (dz / d) * push;
  } else {
    // center is inside the box: push out via the nearest edge
    const l = pos.x - b.minX, r = b.maxX - pos.x, t = pos.z - b.minZ, bt = b.maxZ - pos.z;
    const m = Math.min(l, r, t, bt);
    if (m === l) pos.x = b.minX - radius;
    else if (m === r) pos.x = b.maxX + radius;
    else if (m === t) pos.z = b.minZ - radius;
    else pos.z = b.maxZ + radius;
  }
  return true;
}

export function textLabelTexture(lines, opts = {}) {
  // tiny fallback label generator (main labeling lives in textures.js)
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = opts.bg || 'rgba(8,10,14,.8)'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = opts.fg || '#fff'; g.font = '700 48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(lines, 256, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
