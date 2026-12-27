import * as THREE from 'three';
import { loftAlongZ, loftAlongY } from '../../world/geometry.js';
import { plateTexture, signTexture, lightboxTexture, billboardTexture } from '../../world/textures.js';
import { shared, paint, std, emissive, rbox, add, ell, strut, tube, box, makeWheel, addBlob } from './common.js';

/* ============================================================ Loader Rickshaw */
export function buildRickshaw(color = '#1f6b45', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.55, roughness: 0.34 }); const yellow = paint('#e3b12a', { metalness: 0.45, roughness: 0.36 });
  const red = std('#b32a24', 0.5, 0.2); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffedc2', 2.2); const brakeMat = emissive('#6d0a0a', '#ff160e', 1.1); const amberMat = shared.amber;
  addBlob(group, 1.8, 3.2);
  // wheels: single front, two rear
  const wf = makeWheel({ r: 0.29, w: 0.15, rim: '#b9bcc0', spokes: 8, detail, caliper: null });
  wf.pivot.position.set(0, 0.29, -1.02); group.add(wf.pivot);
  const wrL = makeWheel({ r: 0.29, w: 0.17, rim: '#b9bcc0', spokes: 8, detail, caliper: null }); wrL.pivot.position.set(-0.56, 0.29, 0.64); group.add(wrL.pivot);
  const wrR = makeWheel({ r: 0.29, w: 0.17, rim: '#b9bcc0', spokes: 8, detail, caliper: null }); wrR.pivot.position.set(0.56, 0.29, 0.64); group.add(wrR.pivot);
  const wheels = [{ pivot: wf.pivot, spin: wf.spin, front: true, radius: 0.29, side: 0 }, { pivot: wrL.pivot, spin: wrL.spin, front: false, radius: 0.29, side: -1 }, { pivot: wrR.pivot, spin: wrR.spin, front: false, radius: 0.29, side: 1 }];
  // front fork + handlebar + mudguard
  for (const s of [-1, 1]) { strut(body, [s * 0.1, 0.3, -1.0], [s * 0.1, 0.98, -0.62], 0.03, trim, 8); }
  const mud = add(body, new THREE.TorusGeometry(0.335, 0.04, 7, 14, Math.PI * 1.05), yellow, 0, 0.29, -1.02); mud.rotation.y = Math.PI / 2; mud.rotation.z = 0;
  strut(body, [-0.3, 1.1, -0.58], [0.3, 1.1, -0.58], 0.032, chrome, 8);
  for (const s of [-1, 1]) { const grip = add(body, new THREE.CylinderGeometry(0.043, 0.043, 0.15, 10), trim, s * 0.29, 1.1, -0.58); grip.rotation.z = Math.PI / 2; }
  add(body, rbox(0.3, 0.18, 0.1, 0.04), paintMat, 0, 0.95, -0.64, -0.2);
  const head = add(body, new THREE.CylinderGeometry(0.115, 0.135, 0.12, 20), chrome, 0, 0.86, -0.74, Math.PI / 2); add(body, new THREE.CircleGeometry(0.095, 20), headMat, 0, 0.86, -0.806, 0, Math.PI).castShadow = false;
  // chassis + rear axle
  add(body, rbox(1.02, 0.12, 1.72, 0.04), trim, 0, 0.42, 0.1); const axle = add(body, new THREE.CylinderGeometry(0.05, 0.05, 1.22, 10), trim, 0, 0.29, 0.64); axle.rotation.z = Math.PI / 2;
  // floorboard
  add(body, rbox(0.72, 0.07, 0.62, 0.03), trim, 0, 0.5, -0.36, 0.04);
  // scooter nose
  const nose = [{ z: -1.12, w: 0.22, b: 0.55, t: 0.78, p: 0.7 }, { z: -0.92, w: 0.33, b: 0.48, t: 0.92, p: 0.65 }, { z: -0.62, w: 0.4, b: 0.46, t: 0.98, p: 0.62 }, { z: -0.2, w: 0.5, b: 0.46, t: 0.98, p: 0.6 }, { z: 0.0, w: 0.55, b: 0.44, t: 0.95, p: 0.58 }];
  add(body, loftAlongZ(nose, 20), paintMat);
  // front apron decorative plate
  const apron = billboardTexture(['Rickshaw Art', 'لاہور'], { style: 'truck' });
  const apronMat = new THREE.MeshStandardMaterial({ map: apron, roughness: 0.5, metalness: 0.2 });
  add(body, new THREE.PlaneGeometry(0.62, 0.42), apronMat, 0, 0.78, -0.965, -0.32, Math.PI + 0, 0).castShadow = false;
  // rear tub
  const tub = [{ z: -0.18, w: 0.5, b: 0.45, t: 1.02, p: 0.58 }, { z: 0.0, w: 0.57, b: 0.43, t: 1.06, p: 0.54 }, { z: 0.5, w: 0.59, b: 0.42, t: 1.08, p: 0.52 }, { z: 1.05, w: 0.585, b: 0.44, t: 1.08, p: 0.52 }, { z: 1.3, w: 0.56, b: 0.5, t: 1.04, p: 0.58 }, { z: 1.4, w: 0.5, b: 0.58, t: 0.98, p: 0.64 }];
  add(body, loftAlongZ(tub, 22), paintMat);
  // lower rear valance / bumper + tiny tail lights
  add(body, rbox(1.05, 0.16, 0.14, 0.05), trim, 0, 0.5, 1.34);
  for (const s of [-1, 1]) {
    add(body, rbox(0.16, 0.11, 0.06, 0.03), brakeMat, s * 0.4, 0.74, 1.385);
    add(body, rbox(0.08, 0.08, 0.06, 0.03), amberMat, s * 0.24, 0.74, 1.385);
    // side panels yellow stripe
    add(body, rbox(0.022, 0.22, 0.96, 0.02), yellow, s * 0.598, 0.86, 0.62);
    add(body, rbox(0.026, 0.06, 0.98, 0.015), red, s * 0.6, 0.65, 0.62);
    // rear fender arch
    const arch = add(body, new THREE.TorusGeometry(0.34, 0.045, 7, 16, Math.PI), yellow, s * 0.63, 0.29, 0.64); arch.rotation.y = Math.PI / 2;
  }
  // seats
  add(body, rbox(0.86, 0.16, 0.48, 0.07), std('#30251f', 0.72), 0, 1.03, 0.68); add(body, rbox(0.9, 0.5, 0.14, 0.07), std('#7c2a24', 0.68), 0, 1.28, 0.98, -0.14);
  add(body, rbox(0.9, 0.4, 0.07, 0.03), std('#c79a45', 0.55, 0.35), 0, 1.28, 0.905, -0.14);
  add(body, rbox(0.46, 0.14, 0.42, 0.07), std('#30251f', 0.72), 0, 1.04, -0.08);
  // canopy roof + posts
  add(body, loftAlongZ([{ z: -0.82, w: 0.42, b: 1.56, t: 1.63, p: 0.6 }, { z: -0.4, w: 0.56, b: 1.6, t: 1.68, p: 0.56 }, { z: 0.3, w: 0.61, b: 1.64, t: 1.72, p: 0.54 }, { z: 0.95, w: 0.62, b: 1.62, t: 1.7, p: 0.54 }, { z: 1.42, w: 0.57, b: 1.52, t: 1.62, p: 0.6 }], 20), paintMat);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.55, 1.68, 0.98], [s * 0.585, 1.06, 1.05], 0.026, trim, 7);
    strut(body, [s * 0.52, 1.64, 0.2], [s * 0.585, 1.06, 0.24], 0.024, trim, 7);
    strut(body, [s * 0.43, 1.62, -0.48], [s * 0.46, 1.02, -0.32], 0.024, trim, 7);
    // painted side curtains (yellow tarp roof valance)
    add(body, rbox(0.03, 0.16, 1.5, 0.02), yellow, s * 0.6, 1.56, 0.5, 0, 0, s * 0.06);
    // tinsel strings
    for (let k = 0; k < 8; k++) { const col = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#d81b60'][k % 6]; add(body, new THREE.SphereGeometry(0.035, 8, 6), emissive(col, col, 0.35), s * (0.68 + Math.sin(k * 1.2) * 0.02), 1.38 - k * 0.038, 1.36 - k * 0.02).castShadow = false; }
  }
  // windscreen
  add(body, rbox(0.82, 0.5, 0.035, 0.03), shared.glass, 0, 1.34, -0.51, -0.26);
  add(body, rbox(0.9, 0.045, 0.06, 0.02), trim, 0, 1.6, -0.57, -0.26); add(body, rbox(0.9, 0.045, 0.06, 0.02), trim, 0, 1.08, -0.44, -0.26);
  for (const s of [-1, 1]) strut(body, [s * 0.43, 1.1, -0.46], [s * 0.42, 1.6, -0.58], 0.022, trim, 6);
  // back panel decoration + plate
  const rearTex = new THREE.MeshStandardMaterial({ map: billboardTexture(['Lahore', 'لاہور'], { style: 'truck' }), roughness: 0.55, metalness: 0.2 });
  add(body, new THREE.PlaneGeometry(0.86, 0.34), rearTex, 0, 0.94, 1.424, 0, 0, 0).castShadow = false;
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('LEB-304'), roughness: 0.5 });
  add(body, new THREE.PlaneGeometry(0.36, 0.095), plateMat, 0, 0.36, 1.425).castShadow = false;
  add(body, rbox(0.24, 0.055, 0.08, 0.02), trim, 0, 0.95, -0.83, -0.2); // number plate light bar
  return { group, body, wheels, spinWheels: wheels.map(w => w.spin), steerWheels: [wf.pivot], headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(0, 1.16, -0.06), driverWindowSide: 0, dims: { length: 2.62, width: 1.3, height: 1.74, wheelbase: 1.66 }, exit: { left: -1.05, right: 1.05, back: 2.0 }, kind: 'rickshaw', materials: { paintMat }, lights: { head: [[0, 0.86, -1.0]], brake: [[-0.4, 0.74, 1.5], [0.4, 0.74, 1.5]] } };
}

