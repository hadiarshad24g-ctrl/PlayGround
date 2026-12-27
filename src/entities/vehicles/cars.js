import * as THREE from 'three';
import { loftAlongZ } from '../../world/geometry.js';
import { plateTexture, signTexture, lightboxTexture } from '../../world/textures.js';
import { shared, paint, std, emissive, rbox, add, ell, strut, box, makeWheel, addBlob } from './common.js';

function finishWheel(group, list, xFront, xRear, zFront, zRear, wheelOpts, detail) {
  const wheels = [], spinWheels = [], steerWheels = [];
  const data = [{ x: -xFront, z: zFront, front: true }, { x: xFront, z: zFront, front: true }, { x: -xRear, z: zRear, front: false }, { x: xRear, z: zRear, front: false }];
  for (const wd of data) {
    const w = makeWheel({ ...wheelOpts, detail });
    w.pivot.position.set(wd.x, wheelOpts.r, wd.z); group.add(w.pivot);
    wheels.push({ pivot: w.pivot, spin: w.spin, front: wd.front, radius: wheelOpts.r, side: Math.sign(wd.x) });
    spinWheels.push(w.spin); if (wd.front) steerWheels.push(w.pivot);
  }
  return { wheels, spinWheels, steerWheels };
}
function pillars(body, list, mat, r = 0.03) { for (const [a, b, rad] of list) strut(body, a, b, rad ?? r, mat, 7); }
function addDoorSeams(body, s, zs, yBase, yTop, mat) {
  for (const z of zs) box(body, 0.006, yTop - yBase, 0.013, mat, s * 0.001, (yBase + yTop) / 2, z).position.x = s * 0.0;
}
function mirrorSet(body, x, y, z, mat, glassMat = shared.glass, size = 1) {
  for (const s of [-1, 1]) {
    add(body, rbox(0.2 * size, 0.1 * size, 0.13 * size, 0.045 * size), mat, s * (x + 0.13 * size), y, z, 0, s * 0.18);
    add(body, rbox(0.135 * size, 0.068 * size, 0.02 * size, 0.02 * size), glassMat, s * (x + 0.11 * size), y, z + 0.058 * size, 0, s * 0.18);
    box(body, 0.1, 0.04, 0.05, shared.black, s * x, y - 0.045, z + 0.01);
  }
}
function lightBoxFront(body, s, x, y, z, w, h, mat, ry = 0, rz = 0) {
  add(body, rbox(w + 0.05, h + 0.045, 0.08, 0.03), shared.black, s * x, y, z + 0.025, 0, s * ry, rz);
  add(body, rbox(w, h, 0.07, 0.025), mat, s * x, y, z, 0, s * ry, rz);
}
function plateAt(body, txt, x, y, z, ry = 0, w = 0.46, h = 0.12) {
  const m = add(body, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: plateTexture(txt), roughness: 0.5 }), x, y, z, 0, ry); m.castShadow = false; return m;
}

