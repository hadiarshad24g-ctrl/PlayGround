import * as THREE from 'three';
import { loftAlongZ } from '../../world/geometry.js';
import { plateTexture, signTexture } from '../../world/textures.js';
import { shared, paint, std, emissive, rbox, add, ell, strut, tube, box, makeWheel, addBlob } from './common.js';

/* ============================================================ Ravi Runner speedboat */
export function buildSpeedboat(color = '#f2f0e8', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const white = paint(color, { metalness: 0.35, roughness: 0.24, clearcoat: 1 }); const teal = paint('#0f5c57', { metalness: 0.45, roughness: 0.3 }); const gold = std('#c9a259', 0.3, 0.85);
  const trim = shared.black; const chrome = shared.chrome; const seat = std('#b68b5e', 0.7, 0.05);
  const headMat = emissive('#fff8e6', '#ffeec2', 2.0); const navRed = emissive('#ff2a2a', '#ff0000', 2.2); const navGreen = emissive('#2aff6a', '#00ff44', 2.2);
  const hull = [
    { z: -3.15, w: 0.08, b: 0.42, t: 0.76, p: 0.7 }, { z: -2.82, w: 0.46, b: 0.2, t: 0.84, p: 0.62 }, { z: -2.15, w: 0.8, b: 0.02, t: 0.92, p: 0.58 }, { z: -1.2, w: 0.95, b: -0.1, t: 0.97, p: 0.55 },
    { z: -0.2, w: 0.99, b: -0.14, t: 0.97, p: 0.52 }, { z: 0.9, w: 0.98, b: -0.14, t: 0.94, p: 0.52 }, { z: 1.9, w: 0.93, b: -0.08, t: 0.9, p: 0.54 }, { z: 2.6, w: 0.86, b: 0.02, t: 0.86, p: 0.58 }, { z: 2.86, w: 0.78, b: 0.12, t: 0.82, p: 0.62 },
  ];
  add(body, loftAlongZ(hull, 26), white);
  // teal hull side stripe (curved as two slim lofts slightly outside)
  for (const s of [-1, 1]) {
    add(body, rbox(0.035, 0.16, 4.9, 0.02), teal, s * 0.978, 0.6, 0.05);
    add(body, rbox(0.03, 0.035, 4.95, 0.01), gold, s * 0.985, 0.7, 0.05);
    add(body, rbox(0.08, 0.05, 5.4, 0.025), teal, s * 0.86, 0.88, -0.15, 0, 0, 0);
  }
  // bow deck + foredeck grip pads
  add(body, rbox(1.1, 0.06, 1.55, 0.04), white, 0, 0.925, -1.85, 0.085);
  add(body, rbox(0.74, 0.035, 0.95, 0.025), std('#8a6a45', 0.85), 0, 0.982, -1.75, 0.085);
  for (let i = 0; i < 4; i++) add(body, rbox(0.62, 0.012, 0.025, 0.005), std('#5c452d', 0.9), 0, 1.005 + i * 0.012, -2.1 + i * 0.22, 0.085);
  // cockpit recess + teak floor
  add(body, rbox(1.48, 0.2, 2.25, 0.08), std('#3a2b1e', 0.82), 0, 0.92, 0.42);
  add(body, rbox(1.28, 0.04, 1.65, 0.03), std('#8e6c47', 0.8), 0, 1.03, 0.48);
  // side coaming / gunwale caps
  for (const s of [-1, 1]) { add(body, rbox(0.13, 0.09, 2.55, 0.04), white, s * 0.82, 1.0, 0.28); add(body, rbox(0.06, 0.055, 1.7, 0.025), teal, s * 0.855, 1.052, 0.36); }
  // dashboard + windscreen
  add(body, rbox(1.42, 0.26, 0.3, 0.08), teal, 0, 1.08, -0.38, -0.2);
  add(body, rbox(1.3, 0.02, 2.0, 0.03), shared.glass, 0, 0.0, 0); // placeholder removed below
  body.children[body.children.length - 1].visible = false;
  const ws = add(body, rbox(1.28, 0.5, 0.035, 0.04), shared.glass, 0, 1.33, -0.44, -0.42); // windscreen
  for (const s of [-1, 1]) {
    add(body, rbox(0.03, 0.5, 0.72, 0.035), shared.glass, s * 0.72, 1.3, -0.08, -0.36, s * 0.5, s * -0.25);
    strut(body, [s * 0.68, 1.06, -0.62], [s * 0.55, 1.57, -0.3], 0.026, chrome, 8);
  }
  strut(body, [-0.58, 1.58, -0.3], [0.58, 1.58, -0.3], 0.03, chrome, 8);
  strut(body, [-1.36, 1.62, -0.3], [1.36, 1.62, -0.3], 0.0, chrome, 4); // no-op guard
  // seats: two buckets + rear bench
  for (const s of [-1, 1]) {
    add(body, rbox(0.5, 0.14, 0.5, 0.07), seat, s * 0.36, 1.12, 0.24); add(body, rbox(0.5, 0.52, 0.14, 0.07), seat, s * 0.36, 1.36, 0.5, 0.18);
    add(body, rbox(0.44, 0.04, 0.54, 0.02), white, s * 0.36, 1.18, 0.24); add(body, rbox(0.44, 0.36, 0.05, 0.02), white, s * 0.36, 1.38, 0.44, 0.18);
  }
  add(body, rbox(1.42, 0.15, 0.5, 0.07), seat, 0, 1.13, 1.32); add(body, rbox(1.42, 0.5, 0.14, 0.07), seat, 0, 1.37, 1.58, 0.15); add(body, rbox(1.36, 0.04, 0.52, 0.02), white, 0, 1.19, 1.32);
  // steering wheel + throttle
  add(body, new THREE.TorusGeometry(0.15, 0.022, 8, 22), trim, -0.36, 1.22, -0.06, -0.5); add(body, new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), chrome, -0.36, 1.2, -0.07, -0.5).rotation.x = Math.PI / 2;
  // bow rails, cleats, nav lights, headlamp
  for (const s of [-1, 1]) {
    tube(body, [[s * 0.86, 1.02, -0.72], [s * 0.8, 1.16, -1.55], [s * 0.5, 1.16, -2.35], [s * 0.06, 1.1, -2.88]], 0.026, chrome, 18, 6);
    strut(body, [s * 0.86, 0.99, -0.72], [s * 0.86, 1.17, -0.72], 0.024, chrome, 6); strut(body, [s * 0.78, 0.96, -1.58], [s * 0.8, 1.16, -1.58], 0.024, chrome, 6);
    add(body, ell(0.06, 0.05, 0.09, s < 0 ? navRed : navGreen, s * 0.84, 0.99, -1.12, 12)); add(body, rbox(0.13, 0.06, 0.2, 0.025), chrome, s * 0.8, 1.02, -0.3);
    add(body, rbox(0.26, 0.045, 0.46, 0.02), std('#8a6a45', 0.85), s * 0.36, 1.04, 0.6); // teak step pads
  }
  add(body, new THREE.CircleGeometry(0.085, 16), headMat, 0, 0.99, -2.92, -0.2).castShadow = false;
  add(body, rbox(0.22, 0.1, 0.16, 0.04), chrome, 0, 1.0, -2.82, -0.2);
  // stern: engine well, bench base, swim platform, outboard motor
  add(body, rbox(1.7, 0.32, 0.5, 0.06), white, 0, 0.9, 2.35); add(body, rbox(1.6, 0.08, 0.6, 0.04), std('#8a6a45', 0.85), 0, 1.09, 2.78, 0.1);
  add(body, rbox(0.72, 0.58, 0.74, 0.14), teal, 0, 0.98, 3.22); add(body, rbox(0.76, 0.17, 0.78, 0.1), white, 0, 1.2, 3.22); add(body, rbox(0.6, 0.05, 0.55, 0.03), trim, 0, 1.31, 3.22); add(body, rbox(0.68, 0.18, 0.7, 0.08), trim, 0, 0.6, 3.22);
  for (let i = 0; i < 4; i++) add(body, rbox(0.012, 0.19, 0.12, 0.005), teal, -0.24 + i * 0.16, 0.58, 3.58);
  // propeller
  const prop = new THREE.Group(); prop.position.set(0, 0.3, 3.56); body.add(prop);
  add(prop, new THREE.CylinderGeometry(0.07, 0.04, 0.3, 12), chrome, 0, 0, 0.1, Math.PI / 2);
  for (let k = 0; k < 3; k++) { const b = add(prop, new THREE.BoxGeometry(0.045, 0.32, 0.17), chrome, 0, 0, 0); b.rotation.z = k * Math.PI * 2 / 3; b.rotation.y = 0.4; b.translateY(0.16); }
  // name plates
  const nameMat = new THREE.MeshStandardMaterial({ map: signTexture('RAVI RUNNER', { bg: '#0f5c57', fg: '#fdf3d8', accent: '#d7ae55', border: false }), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(1.05, 0.25), nameMat, s * 0.993, 0.67, 1.05, 0, s * Math.PI / 2); p.castShadow = false; }
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('RAVI-01', 'green'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.42, 0.105), plateMat, 0, 0.82, 2.95).visible = true;
  add(body, rbox(0.16, 0.12, 0.16, 0.04), trim, 0, 1.12, 2.96); // stern light
  // chrome grab rail around cockpit
  tube(body, [[-0.86, 1.03, -0.62], [-0.9, 1.28, 0.05], [-0.9, 1.28, 1.25], [-0.8, 1.03, 1.75]], 0.022, chrome, 16, 6);
  tube(body, [[0.86, 1.03, -0.62], [0.9, 1.28, 0.05], [0.9, 1.28, 1.25], [0.8, 1.03, 1.75]], 0.022, chrome, 16, 6);
  for (const s of [-1, 1]) for (const z of [-0.1, 1.2]) strut(body, [s * 0.86, 1.0, z], [s * 0.9, 1.27, z], 0.02, chrome, 6);
  return { group, body, wheels: [], spinWheels: [], steerWheels: [], headMat, navRed, navGreen, rotors: [], props: [prop], prop, seat: new THREE.Vector3(-0.36, 1.2, 0.26), driverWindowSide: 0, dims: { length: 6.35, width: 2.0, height: 1.65, wheelbase: 0 }, exit: { left: -1.5, right: 1.5, back: 3.7 }, kind: 'boat', materials: { paintMat: white }, lights: { head: [[0, 1.0, -3.0]], brake: [[0, 1.15, 3.55]] } };
}