/* ============================================================ CD 70 Motorbike */
export function buildBike(color = '#b41f1b', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.65, roughness: 0.28 }); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.2); const brakeMat = emissive('#6d0a0a', '#ff160e', 1.1); const amberMat = shared.amber;
  addBlob(group, 0.95, 2.3);
  const wf = makeWheel({ r: 0.3, w: 0.09, rim: '#c2c5c8', spokes: 10, detail, caliper: null }); wf.pivot.position.set(0, 0.3, -0.68); group.add(wf.pivot);
  const wr = makeWheel({ r: 0.3, w: 0.1, rim: '#c2c5c8', spokes: 10, detail, caliper: null }); wr.pivot.position.set(0, 0.3, 0.66); group.add(wr.pivot);
  // frame
  strut(body, [0, 0.94, -0.42], [0, 0.78, 0.24], 0.035, trim, 8); strut(body, [0, 0.78, 0.24], [0, 0.36, 0.18], 0.032, trim, 8);
  strut(body, [0, 0.92, -0.4], [0, 0.48, -0.26], 0.032, trim, 8); strut(body, [0, 0.72, 0.28], [0, 0.36, 0.66], 0.03, trim, 8);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.09, 0.3, -0.68], [s * 0.085, 1.08, -0.42], 0.026, chrome, 8); // fork
    strut(body, [s * 0.09, 0.94, -0.42], [s * 0.09, 1.02, 0.65], 0.022, trim, 7); // rear subframe
    strut(body, [s * 0.09, 0.92, 0.32], [s * 0.15, 0.34, 0.66], 0.026, chrome, 8); // shocks
  }
  // engine + cylinder
  add(body, rbox(0.27, 0.3, 0.34, 0.07), std('#2d3033', 0.45, 0.7), 0, 0.5, 0.02);
  add(body, rbox(0.21, 0.22, 0.22, 0.04), std('#4c5054', 0.5, 0.65), 0, 0.73, -0.09, -0.25);
  for (let i = 0; i < 4; i++) add(body, new THREE.BoxGeometry(0.25, 0.018, 0.24), std('#696d70', 0.45, 0.7), 0, 0.65 + i * 0.055, -0.06 - i * 0.012, -0.25);
  const crank = add(body, new THREE.CylinderGeometry(0.115, 0.115, 0.06, 16), chrome, 0.165, 0.48, 0.06); crank.rotation.z = Math.PI / 2;
  // exhaust
  tube(body, [[0.05, 0.6, -0.12], [0.15, 0.42, -0.26], [0.17, 0.3, 0.05], [0.17, 0.32, 0.45]], 0.03, chrome, 16, 8);
  const muff = add(body, new THREE.CylinderGeometry(0.07, 0.06, 0.62, 14), chrome, 0.175, 0.35, 0.62, Math.PI / 2, 0, 0); add(body, new THREE.CylinderGeometry(0.042, 0.042, 0.64, 12), trim, 0.175, 0.35, 0.63, Math.PI / 2, 0, 0);
  // fuel tank
  ell(body, 0.19, 0.15, 0.36, paintMat, 0, 0.9, -0.06, 24);
  add(body, rbox(0.08, 0.06, 0.1, 0.025), trim, 0, 1.055, -0.12);
  add(body, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 14), chrome, 0, 1.052, -0.28);
  for (const s of [-1, 1]) add(body, rbox(0.012, 0.05, 0.46, 0.01), std('#e6c15a', 0.35, 0.5), s * 0.188, 0.91, -0.06);
  // seat + rack + fenders
  add(body, rbox(0.23, 0.085, 0.64, 0.045), trim, 0, 0.95, 0.3); add(body, rbox(0.2, 0.09, 0.16, 0.04), trim, 0, 1.0, 0.64);
  const fF = add(body, new THREE.TorusGeometry(0.34, 0.035, 7, 16, Math.PI * 0.9), paintMat, 0, 0.3, -0.68); fF.rotation.y = Math.PI / 2;
  const fR = add(body, new THREE.TorusGeometry(0.345, 0.042, 7, 16, Math.PI * 0.82), paintMat, 0, 0.3, 0.66); fR.rotation.y = Math.PI / 2;
  // handlebars, headlamp, tail lamp
  strut(body, [-0.36, 1.13, -0.42], [0.36, 1.13, -0.42], 0.03, chrome, 8);
  for (const s of [-1, 1]) { const grip = add(body, new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), trim, s * 0.3, 1.13, -0.42); grip.rotation.z = Math.PI / 2; strut(body, [s * 0.25, 1.13, -0.42], [s * 0.3, 1.32, -0.38], 0.012, trim, 5); add(body, new THREE.CircleGeometry(0.05, 12), chrome, s * 0.31, 1.34, -0.38).rotation.y = s * 0.4; }
  add(body, rbox(0.3, 0.2, 0.16, 0.06), paintMat, 0, 0.98, -0.58, -0.1);
  const hl = add(body, new THREE.CylinderGeometry(0.115, 0.1, 0.14, 20), chrome, 0, 0.98, -0.67, Math.PI / 2); add(body, new THREE.CircleGeometry(0.095, 20), headMat, 0, 0.98, -0.743, 0, Math.PI).castShadow = false;
  add(body, rbox(0.16, 0.075, 0.07, 0.03), brakeMat, 0, 0.82, 0.95, 0, 0, 0);
  add(body, rbox(0.19, 0.045, 0.05, 0.02), amberMat, 0, 0.74, 0.905);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('LEB-7070'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.28, 0.075), plateMat, 0, 0.66, 0.97).castShadow = false; plateMat.side = THREE.DoubleSide;
  for (const s of [-1, 1]) add(body, rbox(0.035, 0.1, 0.04, 0.015), amberMat, s * 0.17, 0.86, -0.5);
  // rider (hidden until ridden by NPC / optionally player)
  const rider = new THREE.Group(); body.add(rider); rider.visible = false;
  const shirt = std(opts.riderShirt || '#33495c', 0.85), skin = shared.skin, helmet = paint(opts.riderHelmet || '#1f2226', { metalness: 0.4, roughness: 0.3 });
  const torso = add(rider, rbox(0.38, 0.52, 0.24, 0.11), shirt, 0, 1.27, 0.14, 0.22); add(rider, new THREE.SphereGeometry(0.13, 18, 14), skin, 0, 1.62, 0.02); const hel = ell(rider, 0.155, 0.15, 0.165, helmet, 0, 1.66, 0.015, 20); add(rider, rbox(0.22, 0.07, 0.06, 0.03), shared.glass, 0, 1.66, -0.115, -0.1);
  for (const s of [-1, 1]) {
    strut(rider, [s * 0.2, 1.44, 0.08], [s * 0.31, 1.19, -0.12], 0.06, shirt, 8); strut(rider, [s * 0.31, 1.19, -0.12], [s * 0.3, 1.13, -0.42], 0.045, skin, 8);
    strut(rider, [s * 0.14, 0.97, 0.18], [s * 0.22, 0.72, -0.18], 0.075, std('#242a33', 0.86), 8); strut(rider, [s * 0.22, 0.72, -0.18], [s * 0.2, 0.39, 0.02], 0.06, std('#242a33', 0.86), 8); add(rider, rbox(0.11, 0.1, 0.24, 0.04), trim, s * 0.2, 0.34, -0.02);
  }
  return { group, body, wheels: [{ pivot: wf.pivot, spin: wf.spin, front: true, radius: 0.3, side: 0 }, { pivot: wr.pivot, spin: wr.spin, front: false, radius: 0.3, side: 0 }], spinWheels: [wf.spin, wr.spin], steerWheels: [wf.pivot], headMat, brakeMat, amberMat, rotors: [], props: [], rider, seat: new THREE.Vector3(0, 1.0, 0.2), driverWindowSide: 0, dims: { length: 2.05, width: 0.78, height: 1.32, wheelbase: 1.34 }, exit: { left: -0.85, right: 0.85, back: 1.4 }, kind: 'bike', materials: { paintMat }, lights: { head: [[0, 0.98, -0.82]], brake: [[0, 0.82, 1.02]] } };
}