/* ============================================================ Suzuki-style hatchback (Cultus / Alto Taxi) */
export function buildHatch(color = '#aeb7bf', opts = {}) {
  const taxi = !!opts.taxi; const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.62, roughness: 0.3 }); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff7e2', '#ffe9b8', 1.9); const brakeMat = emissive('#6d0a0a', '#ff160e', 1.0); const amberMat = shared.amber;
  addBlob(group, 2.5, 4.6);
  const lower = [
    { z: -1.86, w: 0.58, b: 0.39, t: 0.62, p: 0.72 }, { z: -1.76, w: 0.73, b: 0.3, t: 0.72, p: 0.66 }, { z: -1.4, w: 0.80, b: 0.265, t: 0.82, p: 0.62 },
    { z: -0.7, w: 0.81, b: 0.26, t: 0.86, p: 0.62 }, { z: 0.15, w: 0.81, b: 0.26, t: 0.88, p: 0.62 }, { z: 0.95, w: 0.805, b: 0.265, t: 0.885, p: 0.62 },
    { z: 1.55, w: 0.79, b: 0.29, t: 0.87, p: 0.64 }, { z: 1.8, w: 0.73, b: 0.34, t: 0.82, p: 0.68 }, { z: 1.87, w: 0.6, b: 0.4, t: 0.74, p: 0.74 },
  ];
  add(body, loftAlongZ(lower, 22), paintMat);
  const cabin = [
    { z: -0.98, w: 0.68, b: 0.81, t: 0.90, p: 0.78 }, { z: -0.68, w: 0.675, b: 0.82, t: 1.12, p: 0.76 }, { z: -0.32, w: 0.65, b: 0.83, t: 1.39, p: 0.74 },
    { z: 0.1, w: 0.635, b: 0.84, t: 1.485, p: 0.72 }, { z: 0.62, w: 0.63, b: 0.845, t: 1.49, p: 0.72 }, { z: 1.15, w: 0.635, b: 0.85, t: 1.45, p: 0.74 },
    { z: 1.5, w: 0.655, b: 0.85, t: 1.28, p: 0.76 }, { z: 1.69, w: 0.67, b: 0.85, t: 0.95, p: 0.8 },
  ];
  add(body, loftAlongZ(cabin, 24), shared.glass);
  const roof = [{ z: -0.34, w: 0.56, b: 1.36, t: 1.405, p: 0.62 }, { z: 0.0, w: 0.6, b: 1.45, t: 1.506, p: 0.6 }, { z: 0.7, w: 0.605, b: 1.455, t: 1.512, p: 0.6 }, { z: 1.22, w: 0.58, b: 1.39, t: 1.462, p: 0.62 }, { z: 1.38, w: 0.57, b: 1.27, t: 1.34, p: 0.65 }];
  add(body, loftAlongZ(roof, 20), paintMat);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.68, 0.86, -0.95], [s * 0.56, 1.39, -0.36], 0.03, paintMat, 7);
    strut(body, [s * 0.64, 1.47, 1.28], [s * 0.69, 0.88, 1.66], 0.04, paintMat, 7);
    strut(body, [s * 0.665, 0.86, 0.12], [s * 0.60, 1.49, 0.12], 0.028, trim, 6);
    // wheel arches
    for (const z of [-1.2, 1.17]) { const well = add(body, new THREE.CircleGeometry(0.365, 24), shared.wheelWell, s * 0.808, 0.3, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false; const lip = add(body, new THREE.TorusGeometry(0.375, 0.025, 7, 18, Math.PI), paintMat, s * 0.812, 0.3, z); lip.rotation.y = s * Math.PI / 2; }
    // headlights, indicators
    add(body, rbox(0.42, 0.17, 0.09, 0.06), shared.glass, s * 0.52, 0.695, -1.8, 0, s * -0.3); add(body, rbox(0.34, 0.125, 0.07, 0.045), headMat, s * 0.52, 0.695, -1.825, 0, s * -0.3);
    add(body, rbox(0.11, 0.075, 0.07, 0.025), amberMat, s * 0.68, 0.56, -1.79, 0, s * -0.35);
    // tail lights
    add(body, rbox(0.16, 0.3, 0.07, 0.03), brakeMat, s * 0.67, 0.7, 1.835, 0, s * 0.2);
    add(body, rbox(0.14, 0.08, 0.075, 0.02), amberMat, s * 0.67, 0.53, 1.83, 0, s * 0.2);
    // door handles
    add(body, rbox(0.025, 0.035, 0.12, 0.01), shared.darkChrome, s * 0.812, 0.79, 0.1); add(body, rbox(0.025, 0.035, 0.12, 0.01), shared.darkChrome, s * 0.806, 0.79, 0.85);
    // door seams
    box(body, 0.006, 0.55, 0.015, trim, s * 0.812, 0.57, 0.5).castShadow = false;
  }
  // bumpers, grille, plates
  add(body, rbox(1.5, 0.26, 0.2, 0.09), paintMat, 0, 0.42, -1.86); add(body, rbox(1.5, 0.24, 0.18, 0.09), paintMat, 0, 0.43, 1.86);
  add(body, rbox(0.72, 0.13, 0.06, 0.04), trim, 0, 0.62, -1.89); for (let i = 0; i < 2; i++) add(body, rbox(0.62, 0.025, 0.07, 0.01), chrome, 0, 0.6 + i * 0.05, -1.9);
  add(body, rbox(0.9, 0.14, 0.05, 0.03), trim, 0, 0.36, -1.9); add(body, rbox(0.9, 0.14, 0.05, 0.03), trim, 0, 0.36, 1.92);
  mirrorSet(body, 0.79, 0.9, -0.58, trim, shared.glass, 0.82);
  plateAt(body, taxi ? 'LEB-4092' : 'LEB-2217', 0, 0.52, -1.966, Math.PI); plateAt(body, taxi ? 'LEB-4092' : 'LEB-2217', 0, 0.56, 1.956, 0);
  // wipers & antenna
  strut(body, [-0.3, 0.88, -0.9], [0.08, 1.02, -0.7], 0.008, trim, 5); strut(body, [0.1, 0.88, -0.9], [0.38, 0.98, -0.74], 0.008, trim, 5);
  strut(body, [0.5, 1.45, 1.2], [0.5, 1.85, 1.3], 0.007, trim, 5);
  // mirrors' roof hatch spoiler
  add(body, rbox(1.2, 0.055, 0.2, 0.03), paintMat, 0, 1.42, 1.7, -0.36);
  if (taxi) {
    // yellow/black taxi trim, roof light box and fare meter
    for (const s of [-1, 1]) { add(body, rbox(0.022, 0.12, 3.2, 0.01), trim, s * 0.813, 0.7, 0.02); add(body, rbox(0.024, 0.035, 3.2, 0.01), paintMat, s * 0.815, 0.77, 0.02); }
    add(body, rbox(0.58, 0.17, 0.18, 0.045), shared.black, 0, 1.6, 0.12);
    const signMat = new THREE.MeshStandardMaterial({ map: lightboxTexture('TAXI'), emissive: '#ffe9a8', emissiveMap: lightboxTexture('TAXI'), emissiveIntensity: 0.9, roughness: 0.4 });
    for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(0.5, 0.125), signMat, 0, 1.6, 0.12 + s * 0.092, 0, s > 0 ? 0 : Math.PI); p.castShadow = false; }
    // black checker band
    for (let i = 0; i < 10; i++) add(body, new THREE.BoxGeometry(0.024, 0.06, 0.16), i % 2 ? trim : shared.white, 0.822 * (i % 2 ? 1 : -1), 0.6, -1.35 + i * 0.36).castShadow = false;
  }
  const wo = { r: 0.295, w: 0.185, rim: taxi ? '#2a2b2d' : '#aeb2b7', spokes: 7, detail, caliper: null };
  const wh = finishWheel(group, null, 0.745, 0.745, -1.2, 1.17, wo, detail);
  // simple dark interior visible through glass? opaque glass; add dashboard hood hint through windscreen not needed
  return { group, body, ...wh, headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(-0.34, 0.84, 0.18), driverWindowSide: -1, dims: { length: 3.76, width: 1.68, height: 1.52, wheelbase: 2.37 }, exit: { left: -1.15, right: 1.15, back: 2.5 }, kind: 'car', materials: { paintMat }, lights: { head: [[-0.5, 0.7, -2.05], [0.5, 0.7, -2.05]], brake: [[-0.65, 0.72, 2.0], [0.65, 0.72, 2.0]] } };
}