/* ============================================================ Clifton luxury yacht */
export function buildYacht(color = '#f5f2ea', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const white = paint(color, { metalness: 0.3, roughness: 0.22 }); const navy = paint('#173148', { metalness: 0.45, roughness: 0.28 }); const gold = std('#c9a259', 0.3, 0.85);
  const teak = std('#a37d51', 0.78, 0.05); const trim = shared.black; const chrome = shared.chrome; const seat = std('#d9cfbd', 0.72);
  const headMat = emissive('#fff8e6', '#ffeec2', 2.0); const cabinGlow = emissive('#ffd28a', '#ffbe66', 0.9);
  const hull = [
    { z: -6.9, w: 0.12, b: 0.3, t: 1.25, p: 0.72 }, { z: -6.2, w: 0.85, b: 0.05, t: 1.3, p: 0.6 }, { z: -5.0, w: 1.45, b: -0.2, t: 1.35, p: 0.52 }, { z: -2.8, w: 1.75, b: -0.32, t: 1.4, p: 0.5 },
    { z: 0.0, w: 1.82, b: -0.34, t: 1.4, p: 0.48 }, { z: 3.0, w: 1.8, b: -0.32, t: 1.38, p: 0.48 }, { z: 5.4, w: 1.72, b: -0.22, t: 1.34, p: 0.5 }, { z: 6.5, w: 1.62, b: -0.08, t: 1.3, p: 0.54 }, { z: 6.8, w: 1.5, b: 0.02, t: 2.1, p: 0.5 },
  ];
  add(body, loftAlongZ(hull, 28), white);
  // hull windows portholes + navy waterline stripe
  for (const s of [-1, 1]) {
    add(body, rbox(0.04, 0.14, 12.6, 0.03), navy, s * 1.8, 0.52, 0.05);
    add(body, rbox(0.045, 0.035, 12.8, 0.01), gold, s * 1.83, 0.64, 0.05);
    for (let k = 0; k < 5; k++) { add(body, rbox(0.04, 0.22, 0.72, 0.1), shared.glassBlue, s * 1.805, 1.08, -3.4 + k * 1.55); }
    // railings along bow and upper decks
    tube(body, [[s * 0.7, 1.42, -1.65], [s * 0.96, 1.62, -3.5], [s * 1.35, 1.66, -5.3], [s * 0.5, 1.58, -6.45], [0.02, 1.54, -6.9]], 0.028, chrome, 24, 6);
    for (const z of [-2.0, -3.4, -4.7, -5.7]) { const w = z < -5 ? 0.75 + (-z - 5) * 0.85 : z < -3.5 ? 0.8 + (-z - 2) * 0.4 : 0.82; strut(body, [s * w, 1.4, z], [s * (w + 0.02), 1.63, z], 0.022, chrome, 6); }
    tube(body, [[s * 1.76, 1.42, 1.5], [s * 1.76, 1.64, 2.8], [s * 1.74, 1.64, 5.0], [s * 1.58, 1.48, 6.5]], 0.026, chrome, 20, 6);
    for (const z of [1.8, 3.1, 4.3, 5.4, 6.2]) { const x = z > 5 ? 1.76 - (z - 5) * 0.16 : 1.76; strut(body, [s * x, 1.4, z], [s * x, 1.64, z], 0.022, chrome, 6); }
    // upper deck rails
    tube(body, [[s * 1.42, 2.5, 0.5], [s * 1.42, 2.5, 2.8], [s * 1.22, 2.5, 4.0]], 0.026, chrome, 14, 6);
    for (const z of [0.8, 1.8, 2.8, 3.8]) { const x = z > 2.8 ? 1.42 - (z - 2.8) * 0.17 : 1.42; strut(body, [s * x, 2.32, z], [s * x, 2.52, z], 0.022, chrome, 6); }
  }
  // teak main deck + bow sun pads + stern platform
  add(body, rbox(3.05, 0.08, 8.0, 0.03), teak, 0, 1.42, -1.35);
  add(body, rbox(2.6, 0.08, 2.4, 0.04), teak, 0, 1.43, -5.3);
  add(body, rbox(2.3, 0.16, 0.85, 0.05), teak, 0, 1.22, 6.95);
  for (const s of [-1, 1]) {
    add(body, rbox(0.96, 0.22, 1.45, 0.1), seat, s * 0.56, 1.58, -4.82, 0.06); add(body, rbox(0.72, 0.08, 0.4, 0.05), std('#3f7793', 0.7), s * 0.56, 1.73, -5.42, 0.35);
    // side walkways + bow seats
    add(body, rbox(0.62, 0.07, 3.2, 0.03), teak, s * 1.32, 1.43, 2.7);
  }
  // main deck cabin superstructure
  add(body, rbox(2.72, 1.08, 4.8, 0.18), white, 0, 1.95, 0.55);
  add(body, rbox(2.84, 0.12, 5.05, 0.06), white, 0, 2.5, 0.55);
  // wrap-around dark glazing with warm interior hint
  for (const s of [-1, 1]) {
    add(body, rbox(0.045, 0.62, 1.5, 0.08), shared.glass, s * 1.365, 2.0, 0.15);
    add(body, rbox(0.045, 0.62, 1.3, 0.08), shared.glass, s * 1.365, 2.0, 1.8);
    add(body, rbox(0.045, 0.58, 0.08, 0.03), white, s * 1.37, 2.0, 0.98);
  }
  add(body, rbox(2.35, 0.68, 0.05, 0.1), shared.glass, 0, 2.03, -1.865, 0.22);
  add(body, rbox(2.1, 0.52, 0.05, 0.12), shared.glass, 0, 2.02, 2.97);
  // rear deck lounge + dining table
  add(body, rbox(2.3, 0.2, 0.68, 0.1), seat, 0, 1.58, 3.85); add(body, rbox(2.35, 0.58, 0.16, 0.1), seat, 0, 1.86, 4.16, 0.16); add(body, rbox(0.8, 0.08, 0.6, 0.04), teak, 0, 1.62, 3.32);
  for (const s of [-1, 1]) add(body, rbox(0.5, 0.5, 0.5, 0.08), trim, s * 0.5, 1.5, 3.3);
  // upper flybridge deck
  add(body, rbox(2.6, 0.12, 3.5, 0.06), white, 0, 2.58, 1.5);
  add(body, rbox(2.3, 0.08, 1.7, 0.04), teak, 0, 2.66, 2.2);
  // flybridge helm console + bench + hardtop
  add(body, rbox(1.2, 0.55, 0.55, 0.08), white, -0.3, 2.92, 0.35); add(body, rbox(1.05, 0.36, 0.05, 0.04), shared.glassBlue, -0.3, 3.06, 0.08, -0.25);
  add(body, new THREE.TorusGeometry(0.16, 0.025, 8, 20), trim, -0.3, 3.16, 0.3, -0.6);
  add(body, rbox(2.05, 0.16, 0.55, 0.08), seat, 0, 2.75, 2.55); add(body, rbox(2.05, 0.48, 0.15, 0.08), seat, 0, 2.98, 2.87, 0.15);
  // hardtop + radar arch
  add(body, rbox(2.55, 0.1, 2.7, 0.08), white, 0, 3.78, 1.65);
  for (const s of [-1, 1]) { strut(body, [s * 1.2, 2.6, 2.5], [s * 1.2, 3.76, 2.65], 0.055, white, 8); strut(body, [s * 1.16, 2.6, 0.95], [s * 1.16, 3.76, 1.0], 0.05, white, 8); }
  add(body, rbox(0.85, 0.3, 0.5, 0.1), white, 0, 3.98, 2.55); const radar = add(body, new THREE.CylinderGeometry(0.03, 0.03, 0.38, 10), chrome, 0, 4.26, 2.55); const dome = add(body, new THREE.CylinderGeometry(0.26, 0.26, 0.14, 20), white, 0, 4.48, 2.55);
  add(body, new THREE.TorusGeometry(0.36, 0.035, 8, 22), chrome, 0, 4.63, 2.55).rotation.x = Math.PI / 2; strut(body, [0, 4.63, 2.55], [0, 5.4, 2.6], 0.02, chrome, 6); add(body, ell(0.07, 0.07, 0.07, emissive('#fff', '#fff', 1.4), 0, 5.42, 2.6, 10));
  // aft mast / flagpole
  strut(body, [0.9, 3.78, 2.9], [0.9, 4.9, 3.05], 0.025, chrome, 6);
  // windscreen wrap at flybridge
  add(body, rbox(2.3, 0.38, 0.035, 0.04), shared.glassBlue, 0, 3.0, 0.75, -0.45);
  // pool / jacuzzi hot tub on flybridge rear
  const tub = add(body, new THREE.CylinderGeometry(0.52, 0.48, 0.3, 22), white, 0.45, 2.85, 3.35); add(body, new THREE.CircleGeometry(0.42, 22), std('#2e9aa8', 0.15, 0.4), 0.45, 3.01, 3.35, -Math.PI / 2).castShadow = false;
  // lights, name, plate
  for (const s of [-1, 1]) {
    add(body, rbox(0.26, 0.12, 0.14, 0.05), white, s * 0.55, 1.55, -6.55); add(body, new THREE.CircleGeometry(0.06, 12), headMat, s * 0.55, 1.55, -6.625, 0, Math.PI).castShadow = false;
  }
  const nameMat = new THREE.MeshStandardMaterial({ map: signTexture('CLIFTON', { bg: '#f4f0e6', fg: '#173148', accent: '#c9a259', border: false }), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(1.5, 0.32), nameMat, s * 1.826, 1.22, 3.9, 0, s * Math.PI / 2); p.castShadow = false; }
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('KHI-786', 'green'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.5, 0.13), plateMat, 0, 1.12, 6.99, 0, 0).rotation.x = -0.1;
  // stern name + flag
  add(body, rbox(0.06, 0.06, 0.06, 0.02), emissive('#fff', '#fff', 1.6), 0, 2.58, 4.35);
  return { group, body, wheels: [], spinWheels: [], steerWheels: [], headMat, rotors: [], props: [], seat: new THREE.Vector3(-0.3, 2.82, 0.55), driverWindowSide: 0, dims: { length: 13.9, width: 3.7, height: 5.4, wheelbase: 0 }, exit: { left: -2.5, right: 2.5, back: 6.3 }, kind: 'yacht', materials: { paintMat: white }, lights: { head: [[-0.55, 1.55, -6.7], [0.55, 1.55, -6.7]], brake: [[0, 2.6, 4.45]] } };
}