/* ============================================================ Daewoo Express Coach */
export function buildBus(color = '#e8e9e6', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.3, roughness: 0.34 }); const teal = paint('#0e6c5c', { metalness: 0.35, roughness: 0.36 }); const blue = std('#194d9b', 0.4, 0.4); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.1); const brakeMat = emissive('#6d0a0a', '#ff160e', 1.0); const amberMat = shared.amber;
  addBlob(group, 3.1, 11.2);
  const L = 10.2, W = 2.48, top = 3.18;
  // main shell
  const shell = [
    { z: -5.1, w: 1.05, b: 0.55, t: 2.9, p: 0.35 }, { z: -4.98, w: 1.22, b: 0.44, t: 3.05, p: 0.3 }, { z: -4.55, w: 1.24, b: 0.4, t: 3.12, p: 0.28 },
    { z: -2.0, w: 1.25, b: 0.38, t: 3.16, p: 0.26 }, { z: 1.5, w: 1.25, b: 0.38, t: 3.17, p: 0.26 }, { z: 4.4, w: 1.25, b: 0.4, t: 3.14, p: 0.28 }, { z: 4.95, w: 1.22, b: 0.46, t: 3.06, p: 0.3 }, { z: 5.1, w: 1.05, b: 0.56, t: 2.9, p: 0.36 },
  ];
  add(body, loftAlongZ(shell, 26), paintMat);
  // roof AC pods + hatches
  for (const z of [-2.8, 1.0]) { add(body, rbox(1.85, 0.28, 2.3, 0.12), std('#d6d8d5', 0.45, 0.3), 0, top + 0.13, z); add(body, rbox(1.45, 0.06, 1.9, 0.03), std('#7e8588', 0.5, 0.4), 0, top + 0.3, z); }
  // rear engine grille
  for (let i = 0; i < 6; i++) add(body, rbox(1.75, 0.045, 0.05, 0.015), trim, 0, 0.85 + i * 0.11, 5.115);
  add(body, rbox(1.92, 0.42, 0.12, 0.05), trim, 0, 0.62, 5.07);
  // side stripes + skirts
  for (const s of [-1, 1]) {
    add(body, rbox(0.03, 0.5, 9.55, 0.02), teal, s * 1.247, 1.0, 0.0);
    add(body, rbox(0.034, 0.12, 9.55, 0.015), blue, s * 1.25, 1.32, 0.0);
    add(body, rbox(0.032, 0.2, 9.6, 0.02), std('#5f666b', 0.6, 0.4), s * 1.24, 0.5, 0.0);
    // window band: individual tinted windows with frames
    for (let k = 0; k < 8; k++) {
      const z = -3.95 + k * 1.09;
      add(body, rbox(0.035, 0.88, 0.94, 0.035), trim, s * 1.258, 2.28, z);
      add(body, rbox(0.03, 0.78, 0.84, 0.03), shared.glass, s * 1.27, 2.28, z);
    }
    // door on left side near front (Pakistan drives left; passenger door on kerb side = left when facing forward => +x? facing -Z left is -X. Put at s=-1)
    // mirrors on arms
    strut(body, [s * 1.2, 2.75, -4.72], [s * 1.52, 2.62, -5.1], 0.03, trim, 7); strut(body, [s * 1.5, 2.32, -5.1], [s * 1.5, 2.94, -5.1], 0.035, trim, 7);
    add(body, rbox(0.13, 0.42, 0.24, 0.05), trim, s * 1.52, 2.62, -5.1);
    // wheel wells + arches
    for (const z of [-3.25, 2.45, 3.62]) {
      const well = add(body, new THREE.CircleGeometry(0.62, 26), shared.wheelWell, s * 1.251, 0.52, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false;
      const lip = add(body, new THREE.TorusGeometry(0.63, 0.05, 8, 20, Math.PI), trim, s * 1.262, 0.52, z); lip.rotation.y = s * Math.PI / 2;
    }
    // headlights cluster
    add(body, rbox(0.42, 0.2, 0.09, 0.06), shared.glass, s * 0.82, 0.82, -5.06, 0, s * -0.1); add(body, rbox(0.33, 0.13, 0.075, 0.04), headMat, s * 0.82, 0.82, -5.085, 0, s * -0.1);
    add(body, rbox(0.12, 0.1, 0.07, 0.03), amberMat, s * 1.01, 0.82, -4.98, 0, s * -0.2);
    add(body, rbox(0.26, 0.45, 0.08, 0.04), brakeMat, s * 0.93, 1.18, 5.08); add(body, rbox(0.16, 0.14, 0.075, 0.03), amberMat, s * 0.93, 0.82, 5.08);
    // small marker lights along skirt
    for (let k = 0; k < 5; k++) add(body, rbox(0.03, 0.055, 0.14, 0.02), amberMat, s * 1.263, 1.16, -3.8 + k * 1.9).castShadow = false;
  }
  // front windshield + destination board + wipers
  add(body, rbox(2.14, 1.04, 0.06, 0.06), trim, 0, 2.2, -5.08, 0.04); add(body, rbox(2.02, 0.92, 0.04, 0.05), shared.glass, 0, 2.2, -5.112, 0.04);
  const destMat = new THREE.MeshStandardMaterial({ map: lightboxTexture('DAEWOO EXPRESS', { sub: 'LAHORE — ISLAMABAD — KARACHI' }), emissive: '#ffd98a', emissiveMap: lightboxTexture('DAEWOO EXPRESS', { sub: 'LAHORE — ISLAMABAD — KARACHI' }), emissiveIntensity: 0.85, roughness: 0.4 });
  add(body, new THREE.PlaneGeometry(1.72, 0.31), destMat, 0, 2.93, -5.13, 0, Math.PI).castShadow = false;
  strut(body, [-0.55, 1.83, -5.16], [-0.18, 2.2, -5.19], 0.018, trim, 6); strut(body, [0.1, 1.83, -5.16], [0.44, 2.2, -5.19], 0.018, trim, 6);
  // front lower panel: grille + bumper
  add(body, rbox(2.2, 0.34, 0.2, 0.1), paintMat, 0, 0.62, -5.0); add(body, rbox(1.2, 0.2, 0.06, 0.04), trim, 0, 0.65, -5.105); for (let i = 0; i < 3; i++) add(body, rbox(1.1, 0.032, 0.07, 0.01), chrome, 0, 0.585 + i * 0.065, -5.113);
  add(body, rbox(2.3, 0.2, 0.14, 0.07), trim, 0, 0.38, -5.02); add(body, rbox(1.55, 0.1, 0.05, 0.03), std('#62696e', 0.5, 0.5), 0, 0.38, -5.1);
  // rear bumper + ladder + lights frames
  add(body, rbox(2.3, 0.22, 0.14, 0.07), trim, 0, 0.42, 5.06);
  for (const s of [-1, 1]) strut(body, [s * 0.5, 2.9, 5.15], [s * 0.5, 1.5, 5.15], 0.024, chrome, 6); for (let i = 0; i < 4; i++) strut(body, [-0.5, 1.6 + i * 0.38, 5.15], [0.5, 1.6 + i * 0.38, 5.15], 0.02, chrome, 6);
  // plates + branding
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('LEB-001'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.5, 0.13), plateMat, 0, 0.66, -5.155).rotation.y = Math.PI; add(body, new THREE.PlaneGeometry(0.5, 0.13), plateMat, 0, 0.86, 5.13).castShadow = false;
  const signMat = new THREE.MeshStandardMaterial({ map: signTexture('DAEWOO EXPRESS', { bg: '#0e6c5c', fg: '#ffffff', accent: '#f0c14d', border: false }), roughness: 0.5 });
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(2.5, 0.4), signMat, s * 1.266, 1.66, -1.1, 0, s * Math.PI / 2); p.castShadow = false; }
  // wheels (6)
  const wheels = [], spinWheels = [], steerWheels = [];
  const wo = { r: 0.52, w: 0.32, rim: '#c4c7ca', spokes: 6, detail, caliper: null, truck: true };
  for (const wd of [{ x: -1.03, z: -3.25, f: true }, { x: 1.03, z: -3.25, f: true }, { x: -1.03, z: 2.45, f: false }, { x: 1.03, z: 2.45, f: false }, { x: -1.03, z: 3.62, f: false }, { x: 1.03, z: 3.62, f: false }]) {
    const w = makeWheel(wo); w.pivot.position.set(wd.x, 0.52, wd.z); group.add(w.pivot); wheels.push({ pivot: w.pivot, spin: w.spin, front: wd.f, radius: 0.52, side: Math.sign(wd.x) }); spinWheels.push(w.spin); if (wd.f) steerWheels.push(w.pivot);
  }
  return { group, body, wheels, spinWheels, steerWheels, headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(-0.55, 1.65, -4.2), driverWindowSide: -1, dims: { length: 10.25, width: 2.52, height: 3.45, wheelbase: 6.2 }, exit: { left: -1.9, right: 1.9, back: 5.9 }, kind: 'bus', materials: { paintMat }, lights: { head: [[-0.82, 0.82, -5.2], [0.82, 0.82, -5.2]], brake: [[-0.93, 1.18, 5.2], [0.93, 1.18, 5.2]] } };
}