/* ============================================================ Revo-style luxury SUV */
export function buildSUV(color = '#d9d7d0', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.68, roughness: 0.27 }); const chrome = shared.chrome; const trim = shared.black;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.0); const brakeMat = emissive('#650b0b', '#ff160e', 1.0); const amberMat = shared.amber;
  addBlob(group, 3.0, 5.8);
  const lower = [
    { z: -2.42, w: 0.76, b: 0.45, t: 0.82, p: 0.62 }, { z: -2.32, w: 0.93, b: 0.36, t: 0.96, p: 0.56 }, { z: -1.95, w: 0.975, b: 0.31, t: 1.04, p: 0.52 },
    { z: -1.45, w: 0.98, b: 0.3, t: 1.075, p: 0.52 }, { z: -0.6, w: 0.985, b: 0.3, t: 1.085, p: 0.52 }, { z: 0.4, w: 0.985, b: 0.3, t: 1.09, p: 0.52 },
    { z: 1.3, w: 0.985, b: 0.3, t: 1.085, p: 0.52 }, { z: 2.1, w: 0.975, b: 0.33, t: 1.055, p: 0.54 }, { z: 2.38, w: 0.93, b: 0.4, t: 0.99, p: 0.6 }, { z: 2.45, w: 0.8, b: 0.45, t: 0.89, p: 0.68 },
  ];
  add(body, loftAlongZ(lower, 24), paintMat);
  const cabin = [
    { z: -1.13, w: 0.79, b: 0.98, t: 1.06, p: 0.7 }, { z: -0.82, w: 0.775, b: 0.98, t: 1.48, p: 0.66 }, { z: -0.42, w: 0.74, b: 0.98, t: 1.76, p: 0.62 },
    { z: 0.0, w: 0.73, b: 0.98, t: 1.815, p: 0.6 }, { z: 0.7, w: 0.73, b: 0.98, t: 1.835, p: 0.6 }, { z: 1.35, w: 0.735, b: 0.98, t: 1.82, p: 0.6 },
    { z: 1.9, w: 0.745, b: 0.98, t: 1.71, p: 0.62 }, { z: 2.2, w: 0.755, b: 0.98, t: 1.38, p: 0.66 }, { z: 2.3, w: 0.77, b: 0.97, t: 1.03, p: 0.7 },
  ];
  add(body, loftAlongZ(cabin, 24), shared.glass);
  const roof = [{ z: -0.48, w: 0.65, b: 1.73, t: 1.795, p: 0.58 }, { z: -0.05, w: 0.69, b: 1.79, t: 1.835, p: 0.55 }, { z: 0.7, w: 0.7, b: 1.8, t: 1.858, p: 0.55 }, { z: 1.4, w: 0.695, b: 1.79, t: 1.842, p: 0.55 }, { z: 1.9, w: 0.665, b: 1.70, t: 1.76, p: 0.58 }];
  add(body, loftAlongZ(roof, 22), paintMat);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.79, 1.03, -1.1], [s * 0.66, 1.75, -0.46], 0.038, paintMat, 8);
    strut(body, [s * 0.74, 1.8, 1.45], [s * 0.79, 1.03, 2.2], 0.05, paintMat, 8);
    for (const z of [-0.38, 0.46, 1.2]) strut(body, [s * 0.75, 0.98, z], [s * 0.69, 1.84, z], 0.032, trim, 7);
    // roof rails
    tube(body, [[s * 0.57, 1.875, -0.3], [s * 0.59, 1.9, 0.3], [s * 0.59, 1.9, 1.2], [s * 0.57, 1.87, 1.75]], 0.024, chrome, 16, 6);
    // wheel wells & lips
    for (const z of [-1.46, 1.33]) { const well = add(body, new THREE.CircleGeometry(0.49, 26), shared.wheelWell, s * 0.978, 0.4, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false; const lip = add(body, new THREE.TorusGeometry(0.495, 0.04, 8, 20, Math.PI), trim, s * 0.984, 0.4, z); lip.rotation.y = s * Math.PI / 2; }
    // lower cladding
    add(body, rbox(0.06, 0.2, 2.1, 0.03), trim, s * 0.975, 0.31, 0.0);
    // side steps
    add(body, rbox(0.22, 0.055, 2.25, 0.028), shared.darkChrome, s * 1.02, 0.265, 0.02);
    // headlights (3-projector style) + DRL
    add(body, rbox(0.52, 0.18, 0.1, 0.05), shared.glass, s * 0.6, 0.81, -2.37, 0, s * -0.18); add(body, rbox(0.45, 0.12, 0.08, 0.04), headMat, s * 0.6, 0.81, -2.4, 0, s * -0.18);
    add(body, rbox(0.3, 0.03, 0.06, 0.012), headMat, s * 0.58, 0.72, -2.395, 0, s * -0.18);
    add(body, rbox(0.1, 0.07, 0.07, 0.02), amberMat, s * 0.86, 0.68, -2.3, 0, s * -0.3);
    // tail lamps
    add(body, rbox(0.32, 0.2, 0.08, 0.04), shared.glass, s * 0.73, 0.88, 2.38, 0, s * 0.15); add(body, rbox(0.27, 0.11, 0.085, 0.04), brakeMat, s * 0.73, 0.9, 2.385, 0, s * 0.15);
    // chrome window beltline
    add(body, rbox(0.02, 0.03, 3.2, 0.01), chrome, s * 0.80, 0.985, 0.52);
    // door handles
    for (const z of [-0.12, 0.95]) add(body, rbox(0.026, 0.045, 0.16, 0.012), chrome, s * 0.986, 0.9, z);
    // vertical door seams
    for (const z of [-0.64, 0.42, 1.35]) box(body, 0.006, 0.68, 0.016, trim, s * 0.988, 0.67, z).castShadow = false;
    // fender vents
    add(body, rbox(0.03, 0.05, 0.28, 0.01), chrome, s * 0.962, 0.78, -1.0);
  }
  // front grille
  add(body, rbox(1.04, 0.3, 0.1, 0.055), trim, 0, 0.76, -2.4);
  for (let i = 0; i < 4; i++) add(body, rbox(0.98, 0.045, 0.11, 0.02), chrome, 0, 0.655 + i * 0.068, -2.415);
  // lower bumper, skid plate, fog lights
  add(body, rbox(1.86, 0.32, 0.25, 0.11), paintMat, 0, 0.43, -2.35);
  add(body, rbox(1.05, 0.16, 0.08, 0.04), trim, 0, 0.37, -2.47);
  add(body, rbox(0.7, 0.065, 0.09, 0.025), chrome, 0, 0.28, -2.47);
  for (const s of [-1, 1]) add(body, rbox(0.11, 0.07, 0.06, 0.03), shared.warmLight, s * 0.76, 0.38, -2.455);
  // rear bumper + trim
  add(body, rbox(1.88, 0.34, 0.22, 0.1), paintMat, 0, 0.45, 2.36); add(body, rbox(1.75, 0.14, 0.08, 0.04), trim, 0, 0.32, 2.44); add(body, rbox(0.8, 0.05, 0.08, 0.02), chrome, 0, 0.27, 2.455);
  add(body, rbox(1.35, 0.035, 0.05, 0.015), brakeMat, 0, 1.35, 1.83, -0.7);
  mirrorSet(body, 0.91, 1.08, -0.72, paintMat, shared.glass, 1.08);
  plateAt(body, 'LEB-7860', 0, 0.66, 2.472, 0, 0.48, 0.12); plateAt(body, 'LEB-7860', 0, 0.42, -2.483, Math.PI);
  // shark fin antenna
  add(body, rbox(0.06, 0.1, 0.22, 0.03), trim, 0, 1.9, 1.35, -0.3);
  const wo = { r: 0.405, w: 0.265, rim: '#b8bcc1', spokes: 6, detail, rimStyle: 'split', caliper: null };
  const wh = finishWheel(group, null, 0.88, 0.88, -1.46, 1.33, wo, detail);
  return { group, body, ...wh, headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(-0.36, 1.02, 0.1), driverWindowSide: -1, dims: { length: 4.88, width: 2.0, height: 1.86, wheelbase: 2.79 }, exit: { left: -1.35, right: 1.35, back: 3.2 }, kind: 'car', materials: { paintMat }, lights: { head: [[-0.6, 0.8, -2.6], [0.6, 0.8, -2.6]], brake: [[-0.72, 0.9, 2.5], [0.72, 0.9, 2.5]] } };
}