/* ============================================================ Shaheen utility helicopter */
export function buildHelicopter(color = '#153a2f', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.62, roughness: 0.28 }); const white = paint('#ecebe4', { metalness: 0.4, roughness: 0.3 }); const gold = std('#c9a259', 0.3, 0.85); const trim = shared.black; const carbon = shared.carbon;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.2); const navRed = emissive('#ff2a2a', '#ff0000', 2.2); const navGreen = emissive('#2aff6a', '#00ff44', 2.2); const beacon = emissive('#ff3322', '#ff1100', 1.8);
  const fus = [
    { z: -3.35, w: 0.28, b: 1.08, t: 1.42, p: 0.8 }, { z: -3.05, w: 0.64, b: 0.88, t: 1.7, p: 0.72 }, { z: -2.5, w: 0.94, b: 0.74, t: 2.02, p: 0.64 }, { z: -1.7, w: 1.1, b: 0.68, t: 2.24, p: 0.58 },
    { z: -0.7, w: 1.15, b: 0.66, t: 2.34, p: 0.56 }, { z: 0.3, w: 1.1, b: 0.68, t: 2.32, p: 0.56 }, { z: 1.2, w: 0.88, b: 0.76, t: 2.22, p: 0.6 }, { z: 1.9, w: 0.48, b: 1.05, t: 2.1, p: 0.66 },
    { z: 2.7, w: 0.3, b: 1.38, t: 2.02, p: 0.7 }, { z: 3.8, w: 0.22, b: 1.58, t: 1.98, p: 0.75 }, { z: 4.9, w: 0.15, b: 1.68, t: 1.96, p: 0.8 },
  ];
  add(body, loftAlongZ(fus, 26), paintMat);
  // belly skid plate
  add(body, rbox(1.0, 0.1, 2.6, 0.1), std('#22282a', 0.5, 0.4), 0, 0.69, -0.7);
  // gold + cream livery stripes along fuselage
  for (const s of [-1, 1]) {
    add(body, rbox(0.03, 0.09, 3.0, 0.03), gold, s * 1.14, 1.42, -0.55);
    add(body, rbox(0.028, 0.035, 3.1, 0.02), white, s * 1.15, 1.52, -0.55);
    // side cabin windows + door frames
    add(body, rbox(0.035, 0.48, 0.72, 0.08), shared.glass, s * 1.105, 1.94, -0.2, 0, 0, s * -0.03);
    add(body, rbox(0.035, 0.46, 0.6, 0.08), shared.glass, s * 1.085, 1.93, 0.65, 0, 0, s * -0.02);
    add(body, rbox(0.03, 0.03, 1.8, 0.01), trim, s * 1.135, 1.63, 0.2);
    add(body, rbox(0.04, 0.03, 0.14, 0.012), trim, s * 1.14, 1.8, 0.28);
    // canopy frames
    strut(body, [s * 0.72, 1.0, -2.95], [s * 0.74, 2.05, -2.28], 0.035, trim, 8);
    strut(body, [s * 0.78, 2.28, -1.5], [s * 1.11, 1.72, -1.7], 0.035, trim, 8);
    // exhausts
    const ex = add(body, new THREE.CylinderGeometry(0.13, 0.16, 0.55, 14), shared.darkChrome, s * 0.62, 2.28, 1.35, Math.PI / 2 - 0.5, s * 0.25); 
    // nav lights on boom / belly
    add(body, ell(0.05, 0.05, 0.07, s < 0 ? navRed : navGreen, s * 0.95, 1.34, 1.75, 10));
  }
  // canopy glazing bubble
  const can = [
    { z: -3.32, w: 0.34, b: 1.08, t: 1.44, p: 0.76 }, { z: -3.0, w: 0.72, b: 1.02, t: 1.74, p: 0.68 }, { z: -2.5, w: 0.9, b: 1.06, t: 2.08, p: 0.64 }, { z: -1.95, w: 0.96, b: 1.14, t: 2.22, p: 0.62 }, { z: -1.55, w: 0.95, b: 1.2, t: 2.24, p: 0.62 },
  ];
  add(body, loftAlongZ(can, 24), shared.glassBlue);
  // canopy frame struts
  for (const s of [-1, 1]) { strut(body, [s * 0.8, 1.08, -2.6], [s * 0.72, 2.1, -2.35], 0.04, paintMat, 8); strut(body, [s * 0.75, 2.16, -2.35], [s * 0.55, 2.27, -1.55], 0.036, paintMat, 8); }
  strut(body, [0, 1.16, -3.3], [0, 2.16, -2.55], 0.036, paintMat, 8);
  // chin searchlight + nose sensor
  add(body, rbox(0.3, 0.22, 0.4, 0.08), trim, 0, 0.98, -2.72); add(body, new THREE.CylinderGeometry(0.1, 0.12, 0.12, 16), chrome, 0, 0.95, -2.95, Math.PI / 2); add(body, new THREE.CircleGeometry(0.085, 16), headMat, 0, 0.95, -3.015, 0, Math.PI).castShadow = false;
  // engine cowling above cabin
  add(body, rbox(1.25, 0.5, 2.2, 0.2), std('#2a3230', 0.48, 0.65), 0, 2.46, 0.45); add(body, rbox(1.0, 0.25, 1.2, 0.12), paintMat, 0, 2.72, 0.2);
  for (let i = 0; i < 4; i++) add(body, rbox(1.1, 0.025, 0.1, 0.01), trim, 0, 2.72, 0.45 + i * 0.14);
  // rotor mast + hub + blades
  add(body, new THREE.CylinderGeometry(0.17, 0.22, 0.55, 16), shared.darkChrome, 0, 2.86, -0.25);
  const rotor = new THREE.Group(); rotor.position.set(0, 3.16, -0.25); body.add(rotor);
  add(rotor, new THREE.CylinderGeometry(0.32, 0.38, 0.22, 18), shared.darkChrome, 0, 0, 0); add(rotor, new THREE.SphereGeometry(0.2, 16, 10), paintMat, 0, 0.16, 0);
  const bladeMat = carbon, tipMat = paint('#d8a637', { metalness: 0.4, roughness: 0.4 });
  for (let k = 0; k < 3; k++) {
    const arm = new THREE.Group(); arm.rotation.y = k * Math.PI / 3; rotor.add(arm);
    for (const s of [-1, 1]) {
      const blade = add(arm, rbox(4.6, 0.055, 0.34, 0.03), bladeMat, s * 2.4, 0, 0, 0, 0, s * -0.018); const tip = add(arm, rbox(0.42, 0.06, 0.345, 0.03), tipMat, s * 4.5, 0, 0); 
      // grip
      add(arm, rbox(0.55, 0.11, 0.2, 0.04), shared.darkChrome, s * 0.48, 0, 0);
    }
  }
  // tail fin + stabilizers + tail rotor
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(0.95, 1.55); finShape.lineTo(0.95, 2.05); finShape.lineTo(0.48, 2.05); finShape.lineTo(-0.52, 0.15); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  // fin shape XY -> want along ZY: rotate Y by -PI/2 maps +X to +Z? R_y(-90): x' = -z, z' = x. so shape x becomes z.
  const fin = add(body, finGeo, paintMat, -0.06, 1.94, 3.95, 0, -Math.PI / 2, 0); fin.castShadow = true;
  add(body, rbox(2.1, 0.055, 0.42, 0.03), paintMat, 0, 1.98, 4.2);
  for (const s of [-1, 1]) add(body, rbox(0.1, 0.5, 0.3, 0.03), paintMat, s * 1.05, 2.02, 4.26, 0, 0, s * 0.25);
  const tailRotor = new THREE.Group(); tailRotor.position.set(0.22, 2.25, 4.92); body.add(tailRotor);
  add(tailRotor, new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), shared.darkChrome, -0.08, 0, 0).rotation.z = Math.PI / 2;
  for (let k = 0; k < 2; k++) { const arm = new THREE.Group(); arm.rotation.x = k * Math.PI / 2; tailRotor.add(arm); add(arm, rbox(0.035, 1.5, 0.12, 0.02), carbon, 0, 0, 0); add(arm, rbox(0.04, 0.16, 0.125, 0.02), tipMat, 0, 0.72, 0); add(arm, rbox(0.04, 0.16, 0.125, 0.02), tipMat, 0, -0.72, 0); }
  // beacon lights
  add(body, ell(0.055, 0.07, 0.055, beacon, 0, 2.76, 1.6, 10)); add(body, ell(0.055, 0.07, 0.055, beacon, 0, 1.82, 4.55, 10));
  // skids
  for (const s of [-1, 1]) {
    tube(body, [[s * 0.86, 0.12, -2.45], [s * 0.86, 0.03, -1.9], [s * 0.86, 0.03, -0.5], [s * 0.86, 0.03, 0.9], [s * 0.86, 0.12, 1.45]], 0.055, shared.darkChrome, 22, 8);
    strut(body, [s * 0.86, 0.06, -1.35], [s * 0.62, 0.82, -1.05], 0.045, shared.darkChrome, 8); strut(body, [s * 0.86, 0.06, 0.55], [s * 0.62, 0.82, 0.42], 0.045, shared.darkChrome, 8);
    strut(body, [s * 0.86, 0.25, -1.7], [s * 0.82, 0.55, -1.25], 0.028, shared.darkChrome, 6);
  }
  // side branding
  const nameMat = new THREE.MeshStandardMaterial({ map: signTexture('SHAHEEN AIR', { bg: '#153a2f', fg: '#f8eed4', accent: '#d7ae55', border: false }), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(1.15, 0.27), nameMat, s * 1.005, 1.42, -1.1, 0, s * Math.PI / 2, s * 0.06); p.castShadow = false; }
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('AV-786', 'green'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.42, 0.105), plateMat, -0.7, 2.02, 0.97, 0, -Math.PI / 2).rotation.y = -Math.PI / 2;
  return { group, body, wheels: [], spinWheels: [], steerWheels: [], headMat, navRed, navGreen, rotors: [rotor, tailRotor], mainRotor: rotor, tailRotor, props: [], seat: new THREE.Vector3(-0.42, 1.72, -1.55), driverWindowSide: 0, dims: { length: 8.4, width: 2.4, height: 3.4, rotor: 10.2, wheelbase: 0 }, exit: { left: -1.7, right: 1.7, back: 2.6 }, kind: 'heli', materials: { paintMat }, lights: { head: [[0, 0.95, -3.1]], brake: [[0, 2.3, 1.7]] } };
}