/* ============================================================ Pakistani Jingle Truck */
export function buildTruck(color = '#1f6f5c', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body); const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.48, roughness: 0.36 }); const yellow = paint('#e2ad2f', { metalness: 0.45, roughness: 0.36 }); const redPaint = paint('#a5231f', { metalness: 0.45, roughness: 0.36 }); const trim = shared.black; const chrome = shared.chrome;
  const headMat = emissive('#fff8e6', '#ffeec2', 2.1); const brakeMat = emissive('#6d0a0a', '#ff160e', 1.0); const amberMat = shared.amber;
  addBlob(group, 2.95, 8.8);
  // chassis rails + tanks
  for (const s of [-1, 1]) add(body, rbox(0.14, 0.22, 7.3, 0.04), trim, s * 0.48, 0.82, 0.15);
  add(body, new THREE.CylinderGeometry(0.26, 0.26, 1.2, 16), chrome, 0.72, 0.72, -0.7, 0, 0, Math.PI / 2);
  add(body, rbox(0.5, 0.42, 0.65, 0.08), std('#2c3033', 0.5, 0.6), 0.7, 0.78, 0.55);
  // ---- cab (front)
  const cab = [{ z: -3.65, w: 0.92, b: 0.95, t: 2.6, p: 0.46 }, { z: -3.52, w: 1.1, b: 0.84, t: 2.86, p: 0.4 }, { z: -3.1, w: 1.13, b: 0.82, t: 2.92, p: 0.38 }, { z: -2.2, w: 1.13, b: 0.82, t: 2.9, p: 0.38 }, { z: -1.8, w: 1.1, b: 0.84, t: 2.84, p: 0.4 }, { z: -1.7, w: 0.98, b: 0.88, t: 2.68, p: 0.45 }];
  add(body, loftAlongZ(cab, 24), paintMat);
  // cab roof crown + decorations
  add(body, rbox(1.95, 0.16, 0.3, 0.06), yellow, 0, 2.96, -3.38);
  add(body, rbox(2.05, 0.1, 0.1, 0.045), redPaint, 0, 3.08, -3.38);
  for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) { const spike = add(body, new THREE.ConeGeometry(0.085, 0.3, 8), yellow, x, 3.26, -3.38); spike.castShadow = true; add(body, new THREE.SphereGeometry(0.055, 10, 8), redPaint, x, 3.43, -3.38); }
  for (const s of [-1, 1]) { add(body, new THREE.ConeGeometry(0.1, 0.42, 8), redPaint, s * 1.0, 3.14, -3.42); const flag = add(body, new THREE.PlaneGeometry(0.34, 0.2), std(s < 0 ? '#1f7a4d' : '#d6a12c', 0.8), s * 1.0 + s * 0.2, 3.58, -3.42, 0, 0, s * 0.1); flag.castShadow = false; }
  // windshield + side windows
  add(body, rbox(1.9, 0.7, 0.06, 0.05), trim, 0, 2.15, -3.64, 0.03); add(body, rbox(1.78, 0.6, 0.04, 0.04), shared.glass, 0, 2.15, -3.675, 0.03);
  for (const s of [-1, 1]) {
    add(body, rbox(0.035, 0.58, 0.82, 0.04), trim, s * 1.132, 2.18, -2.95); add(body, rbox(0.03, 0.5, 0.72, 0.035), shared.glass, s * 1.145, 2.18, -2.95);
    strut(body, [s * 1.02, 2.1, -3.55], [s * 1.35, 2.2, -3.78], 0.026, trim, 7); add(body, rbox(0.11, 0.34, 0.2, 0.04), yellow, s * 1.36, 2.28, -3.79);
    // vertical exhaust stack behind cab
    const stack = add(body, new THREE.CylinderGeometry(0.055, 0.055, 2.1, 12), chrome, s * 1.14, 2.15, -1.78); stack.castShadow = true;
    // front wheel wells
    const well = add(body, new THREE.CircleGeometry(0.62, 26), shared.wheelWell, s * 1.13, 0.54, -2.72); well.rotation.y = s * Math.PI / 2; well.castShadow = false;
    const lip = add(body, new THREE.TorusGeometry(0.63, 0.055, 8, 20, Math.PI), redPaint, s * 1.14, 0.54, -2.72); lip.rotation.y = s * Math.PI / 2;
    // headlights + bumper
    add(body, rbox(0.34, 0.2, 0.09, 0.05), chrome, s * 0.76, 1.22, -3.57); add(body, new THREE.CircleGeometry(0.135, 18), headMat, s * 0.76, 1.22, -3.62, 0, Math.PI).castShadow = false;
    add(body, rbox(0.13, 0.11, 0.07, 0.03), amberMat, s * 0.76, 0.99, -3.6);
  }
  // front grille & bumper (ornate)
  add(body, rbox(1.25, 0.42, 0.1, 0.06), trim, 0, 1.24, -3.6); for (let i = 0; i < 4; i++) add(body, rbox(1.15, 0.045, 0.11, 0.015), chrome, 0, 1.08 + i * 0.095, -3.615);
  add(body, rbox(2.28, 0.34, 0.24, 0.07), yellow, 0, 0.72, -3.56); add(body, rbox(2.3, 0.13, 0.16, 0.05), redPaint, 0, 0.58, -3.58);
  for (const s of [-1, 1]) { add(body, new THREE.ConeGeometry(0.06, 0.22, 8), chrome, s * 1.0, 0.6, -3.66, Math.PI / 2); }
  // bumper tassels / chains
  for (let k = 0; k < 9; k++) { const x = -0.9 + k * 0.225; add(body, new THREE.SphereGeometry(0.045, 8, 6), ['#e53935', '#fdd835', '#2fa36b', '#1e88e5'][k % 4], x, 0.43 - (k % 3) * 0.04, -3.68).castShadow = false; }
  // ---- cargo bed with painted panels
  add(body, rbox(2.3, 0.18, 5.1, 0.05), std('#4a3a2c', 0.8), 0, 1.02, 0.94);
  add(body, rbox(1.95, 0.95, 4.45, 0.1), std('#7b6f5e', 0.85), 0, 1.6, 0.95); // painted panels
  // side art panels (both sides)
  const artTex = billboardTexture(['Jingle Truck', ' Pakistan Zindabad'], { style: 'truck' });
  const artMat = new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.48, metalness: 0.2 });
  for (const s of [-1, 1]) {
    add(body, rbox(0.12, 1.55, 4.62, 0.03), redPaint, s * 1.12, 1.83, 0.95);
    const panel = add(body, new THREE.PlaneGeometry(4.45, 1.42), artMat, s * 1.185, 1.83, 0.95, 0, s * Math.PI / 2); panel.castShadow = false;
    // ornate top rail with arches/mini domes
    add(body, rbox(0.16, 0.11, 4.7, 0.04), yellow, s * 1.13, 2.66, 0.95);
    for (let k = 0; k < 9; k++) { const z = -1.2 + k * 0.54; add(body, new THREE.SphereGeometry(0.11, 12, 8), [yellow, redPaint, paintMat, chrome][k % 4], s * 1.13, 2.78, z); add(body, new THREE.ConeGeometry(0.055, 0.16, 6), chrome, s * 1.13, 2.93, z); }
    // hanging chains with bells along side
    for (let c = 0; c < 3; c++) {
      const z = -0.4 + c * 1.35;
      for (let k = 0; k < 7; k++) { const col = ['#fdd835', '#e53935', '#43a047', '#1e88e5', '#ffb300', '#ffffff'][(k + c) % 6]; add(body, new THREE.SphereGeometry(0.055 - k * 0.004, 8, 6), emissive(col, col, 0.22), s * (1.24 + Math.sin(k * 0.9) * 0.025), 2.55 - k * 0.115, z + Math.sin(k * 0.8) * 0.05).castShadow = false; }
    }
    // rear mudguards + side underlights
    for (let k = 0; k < 3; k++) add(body, rbox(0.06, 0.06, 0.22, 0.025), amberMat, s * 1.2, 1.12, -0.3 + k * 1.3).castShadow = false;
  }
  // rear gate art + tail lights + bumper
  add(body, rbox(2.36, 1.55, 0.12, 0.04), redPaint, 0, 1.83, 3.28);
  const rearArt = add(body, new THREE.PlaneGeometry(2.2, 1.4), artMat, 0, 1.83, 3.348); rearArt.castShadow = false;
  add(body, rbox(2.4, 0.12, 0.16, 0.04), yellow, 0, 2.66, 3.28);
  for (let k = 0; k < 5; k++) { add(body, new THREE.SphereGeometry(0.11, 12, 8), [yellow, redPaint, paintMat][k % 3], -0.92 + k * 0.46, 2.79, 3.28); add(body, new THREE.ConeGeometry(0.055, 0.16, 6), chrome, -0.92 + k * 0.46, 2.94, 3.28); }
  add(body, rbox(2.3, 0.16, 0.15, 0.05), trim, 0, 0.72, 3.36); for (const s of [-1, 1]) { add(body, rbox(0.3, 0.24, 0.09, 0.04), brakeMat, s * 0.85, 1.08, 3.37); add(body, rbox(0.18, 0.12, 0.085, 0.03), amberMat, s * 0.85, 0.9, 3.37); }
  // cargo: sacks / crates peeking above panels
  add(body, rbox(1.9, 0.7, 2.4, 0.22), std('#b59b70', 0.9), 0, 2.8, 0.9); add(body, rbox(1.6, 0.45, 1.4, 0.18), std('#8b775d', 0.9), 0.1, 3.2, 1.15, 0.04); add(body, rbox(0.8, 0.5, 0.9, 0.08), std('#6d5a3f', 0.85), -0.5, 2.9, -0.4); add(body, rbox(0.72, 0.42, 0.8, 0.08), std('#7f6c4f', 0.85), 0.45, 2.86, -0.6);
  // ropes + rear decoration
  for (const z of [-0.9, 0.1, 1.1, 2.1]) { tube(body, [[-1.0, 2.6, z], [0, 3.12, z + 0.1], [1.0, 2.6, z]], 0.022, std('#c9b27a', 0.9), 12, 5); }
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('LEB-111'), roughness: 0.5 }); add(body, new THREE.PlaneGeometry(0.5, 0.13), plateMat, 0, 0.72, 3.45).castShadow = false;
  // wheels
  const wheels = [], spinWheels = [], steerWheels = [];
  const wo = { r: 0.53, w: 0.34, rim: '#c25a22', spokes: 6, detail, truck: true, rimStyle: 'split' };
  for (const wd of [{ x: -0.99, z: -2.72, f: true }, { x: 0.99, z: -2.72, f: true }, { x: -0.99, z: 1.78, f: false }, { x: 0.99, z: 1.78, f: false }, { x: -0.99, z: 2.95, f: false }, { x: 0.99, z: 2.95, f: false }]) {
    const w = makeWheel(wo); w.pivot.position.set(wd.x, 0.53, wd.z); group.add(w.pivot); wheels.push({ pivot: w.pivot, spin: w.spin, front: wd.f, radius: 0.53, side: Math.sign(wd.x) }); spinWheels.push(w.spin); if (wd.f) steerWheels.push(w.pivot);
  }
  // extra rear arches on bed
  for (const s of [-1, 1]) for (const z of [1.78, 2.95]) { const lip = add(body, new THREE.TorusGeometry(0.64, 0.055, 8, 20, Math.PI), yellow, s * 1.12, 0.53, z); lip.rotation.y = s * Math.PI / 2; }
  return { group, body, wheels, spinWheels, steerWheels, headMat, brakeMat, amberMat, rotors: [], props: [], seat: new THREE.Vector3(-0.52, 1.5, -2.72), driverWindowSide: -1, dims: { length: 7.35, width: 2.55, height: 3.5, wheelbase: 4.5 }, exit: { left: -1.9, right: 1.9, back: 4.4 }, kind: 'truck', materials: { paintMat }, lights: { head: [[-0.76, 1.22, -3.75], [0.76, 1.22, -3.75]], brake: [[-0.85, 1.08, 3.48], [0.85, 1.08, 3.48]] } };
}
