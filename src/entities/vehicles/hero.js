import * as THREE from 'three';
import { loftAlongZ } from '../../world/geometry.js';
import { plateTexture } from '../../world/textures.js';
import { shared, paint, std, emissive, rbox, add, ell, strut, box, makeWheel, addBlob } from './common.js';

// Shaheen GT-R — hand-sculpted hero supercar. Front is -Z.
export function buildShaheenGT(color = '#0d4b38', opts = {}) {
  const group = new THREE.Group(); const body = new THREE.Group(); group.add(body);
  const detail = opts.detail !== 'low';
  const paintMat = paint(color, { metalness: 0.78, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.045 });
  const goldTrim = shared.gold; const carbon = shared.carbon; const glass = shared.glass;
  const headMat = emissive('#fff8e8', '#fff0cf', 2.2);
  const brakeMat = emissive('#5c0b0a', '#ff1810', 1.1);
  const reverseMat = emissive('#d9d9d9', '#ffffff', 0.6);
  const amberMat = emissive('#ff9a2a', '#ff7a00', 0.9);
  addBlob(group, 3.1, 5.9);

  // ---- main body shell
  const sections = [
    { z: -2.32, w: 0.56, b: 0.35, t: 0.49, p: 0.72 }, { z: -2.24, w: 0.80, b: 0.29, t: 0.57, p: 0.68 }, { z: -2.02, w: 0.92, b: 0.23, t: 0.65, p: 0.66 },
    { z: -1.62, w: 0.985, b: 0.205, t: 0.735, p: 0.64 }, { z: -1.2, w: 0.975, b: 0.2, t: 0.78, p: 0.66 }, { z: -0.72, w: 0.945, b: 0.2, t: 0.805, p: 0.68 },
    { z: -0.15, w: 0.925, b: 0.2, t: 0.815, p: 0.68 }, { z: 0.45, w: 0.955, b: 0.205, t: 0.83, p: 0.66 }, { z: 1.05, w: 1.005, b: 0.22, t: 0.855, p: 0.64 },
    { z: 1.66, w: 0.995, b: 0.25, t: 0.84, p: 0.64 }, { z: 2.08, w: 0.955, b: 0.29, t: 0.795, p: 0.66 }, { z: 2.28, w: 0.82, b: 0.34, t: 0.70, p: 0.72 }, { z: 2.36, w: 0.66, b: 0.385, t: 0.625, p: 0.76 },
  ];
  add(body, loftAlongZ(sections, 26), paintMat, 0, 0, 0);
  // subtle rear ducktail lip
  add(body, rbox(1.42, 0.055, 0.26, 0.025), paintMat, 0, 0.805, 2.18, -0.14);
  // underbody + side skirts + front splitter + rear diffuser
  add(body, rbox(1.62, 0.17, 4.1, 0.06), shared.carbon, 0, 0.24, 0.02);
  for (const s of [-1, 1]) {
    add(body, rbox(0.075, 0.075, 2.15, 0.03), carbon, s * 0.945, 0.195, 0.02);
    add(body, rbox(0.06, 0.17, 0.46, 0.025), carbon, s * 0.975, 0.2, -1.02); // front canard
    // wheel arch dark wells + painted lips
    for (const z of [-1.42, 1.38]) {
      const well = add(body, new THREE.CircleGeometry(0.445, 30), shared.wheelWell, s * 0.988, 0.365, z); well.rotation.y = s * Math.PI / 2; well.castShadow = false;
      const lip = add(body, new THREE.TorusGeometry(0.452, 0.032, 8, 22, Math.PI), paintMat, s * 0.995, 0.365, z); lip.rotation.y = s * Math.PI / 2;
    }
  }
  add(body, rbox(1.78, 0.035, 0.4, 0.018), carbon, 0, 0.165, -2.2);
  for (const s of [-1, 0, 1]) add(body, rbox(0.028, 0.12, 0.36, 0.012), carbon, s * 0.42, 0.2, 2.2, 0.16);
  add(body, rbox(1.45, 0.035, 0.34, 0.02), carbon, 0, 0.19, 2.2);

  // ---- greenhouse (glass canopy) + roof + pillars
  const canopy = [
    { z: -0.88, w: 0.70, b: 0.775, t: 0.845, p: 0.8 }, { z: -0.5, w: 0.69, b: 0.78, t: 1.03, p: 0.78 }, { z: -0.1, w: 0.665, b: 0.78, t: 1.19, p: 0.76 },
    { z: 0.38, w: 0.65, b: 0.78, t: 1.225, p: 0.75 }, { z: 0.86, w: 0.665, b: 0.78, t: 1.19, p: 0.76 }, { z: 1.32, w: 0.71, b: 0.79, t: 1.04, p: 0.78 }, { z: 1.62, w: 0.71, b: 0.80, t: 0.855, p: 0.82 },
  ];
  add(body, loftAlongZ(canopy, 24), glass);
  // roof skin
  const roof = [{ z: -0.13, w: 0.585, b: 1.198, t: 1.232, p: 0.6 }, { z: 0.2, w: 0.61, b: 1.21, t: 1.253, p: 0.58 }, { z: 0.68, w: 0.60, b: 1.20, t: 1.24, p: 0.58 }, { z: 0.9, w: 0.57, b: 1.17, t: 1.215, p: 0.6 }];
  add(body, loftAlongZ(roof, 22), paintMat);
  // pillars
  for (const s of [-1, 1]) {
    strut(body, [s * 0.68, 0.845, -0.86], [s * 0.565, 1.21, -0.13], 0.032, paintMat, 8);
    strut(body, [s * 0.62, 1.225, 0.86], [s * 0.70, 0.865, 1.58], 0.04, paintMat, 8);
    strut(body, [s * 0.66, 0.8, 0.36], [s * 0.615, 1.225, 0.36], 0.026, carbon, 6);
    strut(body, [s * 0.60, 1.235, 0.28], [s * 0.60, 1.235, 0.44], 0.045, carbon, 6);
  }
  // windscreen wiper
  strut(body, [-0.34, 0.86, -0.79], [0.1, 1.03, -0.55], 0.008, shared.black, 5);
  // aerodynamic side mirrors
  for (const s of [-1, 1]) {
    strut(body, [s * 0.79, 0.86, -0.55], [s * 1.0, 0.955, -0.56], 0.018, carbon, 6);
    add(body, rbox(0.22, 0.085, 0.115, 0.04), paintMat, s * 1.045, 0.972, -0.58, 0, s * 0.12);
    add(body, rbox(0.16, 0.052, 0.02, 0.02), shared.glass, s * 1.075, 0.972, -0.532, 0, s * 0.12 + s * Math.PI / 2 * 0.0);
    add(body, rbox(0.05, 0.022, 0.1, 0.01), carbon, s * 0.99, 0.93, -0.55);
  }
  // side intakes + handles
  for (const s of [-1, 1]) {
    add(body, rbox(0.035, 0.22, 0.44, 0.02), carbon, s * 0.962, 0.56, 0.66, 0, 0, 0);
    add(body, rbox(0.02, 0.09, 0.065, 0.008), shared.darkChrome, s * 0.948, 0.69, 0.15);
    // shoulder highlight crease
    add(body, rbox(0.012, 0.012, 2.7, 0.005), new THREE.MeshStandardMaterial({ color: '#d7b56d', metalness: 0.9, roughness: 0.25 }), s * 0.95, 0.79, -0.05, 0, 0, 0).visible = false;
    // gold beltline accent
    const bl = add(body, new THREE.BoxGeometry(0.012, 0.014, 1.36), goldTrim, s * 0.928, 0.805, 0.15, 0, s * 0.035, 0); bl.castShadow = false;
  }
  // hood vents + crease lines
  for (const s of [-1, 1]) {
    add(body, rbox(0.34, 0.022, 0.42, 0.012), carbon, s * 0.34, 0.772, -1.16, -0.085);
    for (let i = 0; i < 4; i++) add(body, rbox(0.27, 0.012, 0.03, 0.005), shared.darkChrome, s * 0.34, 0.786, -1.31 + i * 0.09, -0.085);
  }
  // front fascia: grille, intakes, splitter details, badge
  add(body, rbox(0.86, 0.17, 0.06, 0.035), shared.black, 0, 0.37, -2.325);
  for (let i = 0; i < 3; i++) add(body, rbox(0.78, 0.016, 0.075, 0.006), shared.darkChrome, 0, 0.325 + i * 0.045, -2.345);
  for (const s of [-1, 1]) {
    add(body, rbox(0.36, 0.155, 0.07, 0.03), shared.black, s * 0.64, 0.345, -2.285, 0, s * -0.22);
    add(body, rbox(0.05, 0.1, 0.06, 0.02), carbon, s * 0.83, 0.33, -2.23, 0, s * -0.35);
    // headlights
    add(body, rbox(0.47, 0.105, 0.09, 0.04), shared.black, s * 0.60, 0.555, -2.23, 0, s * -0.2, s * 0.08);
    const hl = add(body, rbox(0.39, 0.058, 0.06, 0.026), headMat, s * 0.60, 0.565, -2.262, 0, s * -0.2, s * 0.08);
    add(body, rbox(0.25, 0.018, 0.055, 0.008), headMat, s * 0.64, 0.5, -2.275, 0, s * -0.2, s * 0.2);
    add(body, rbox(0.085, 0.038, 0.07, 0.014), amberMat, s * 0.845, 0.5, -2.16, 0, s * -0.35);
  }
  // gold badge
  const badge = add(body, new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20), goldTrim, 0, 0.545, -2.335); badge.rotation.x = Math.PI / 2; badge.scale.set(1, 1, 0.78);
  add(body, new THREE.CylinderGeometry(0.033, 0.033, 0.024, 16), shared.black, 0, 0.545, -2.342).rotation.x = Math.PI / 2;

  // rear fascia
  add(body, rbox(1.6, 0.25, 0.07, 0.035), shared.black, 0, 0.49, 2.325);
  for (let i = 0; i < 4; i++) add(body, rbox(1.5, 0.012, 0.075, 0.005), shared.darkChrome, 0, 0.405 + i * 0.052, 2.345);
  // tail light bar + outer clusters
  add(body, rbox(1.58, 0.06, 0.04, 0.02), brakeMat, 0, 0.73, 2.335);
  for (const s of [-1, 1]) {
    add(body, rbox(0.38, 0.105, 0.055, 0.028), brakeMat, s * 0.62, 0.72, 2.30, 0, s * 0.15);
    add(body, rbox(0.13, 0.04, 0.045, 0.014), reverseMat, s * 0.33, 0.72, 2.33);
    add(body, rbox(0.3, 0.07, 0.05, 0.02), shared.black, s * 0.62, 0.72, 2.29, 0, s * 0.15).position.z = 2.29;
    // exhaust tips
    for (const dx of [-0.11, 0.11]) {
      const ex = add(body, new THREE.CylinderGeometry(0.06, 0.06, 0.2, 16), shared.chrome, s * 0.42 + dx, 0.31, 2.38); ex.rotation.x = Math.PI / 2; ex.scale.set(1, 1, 0.78);
      const hole = add(body, new THREE.CylinderGeometry(0.042, 0.042, 0.205, 14), shared.black, s * 0.42 + dx, 0.31, 2.386); hole.rotation.x = Math.PI / 2;
    }
  }
  // number plates
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture('LEB-786'), roughness: 0.45, metalness: 0.1 });
  const plate = add(body, new THREE.PlaneGeometry(0.5, 0.125), plateMat, 0, 0.58, 2.372, -0.12); plate.castShadow = false;
  const plateF = add(body, new THREE.PlaneGeometry(0.46, 0.11), plateMat, 0, 0.31, -2.36, 0, Math.PI); plateF.castShadow = false;

  // big carbon rear wing
  add(body, rbox(1.64, 0.05, 0.34, 0.025), carbon, 0, 1.075, 2.02, -0.08);
  add(body, rbox(1.56, 0.018, 0.12, 0.01), paintMat, 0, 1.052, 2.19, 0.08);
  for (const s of [-1, 1]) {
    strut(body, [s * 0.52, 0.83, 2.08], [s * 0.56, 1.06, 2.04], 0.028, carbon, 8);
    add(body, rbox(0.04, 0.19, 0.37, 0.018), paintMat, s * 0.83, 1.06, 2.02, -0.08);
  }
  // interior hints behind glass (seats, wheel)
  add(body, rbox(0.32, 0.45, 0.14, 0.07), shared.seatTan, 0.33, 0.93, 0.22, 0.22);
  add(body, rbox(0.32, 0.45, 0.14, 0.07), shared.seatTan, -0.33, 0.93, 0.22, 0.22);
  add(body, new THREE.TorusGeometry(0.13, 0.022, 8, 20), shared.black, 0.33, 0.93, -0.28, -0.5);

  // ---- wheels
  const wheels = [], spinWheels = [], steerWheels = [];
  const wheelData = [
    { x: -0.925, z: -1.42, front: true }, { x: 0.925, z: -1.42, front: true },
    { x: -0.94, z: 1.38, front: false }, { x: 0.94, z: 1.38, front: false },
  ];
  for (const wd of wheelData) {
    const w = makeWheel({ r: 0.36, w: wd.front ? 0.27 : 0.3, rim: '#c9a259', spokes: 10, cap: '#111', rimStyle: 'split', detail });
    w.pivot.position.set(wd.x, 0.36, wd.z); if (!wd.front) w.pivot.rotation.y = 0;
    group.add(w.pivot);
    wheels.push({ pivot: w.pivot, spin: w.spin, front: wd.front, radius: 0.36, side: Math.sign(wd.x) });
    spinWheels.push(w.spin); if (wd.front) steerWheels.push(w.pivot);
  }

  // ---- accent lighting, driver position, metadata
  const driverSeat = new THREE.Vector3(-0.34, 0.86, 0.12);
  return {
    group, body, wheels, spinWheels, steerWheels, headMat, brakeMat, reverseMat, amberMat,
    rotors: [], props: [], driverSeat, driverWindowSide: -1,
    dims: { length: 4.72, width: 2.12, height: 1.26, wheelbase: 2.8 }, exit: { left: -1.35, right: 1.35, back: 3.0 },
    kind: 'car', name: 'Shaheen GT-R', materials: { paintMat },
    lights: { head: [[-1.7, 0.62, -2.6], [1.7, 0.62, -2.6]], brake: [[-0.62, 0.72, 2.45], [0.62, 0.72, 2.45]], indicator: [[-0.85, 0.5, -2.2], [0.85, 0.5, -2.2]] },
  };
}