/* ============================================================ Skyliner 500 private jet */
function wingGeo(pts, thick = 0.16) {
  // pts: [[x,z],...] planform, shape built with (x, -z) then rotated onto XZ.
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => { if (i === 0) sh.moveTo(x, -z); else sh.lineTo(x, -z); }); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0, 0); return g;
}
export function buildPlane(color = '#f3f1ec', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const white = paint(color, { metalness: 0.4, roughness: 0.24 }); const green = paint('#123f33', { metalness: 0.55, roughness: 0.26 }); const gold = std('#c9a259', 0.28, 0.9); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.2); const brakeMat = emissive('#650b0b', '#ff160e', 1.2); const navRed = emissive('#ff2a2a', '#ff0000', 2.4); const navGreen = emissive('#2aff6a', '#00ff44', 2.4);
  const fus = [
    { z: -6.55, w: 0.06, b: 1.38, t: 1.5, p: 0.85 }, { z: -6.25, w: 0.36, b: 1.22, t: 1.7, p: 0.8 }, { z: -5.7, w: 0.63, b: 1.05, t: 1.96, p: 0.76 }, { z: -4.8, w: 0.81, b: 0.94, t: 2.15, p: 0.74 },
    { z: -3.4, w: 0.87, b: 0.88, t: 2.23, p: 0.74 }, { z: -0.8, w: 0.87, b: 0.87, t: 2.24, p: 0.74 }, { z: 1.8, w: 0.83, b: 0.9, t: 2.26, p: 0.74 }, { z: 3.4, w: 0.72, b: 1.03, t: 2.3, p: 0.74 },
    { z: 4.7, w: 0.5, b: 1.34, t: 2.4, p: 0.76 }, { z: 5.8, w: 0.26, b: 1.72, t: 2.5, p: 0.8 }, { z: 6.25, w: 0.08, b: 1.98, t: 2.46, p: 0.86 },
  ];
  add(body, loftAlongZ(fus, 28), white);
  // green belly + gold cheat lines
  for (const s of [-1, 1]) {
    add(body, rbox(0.03, 0.1, 9.2, 0.03), gold, s * 0.832, 1.35, -0.8);
    add(body, rbox(0.03, 0.045, 9.6, 0.02), green, s * 0.85, 1.25, -0.7);
    // cabin windows
    for (let k = 0; k < 11; k++) add(body, rbox(0.03, 0.22, 0.3, 0.06), shared.glassBlue, s * 0.855, 1.86, -3.65 + k * 0.62);
    // cockpit side windows (angled)
    add(body, rbox(0.04, 0.36, 0.52, 0.07), shared.glassBlue, s * 0.68, 1.92, -4.65, 0, s * -0.18, s * 0.25);
    // door outline
    add(body, rbox(0.035, 1.3, 0.05, 0.02), std('#b8b6ae', 0.5), s * 0.858, 1.6, -3.0);
    add(body, rbox(0.035, 1.3, 0.05, 0.02), std('#b8b6ae', 0.5), s * 0.858, 1.6, -2.2);
    add(body, rbox(0.04, 0.05, 0.85, 0.02), std('#b8b6ae', 0.5), s * 0.862, 2.25, -2.6);
  }
  // cockpit windshield wrap (top/front)
  const ws = [
    { z: -6.02, w: 0.3, b: 1.34, t: 1.56, p: 0.84 }, { z: -5.62, w: 0.58, b: 1.42, t: 1.9, p: 0.78 }, { z: -5.1, w: 0.74, b: 1.5, t: 2.13, p: 0.76 }, { z: -4.55, w: 0.78, b: 1.54, t: 2.2, p: 0.76 },
  ];
  add(body, loftAlongZ(ws, 24), shared.glassBlue);
  for (const s of [-1, 1]) { strut(body, [s * 0.68, 1.48, -5.05], [s * 0.5, 2.12, -5.2], 0.04, white, 8); }
  strut(body, [0, 1.58, -6.02], [0, 2.15, -5.02], 0.04, white, 8); add(body, rbox(0.06, 0.06, 0.06, 0.02), trim, 0, 1.67, -6.04);
  // wing roots fairing + wings
  for (const s of [-1, 1]) {
    add(body, rbox(1.2, 0.2, 2.9, 0.12), white, s * 0.55, 1.3, 0.55);
    const wg = wingGeo(s * s > 0 ? [[0.35, -0.95], [5.6, 1.05], [5.45, 1.48], [0.35, 1.85]] : [[-0.35, -0.95], [-5.6, 1.05], [-5.45, 1.48], [-0.35, 1.85]]);
    if (s > 0) wg.scale(-1, 1, 1); // shape is built for +X, mirror for left
    const wing = add(body, wg, white, 0, 1.2, 0); wing.castShadow = true;
    // wing stripe + winglet
    const wl = add(body, rbox(0.09, 0.72, 0.62, 0.04), green, s * 5.58, 1.75, 1.55, -0.25, 0, s * 0.22); const wlTip = add(body, rbox(0.1, 0.1, 0.64, 0.04), gold, s * 5.535, 2.1, 1.62, -0.25, 0, s * 0.22);
    // nav light on tip
    add(body, ell(0.055, 0.045, 0.08, s < 0 ? navRed : navGreen, s * 5.68, 1.62, 1.2, 10));
    // flap track fairings
    for (const z of [1.1, 1.5]) add(body, rbox(0.9, 0.12, 0.3, 0.05), std('#d6d4cc', 0.45, 0.3), s * 2.8, 1.31, z + 0.2, 0, 0, 0);
  }
  // engines (rear fuselage mounted)
  for (const s of [-1, 1]) {
    const ex = s * 1.28;
    add(body, new THREE.CylinderGeometry(0.4, 0.44, 2.2, 22), white, ex, 1.62, 2.6, Math.PI / 2);
    add(body, new THREE.CylinderGeometry(0.4, 0.27, 0.5, 22), shared.chrome, ex, 1.62, 1.35, Math.PI / 2);
    add(body, new THREE.CylinderGeometry(0.31, 0.31, 0.05, 22), trim, ex, 1.62, 1.08, Math.PI / 2);
    add(body, new THREE.CylinderGeometry(0.35, 0.4, 0.35, 22), shared.darkChrome, ex, 1.62, 3.87, Math.PI / 2);
    add(body, new THREE.CylinderGeometry(0.26, 0.26, 0.36, 22), shared.black, ex, 1.62, 3.9, Math.PI / 2);
    add(body, new THREE.CylinderGeometry(0.445, 0.445, 0.12, 22), gold, ex, 1.62, 1.82, Math.PI / 2);
    add(body, rbox(0.32, 0.52, 1.5, 0.1), white, s * 0.95, 1.58, 2.55, 0, 0, 0);
    add(body, ell(0.045, 0.045, 0.05, emissive('#fff', '#fff', 2), ex, 2.08, 1.5, 8));
  }
  // tail fin, T-tail stabilizer
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(2.05, 1.9); finShape.lineTo(2.45, 1.9); finShape.lineTo(2.2, 1.5); finShape.lineTo(0.8, 0.0); finShape.closePath();
  // constructed in XY where x->z, y->y; simpler custom polygon in z,y via extrude:
  const fsh = new THREE.Shape(); fsh.moveTo(0, 0); fsh.lineTo(1.35, 2.15); fsh.lineTo(2.1, 2.15); fsh.lineTo(2.3, 1.72); fsh.lineTo(0.85, 0); fsh.closePath();
  const fg = new THREE.ExtrudeGeometry(fsh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  // map shape (a,b) -> world (z=4.05+a, y=2.1+b) by rotateY(-PI/2): x'=-depth..., z'=shapeX. Geometry local x after rotation = -z(depth)
  fg.rotateY(-Math.PI / 2); fg.translate(0.07, 2.1, 4.05);
  add(body, fg, white);
  // fin stripes
  const finStripe = new THREE.BoxGeometry(0.2, 0.24, 1.8); const fs = add(body, finStripe, green, 0, 3.2, 5.25, -0.56); fs.scale.set(0.62, 1, 1); const fs2 = add(body, new THREE.BoxGeometry(0.22, 0.06, 1.85), gold, 0, 3.02, 5.35, -0.56); fs2.scale.set(0.62, 1, 1);
  // T-tail horizontal stabilizer
  for (const s of [-1, 1]) {
    const pts = s > 0 ? [[0, 4.0], [2.34, 5.15], [2.3, 5.52], [0, 5.3]] : [[-0., 4.0], [-2.34, 5.15], [-2.3, 5.52], [0, 5.3]];
    const hg = wingGeo(pts.map(([x, z]) => [s > 0 ? x : -Math.abs(x), z]), 0.11); // build local +x version then mirror below
    let geo = hg; if (s < 0) { geo = wingGeo([[0, 4.0], [2.34, 5.15], [2.3, 5.52], [0, 5.3]], 0.11); geo.scale(-1, 1, 1); }
    add(body, geo, white, 0, 4.08, 0);
    add(body, ell(0.045, 0.045, 0.065, s < 0 ? navRed : navGreen, s * 2.34, 4.14, 5.5, 8));
  }
  // registration + sign + plate
  const nameMat = new THREE.MeshStandardMaterial({ map: signTexture('SKYLINER 500', { bg: '#f3f1ec', fg: '#123f33', accent: '#c9a259', border: false }), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(2.0, 0.4), nameMat, s * 0.845, 1.62, -1.0, 0, s * Math.PI / 2); p.castShadow = false; }
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('AP-PAK', 'green'), roughness: 0.5 }); for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(0.65, 0.17), plateMat, s * 0.74, 1.14, 3.05, 0, s * Math.PI / 2); p.castShadow = false; }
  // landing gear
  const wheels = [], spinWheels = [];
  const addGear = (x, z, r, steer = false) => {
    const w = makeWheel({ r, w: r * 0.5, rim: '#c7c9cc', spokes: 6, detail, caliper: null }); w.pivot.position.set(x, r, z); group.add(w.pivot); wheels.push({ pivot: w.pivot, spin: w.spin, front: steer, radius: r, side: Math.sign(x) }); spinWheels.push(w.spin);
  };
  for (const s of [-1, 1]) { addGear(s * 1.28, 0.55, 0.33); strut(body, [s * 1.05, 1.0, 0.55], [s * 1.28, 0.33, 0.55], 0.06, chrome, 8); }
  for (const s of [-1, 1]) addGear(s * 0.26, -4.75, 0.23, true); strut(body, [0, 1.25, -4.75], [0, 0.24, -4.75], 0.06, chrome, 8);
  // landing lights
  for (const s of [-1, 1]) { add(body, rbox(0.28, 0.11, 0.16, 0.04), chrome, s * 0.46, 1.14, -1.2); add(body, new THREE.CircleGeometry(0.06, 12), headMat, s * 0.46, 1.14, -1.285).rotation.y = Math.PI; }
  return { group, body, wheels, spinWheels, steerWheels: [], headMat, navRed, navGreen, rotors: [], props: [], seat: new THREE.Vector3(-0.35, 1.82, -4.4), driverWindowSide: 0, dims: { length: 12.9, width: 11.5, height: 5.3, wheelbase: 5.3 }, exit: { left: -2.0, right: 2.0, back: 7.2 }, kind: 'plane', materials: { paintMat: white }, lights: { head: [[-0.46, 1.14, -1.35], [0.46, 1.14, -1.35], [0, 1.5, -6.6]], brake: [[0, 2.2, 4.0]] } };
}