/* ============================================================ Police interceptor sedan */
export function buildPolice(opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint('#eef0f2', { metalness: 0.35, roughness: 0.3 }); const blue = std('#164b9e', 0.35, 0.5); const gold = std('#d6a33a', 0.4, 0.6); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e8', '#ffedc0', 2.2); const brakeMat = emissive('#650b0b', '#ff160e', 1.0); const amberMat = shared.amber;
  const sirenRed = emissive('#ff2a2a', '#ff0000', 0.4); const sirenBlue = emissive('#2a6bff', '#0048ff', 0.4);
  addBlob(group, 2.75, 5.5);
  const lower = [
    { z: -2.32, w: 0.62, b: 0.37, t: 0.59, p: 0.68 }, { z: -2.2, w: 0.83, b: 0.29, t: 0.69, p: 0.62 }, { z: -1.85, w: 0.91, b: 0.24, t: 0.78, p: 0.58 }, { z: -1.4, w: 0.915, b: 0.23, t: 0.82, p: 0.58 },
    { z: -0.65, w: 0.905, b: 0.23, t: 0.85, p: 0.6 }, { z: 0.1, w: 0.905, b: 0.23, t: 0.865, p: 0.6 }, { z: 0.9, w: 0.91, b: 0.235, t: 0.87, p: 0.6 }, { z: 1.65, w: 0.89, b: 0.26, t: 0.86, p: 0.62 }, { z: 2.15, w: 0.83, b: 0.3, t: 0.83, p: 0.68 }, { z: 2.32, w: 0.66, b: 0.36, t: 0.77, p: 0.74 },
  ];
  add(body, loftAlongZ(lower, 24), paintMat);
  const cabin = [
    { z: -0.95, w: 0.7, b: 0.82, t: 0.9, p: 0.78 }, { z: -0.62, w: 0.69, b: 0.83, t: 1.1, p: 0.74 }, { z: -0.22, w: 0.66, b: 0.84, t: 1.36, p: 0.72 },
    { z: 0.2, w: 0.65, b: 0.85, t: 1.46, p: 0.7 }, { z: 0.7, w: 0.65, b: 0.86, t: 1.44, p: 0.72 }, { z: 1.12, w: 0.67, b: 0.87, t: 1.16, p: 0.76 }, { z: 1.38, w: 0.69, b: 0.87, t: 0.9, p: 0.8 },
  ];
  add(body, loftAlongZ(cabin, 24), shared.glass);
  const roof = [{ z: -0.25, w: 0.575, b: 1.33, t: 1.375, p: 0.6 }, { z: 0.1, w: 0.61, b: 1.43, t: 1.48, p: 0.58 }, { z: 0.55, w: 0.6, b: 1.43, t: 1.475, p: 0.58 }, { z: 0.86, w: 0.57, b: 1.32, t: 1.38, p: 0.62 }];
  add(body, loftAlongZ(roof, 20), paintMat);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.7, 0.86, -0.92], [s * 0.565, 1.36, -0.26], 0.03, paintMat, 7);
    strut(body, [s * 0.63, 1.45, 0.72], [s * 0.69, 0.89, 1.35], 0.038, paintMat, 7);
    strut(body, [s * 0.675, 0.86, 0.24], [s * 0.61, 1.46, 0.24], 0.03, trim, 6);
    for (const z of [-1.43, 1.36]) { const well = add(body, new THREE.CircleGeometry(0.42, 24), shared.wheelWell, s * 0.914, 0.34, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false; const lip = add(body, new THREE.TorusGeometry(0.43, 0.03, 7, 20, Math.PI), chrome, s * 0.918, 0.34, z); lip.rotation.y = s * Math.PI / 2; }
    // blue & gold side stripes
    add(body, rbox(0.022, 0.21, 3.3, 0.01), blue, s * 0.91, 0.68, 0.03);
    add(body, rbox(0.024, 0.032, 3.3, 0.01), gold, s * 0.912, 0.815, 0.03);
    // POLICE side text
    const pMat = new THREE.MeshStandardMaterial({ map: signTexture('POLICE', { bg: '#143f8c', fg: '#ffffff', accent: '#ffd256', border: false }), roughness: 0.5 });
    const p1 = add(body, new THREE.PlaneGeometry(0.95, 0.22), pMat, s * 0.924, 0.67, 0.48, 0, s * Math.PI / 2); p1.castShadow = false;
    const p2 = add(body, new THREE.PlaneGeometry(0.82, 0.2), pMat, s * 0.924, 0.67, -0.82, 0, s * Math.PI / 2); p2.castShadow = false;
    // headlights + indicators + tail lights
    add(body, rbox(0.4, 0.13, 0.08, 0.045), shared.glass, s * 0.58, 0.635, -2.235, 0, s * -0.25); add(body, rbox(0.32, 0.095, 0.07, 0.035), headMat, s * 0.58, 0.635, -2.255, 0, s * -0.25);
    add(body, rbox(0.1, 0.075, 0.065, 0.025), amberMat, s * 0.78, 0.55, -2.2, 0, s * -0.35);
    add(body, rbox(0.42, 0.13, 0.07, 0.035), brakeMat, s * 0.58, 0.69, 2.29, 0, s * 0.2);
    add(body, rbox(0.085, 0.12, 0.07, 0.025), amberMat, s * 0.79, 0.69, 2.27, 0, s * 0.3);
    // handles + seams
    for (const z of [-0.1, 0.85]) add(body, rbox(0.024, 0.036, 0.13, 0.01), chrome, s * 0.912, 0.79, z);
    for (const z of [0.38, 0.24]) box(body, 0.006, 0.5, 0.014, trim, s * 0.912, 0.59, z).castShadow = false;
    // blue front fender accent
    add(body, rbox(0.03, 0.24, 0.72, 0.02), blue, s * 0.885, 0.64, -1.0, -0.22);
  }
  // front bumper/grille/push bar
  add(body, rbox(1.8, 0.25, 0.22, 0.1), paintMat, 0, 0.41, -2.25); add(body, rbox(0.8, 0.14, 0.06, 0.04), trim, 0, 0.64, -2.355);
  for (let i = 0; i < 2; i++) add(body, rbox(0.72, 0.025, 0.07, 0.01), chrome, 0, 0.615 + i * 0.05, -2.362);
  add(body, rbox(1.1, 0.16, 0.06, 0.04), trim, 0, 0.34, -2.36);
  for (const s of [-1, 1]) { strut(body, [s * 0.42, 0.27, -2.42], [s * 0.42, 0.77, -2.4], 0.03, chrome, 8); strut(body, [s * 0.42, 0.4, -2.45], [s * 0.42, 0.6, -2.42], 0.02, trim, 6); }
  strut(body, [-0.48, 0.64, -2.44], [0.48, 0.64, -2.44], 0.028, trim, 8); strut(body, [-0.45, 0.38, -2.48], [0.45, 0.38, -2.48], 0.028, trim, 8);
  // rear & plates
  add(body, rbox(1.8, 0.25, 0.2, 0.09), paintMat, 0, 0.42, 2.24); add(body, rbox(1.5, 0.045, 0.055, 0.015), blue, 0, 0.56, 2.34);
  plateAt(body, 'LHR-15-786', 0, 0.67, 2.345, 0, 0.48, 0.12); plateAt(body, 'LHR-15-786', 0, 0.46, -2.385, Math.PI);
  // light bar
  add(body, rbox(1.12, 0.06, 0.29, 0.025), shared.black, 0, 1.505, 0.12);
  add(body, rbox(0.47, 0.1, 0.25, 0.035), sirenRed, -0.27, 1.565, 0.12); add(body, rbox(0.47, 0.1, 0.25, 0.035), sirenBlue, 0.27, 1.565, 0.12);
  add(body, rbox(0.08, 0.11, 0.26, 0.02), shared.white, 0, 1.566, 0.12);
  mirrorSet(body, 0.895, 0.9, -0.56, paintMat, shared.glass, 0.85);
  strut(body, [-0.61, 0.93, -0.55], [-0.66, 1.17, -0.67], 0.02, trim, 6); add(body, new THREE.CylinderGeometry(0.055, 0.045, 0.1, 14), shared.darkChrome, -0.67, 1.19, -0.68, Math.PI / 2 - 0.25);
  strut(body, [0.5, 1.45, 1.0], [0.5, 1.88, 1.12], 0.007, trim, 5);
  const wo = { r: 0.35, w: 0.24, rim: '#24262a', spokes: 6, detail, rimStyle: 'split' };
  const wh = finishWheel(group, null, 0.84, 0.84, -1.43, 1.36, wo, detail);
  return { group, body, ...wh, headMat, brakeMat, amberMat, sirenMats: { red: sirenRed, blue: sirenBlue }, rotors: [], props: [], seat: new THREE.Vector3(-0.34, 0.9, 0.2), driverWindowSide: -1, dims: { length: 4.68, width: 1.86, height: 1.6, wheelbase: 2.79 }, exit: { left: -1.25, right: 1.25, back: 2.8 }, kind: 'car', isPolice: true, materials: { paintMat }, lights: { head: [[-0.58, 0.64, -2.45], [0.58, 0.64, -2.45]], brake: [[-0.58, 0.69, 2.42], [0.58, 0.69, 2.42]] } };
}

