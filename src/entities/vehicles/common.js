import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const shared = {
  rubber: new THREE.MeshStandardMaterial({ color: '#0c0c0d', roughness: 0.9, metalness: 0.02 }),
  wheelWell: new THREE.MeshStandardMaterial({ color: '#050607', roughness: 0.95, metalness: 0 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#07141a', roughness: 0.045, metalness: 0.82, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }),
  glassBlue: new THREE.MeshPhysicalMaterial({ color: '#15364c', roughness: 0.06, metalness: 0.72, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d7dbde', roughness: 0.14, metalness: 1.0, envMapIntensity: 1.4 }),
  darkChrome: new THREE.MeshStandardMaterial({ color: '#2c2f33', roughness: 0.28, metalness: 0.9 }),
  carbon: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.36, metalness: 0.55 }),
  black: new THREE.MeshStandardMaterial({ color: '#0e0f11', roughness: 0.65, metalness: 0.2 }),
  interior: new THREE.MeshStandardMaterial({ color: '#1c1714', roughness: 0.8 }),
  seatTan: new THREE.MeshStandardMaterial({ color: '#8a5a35', roughness: 0.62 }),
  seatDark: new THREE.MeshStandardMaterial({ color: '#25211f', roughness: 0.7 }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a259', roughness: 0.2, metalness: 1.0, envMapIntensity: 1.4 }),
  warmLight: new THREE.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffe1a0', emissiveIntensity: 2.2, roughness: 0.3 }),
  amber: new THREE.MeshStandardMaterial({ color: '#ff9b2e', emissive: '#ff7a00', emissiveIntensity: 1.5, roughness: 0.3 }),
  skin: new THREE.MeshStandardMaterial({ color: '#9c6c4a', roughness: 0.65 }),
  white: new THREE.MeshStandardMaterial({ color: '#ecebe4', roughness: 0.5, metalness: 0.1 }),
};

export function paint(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color, metalness: opts.metalness ?? 0.82, roughness: opts.roughness ?? 0.24,
    clearcoat: opts.clearcoat ?? 1.0, clearcoatRoughness: opts.clearcoatRoughness ?? 0.06,
    envMapIntensity: opts.envMapIntensity ?? 1.25,
  });
}
export function std(color, rough = 0.6, metal = 0.1) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); }
export function emissive(color, ecolor, intensity = 2) { return new THREE.MeshStandardMaterial({ color, emissive: ecolor, emissiveIntensity: intensity, roughness: 0.3, metalness: 0.1 }); }

export function rbox(w, h, d, r = 0.04, seg = 3) {
  const rr = Math.min(r, Math.min(w, h, d) * 0.48);
  return new RoundedBoxGeometry(w, h, d, seg, rr);
}
export function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
export function ell(parent, rx, ry, rz, mat, x, y, z, seg = 20) {
  const m = add(parent, new THREE.SphereGeometry(1, seg, Math.max(8, Math.floor(seg * 0.7))), mat, x, y, z); m.scale.set(rx, ry, rz); return m;
}
export function strut(parent, a, b, r, mat, seg = 8) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b); const len = va.distanceTo(vb);
  const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat); m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); return m;
}
export function tube(parent, pts, r, mat, seg = 10, radial = 6) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const m = add(parent, new THREE.TubeGeometry(curve, seg, r, radial, false), mat); return m;
}
export function box(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) { return add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz); }

// Soft contact shadow blob under vehicles.
let blobTex = null;
export function getBlobTexture() {
  if (blobTex) return blobTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.6, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobTex = new THREE.CanvasTexture(c); return blobTex;
}
export function addBlob(parent, w, l) {
  const mat = new THREE.MeshBasicMaterial({ map: getBlobTexture(), transparent: true, depthWrite: false, opacity: 0.62, color: '#000000' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.renderOrder = 1; parent.add(m); return m;
}

// Wheel: pivot (steering) -> spin (rolling). Axle along X.
export function makeWheel({ r = 0.35, w = 0.26, rim = '#c9a259', spokes = 7, rimDark = '#1a1c1f', caliper = '#c22a24', detail = true, truck = false, rimStyle = 'multi' } = {}) {
  const pivot = new THREE.Group(); const spin = new THREE.Group(); pivot.add(spin);
  // tire: rounded torus + inner sidewall drum
  const tire = add(spin, new THREE.TorusGeometry(r - w * 0.26, w * 0.26, 10, 26), shared.rubber); tire.rotation.y = Math.PI / 2;
  const wall = add(spin, new THREE.CylinderGeometry(r - w * 0.16, r - w * 0.16, w * 0.76, 26), shared.rubber); wall.rotation.z = Math.PI / 2;
  const rimMat = new THREE.MeshStandardMaterial({ color: rim, metalness: 1.0, roughness: 0.22, envMapIntensity: 1.35 });
  const barrel = add(spin, new THREE.CylinderGeometry(r * 0.67, r * 0.67, w * 0.5, 24), shared.carbon); barrel.rotation.z = Math.PI / 2;
  // brake disc
  const disc = add(spin, new THREE.CylinderGeometry(r * 0.48, r * 0.48, w * 0.16, 24), shared.chrome, 0, 0, 0); disc.rotation.z = Math.PI / 2;
  // caliper (visible through spokes)
  if (caliper) { const calMat = new THREE.MeshStandardMaterial({ color: caliper, roughness: 0.35, metalness: 0.5 }); for (const sx of [-1, 1]) box(spin, w * 0.13, r * 0.3, r * 0.2, calMat, sx * w * 0.16, r * 0.36, 0); }
  for (const sx of [-1, 1]) {
    const x = sx * (w * 0.43);
    // outer lip
    const lip = add(spin, new THREE.TorusGeometry(r * 0.67, r * 0.055, 8, 26), rimMat, sx * w * 0.45, 0, 0); lip.rotation.y = Math.PI / 2;
    // hub
    const hub = add(spin, new THREE.CylinderGeometry(r * 0.19, r * 0.21, w * 0.09, 16), rimMat, sx * w * 0.5, 0, 0); hub.rotation.z = Math.PI / 2;
    const cap = add(spin, new THREE.CylinderGeometry(r * 0.09, r * 0.09, w * 0.11, 14), shared.carbon, sx * w * 0.52, 0, 0); cap.rotation.z = Math.PI / 2;
    const n = detail ? (truck ? Math.min(spokes, 6) : spokes) : Math.min(5, spokes);
    for (let k = 0; k < n; k++) {
      const ang = (k / n) * Math.PI * 2;
      // each spoke spans hub -> rim on this face
      const len = r * 0.56;
      const sp = add(spin, new THREE.BoxGeometry(w * 0.075, len, Math.max(0.032, r * 0.11)), rimMat, sx * w * 0.47, 0, 0);
      sp.rotation.x = ang; sp.translateY(r * 0.33);
      if (rimStyle === 'split') { const sp2 = add(spin, new THREE.BoxGeometry(w * 0.06, len, Math.max(0.024, r * 0.07)), rimMat, sx * w * 0.47, 0, 0); sp2.rotation.x = ang + 0.15; sp2.translateY(r * 0.33); }
    }
  }
  spin.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return { pivot, spin };
}