/* ============================================================ Double-cab pickup (Hilux) */
export function buildPickup(color = '#34424d', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.62, roughness: 0.3 }); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.0); const brakeMat = emissive('#650b0b', '#ff160e', 1.0); const amberMat = shared.amber;
  addBlob(group, 3.0, 6.1);
  const lower = [
    { z: -2.55, w: 0.74, b: 0.48, t: 0.83, p: 0.62 }, { z: -2.43, w: 0.9, b: 0.38, t: 0.95, p: 0.55 }, { z: -2.0, w: 0.925, b: 0.34, t: 1.0, p: 0.52 }, { z: -1.55, w: 0.93, b: 0.33, t: 1.03, p: 0.52 },
    { z: -0.5, w: 0.93, b: 0.33, t: 1.035, p: 0.52 }, { z: 0.45, w: 0.93, b: 0.33, t: 1.035, p: 0.52 }, { z: 1.4, w: 0.93, b: 0.33, t: 1.03, p: 0.52 }, { z: 2.25, w: 0.925, b: 0.36, t: 1.02, p: 0.54 }, { z: 2.5, w: 0.88, b: 0.42, t: 0.95, p: 0.6 }, { z: 2.56, w: 0.74, b: 0.46, t: 0.86, p: 0.68 },
  ];
  add(body, loftAlongZ(lower, 24), paintMat);
  const cabin = [
    { z: -1.3, w: 0.77, b: 0.97, t: 1.04, p: 0.7 }, { z: -0.97, w: 0.755, b: 0.97, t: 1.42, p: 0.66 }, { z: -0.55, w: 0.72, b: 0.97, t: 1.69, p: 0.62 }, { z: -0.15, w: 0.71, b: 0.97, t: 1.735, p: 0.6 },
    { z: 0.28, w: 0.71, b: 0.97, t: 1.74, p: 0.6 }, { z: 0.42, w: 0.72, b: 0.97, t: 1.67, p: 0.62 }, { z: 0.5, w: 0.74, b: 0.97, t: 1.05, p: 0.7 },
  ];
  add(body, loftAlongZ(cabin, 24), shared.glass);
  const roof = [{ z: -0.6, w: 0.64, b: 1.65, t: 1.71, p: 0.58 }, { z: -0.15, w: 0.68, b: 1.71, t: 1.758, p: 0.55 }, { z: 0.25, w: 0.68, b: 1.715, t: 1.762, p: 0.55 }, { z: 0.42, w: 0.66, b: 1.65, t: 1.70, p: 0.58 }];
  add(body, loftAlongZ(roof, 20), paintMat);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.77, 1.02, -1.27], [s * 0.64, 1.68, -0.58], 0.037, paintMat, 8);
    strut(body, [s * 0.73, 1.73, 0.28], [s * 0.735, 1.03, 0.48], 0.045, paintMat, 8);
    strut(body, [s * 0.735, 0.97, -0.42], [s * 0.68, 1.74, -0.4], 0.03, trim, 7);
    for (const z of [-1.55, 1.44]) { const well = add(body, new THREE.CircleGeometry(0.46, 26), shared.wheelWell, s * 0.928, 0.375, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false; const lip = add(body, new THREE.TorusGeometry(0.465, 0.038, 8, 20, Math.PI), trim, s * 0.934, 0.375, z); lip.rotation.y = s * Math.PI / 2; }
    add(body, rbox(0.06, 0.19, 2.0, 0.03), trim, s * 0.925, 0.34, 0.0);
    // headlights & tail
    add(body, rbox(0.46, 0.17, 0.09, 0.05), shared.glass, s * 0.58, 0.8, -2.5, 0, s * -0.18); add(body, rbox(0.38, 0.115, 0.075, 0.04), headMat, s * 0.58, 0.8, -2.535, 0, s * -0.18);
    add(body, rbox(0.09, 0.07, 0.06, 0.02), amberMat, s * 0.82, 0.69, -2.44, 0, s * -0.3);
    add(body, rbox(0.18, 0.32, 0.08, 0.035), brakeMat, s * 0.76, 0.79, 2.535, 0, s * 0.1);
    for (const z of [-0.1, 0.34]) add(body, rbox(0.025, 0.04, 0.14, 0.012), chrome, s * 0.93, 0.9, z);
    // bed rail + sports bar
    add(body, rbox(0.07, 0.1, 1.95, 0.03), paintMat, s * 0.885, 1.07, 1.5);
    strut(body, [s * 0.78, 1.06, 0.58], [s * 0.78, 1.52, 0.62], 0.036, trim, 8);
  }
  strut(body, [-0.78, 1.5, 0.62], [0.78, 1.5, 0.62], 0.035, trim, 8);
  // bed cover (dark tonneau) + cargo + tailgate
  add(body, rbox(1.66, 0.05, 1.88, 0.025), trim, 0, 1.05, 1.5);
  add(body, rbox(1.78, 0.43, 0.1, 0.04), paintMat, 0, 0.82, 2.56);
  add(body, rbox(1.5, 0.1, 0.06, 0.025), chrome, 0, 0.94, 2.605);
  add(body, rbox(0.62, 0.3, 0.5, 0.05), std('#7b5a3c', 0.8), -0.35, 1.22, 1.55, 0, 0.12); add(body, rbox(0.42, 0.24, 0.42, 0.05), std('#3e6a5a', 0.7), 0.38, 1.19, 1.25, 0, -0.2);
  // front grille, bumper
  add(body, rbox(1.0, 0.26, 0.09, 0.05), trim, 0, 0.79, -2.53); for (let i = 0; i < 3; i++) add(body, rbox(0.94, 0.045, 0.1, 0.02), chrome, 0, 0.7 + i * 0.075, -2.545);
  add(body, rbox(1.82, 0.3, 0.24, 0.1), paintMat, 0, 0.45, -2.48); add(body, rbox(1.0, 0.16, 0.08, 0.04), trim, 0, 0.38, -2.6); add(body, rbox(0.72, 0.06, 0.09, 0.025), chrome, 0, 0.29, -2.6);
  for (const s of [-1, 1]) add(body, rbox(0.11, 0.075, 0.06, 0.03), shared.warmLight, s * 0.74, 0.39, -2.59);
  add(body, rbox(1.86, 0.25, 0.22, 0.09), chrome, 0, 0.45, 2.5); add(body, rbox(0.7, 0.14, 0.06, 0.04), trim, 0, 0.43, 2.58);
  plateAt(body, 'LEB-7168', 0, 0.62, 2.622, 0, 0.47, 0.12); plateAt(body, 'LEB-7168', 0, 0.45, -2.646, Math.PI);
  mirrorSet(body, 0.885, 1.07, -0.88, trim, shared.glass, 1.05);
  // roof antenna + cargo on roof? skip
  const wo = { r: 0.39, w: 0.25, rim: '#24262a', spokes: 6, detail, rimStyle: 'split', caliper: null };
  const wh = finishWheel(group, null, 0.855, 0.855, -1.55, 1.44, wo, detail);
  return { group, body, ...wh, headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(-0.36, 1.0, 0.05), driverWindowSide: -1, dims: { length: 5.15, width: 1.94, height: 1.8, wheelbase: 2.99 }, exit: { left: -1.35, right: 1.35, back: 3.4 }, kind: 'car', materials: { paintMat }, lights: { head: [[-0.58, 0.8, -2.7], [0.58, 0.8, -2.7]], brake: [[-0.72, 0.8, 2.65], [0.72, 0.8, 2.65]] } };
}
