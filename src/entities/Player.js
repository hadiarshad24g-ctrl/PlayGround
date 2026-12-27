import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { loftAlongY } from '../world/geometry.js';
import { clamp, damp, dampAngle, lerp, TAU, yawFromDir } from '../core/utils.js';

export const LOOK_OPTIONS = {
  skin: [
    { name: 'Wheat', color: '#a87550' }, { name: 'Honey', color: '#b9855e' }, { name: 'Sand', color: '#c4946d' }, { name: 'Olive', color: '#946241' },
  ],
  kurta: [
    { name: 'Pearl', color: '#e8dfcc' }, { name: 'Sand', color: '#cdb894' }, { name: 'Charcoal', color: '#3a3d42' }, { name: 'Indigo', color: '#293e5c' }, { name: 'Crimson', color: '#7e2a2a' }, { name: 'Sage', color: '#9aa98a' },
  ],
  waistcoat: [
    { name: 'Emerald', color: '#143d2e' }, { name: 'Midnight', color: '#141b28' }, { name: 'Charcoal', color: '#2c2b2a' }, { name: 'Rust', color: '#6f3a24' }, { name: 'Maroon', color: '#5a1e26' }, { name: 'None', color: null },
  ],
  trousers: [
    { name: 'Coal', color: '#232120' }, { name: 'Stone', color: '#9c9385' }, { name: 'Navy', color: '#1b2432' }, { name: 'Olive', color: '#4a4a34' }, { name: 'Ivory', color: '#d8d0be' },
  ],
  hair: ['Quiff', 'Crop', 'Side Part', 'Long'],
  beard: ['Full', 'Trimmed', 'Clean'],
  glasses: ['No Glasses', 'Aviators', 'Wayfarer'],
};
const DEFAULT_LOOK = { skin: 0, kurta: 0, waistcoat: 0, trousers: 0, hair: 0, beard: 0, glasses: 0 };

export class Player {
  constructor(scene, callbacks = {}) {
    this.scene = scene; this.callbacks = callbacks;
    this.pos = new THREE.Vector3(0, 0, 0); this.vel = new THREE.Vector3(); this.yaw = 0;
    this.radius = 0.36; this.height = 1.82;
    this.health = 100; this.armor = 35; this.maxHealth = 100;
    this.grounded = true; this.inWater = false; this.waterY = 0; this.swimming = false;
    this.phase = 0; this.moveBlend = 0; this.runBlend = 0; this.swimBlend = 0; this.time = 0;
    this.look = { ...DEFAULT_LOOK };
    this.stepDist = 0; this.footstepEvent = false; this.jumpCooldown = 0;
    this.model = this._buildModel();
    this.group = new THREE.Group(); this.group.add(this.model.root);
    scene.add(this.group);
    this.applyLook();
  }

  _buildModel() {
    const M = (color, rough = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const mats = {
      skin: M('#a87550', 0.56, 0.0), lip: M('#6e3f36', 0.55), eyeWhite: M('#e7dfd4', 0.32), iris: M('#2a180d', 0.25), pupil: M('#070605', 0.2),
      hair: M('#16110d', 0.72), kurta: M('#e8dfcc', 0.9), waist: M('#143d2e', 0.78), trouser: M('#232120', 0.92), shoe: M('#5a3a24', 0.42, 0.05),
      sole: M('#1d1815', 0.8), gold: M('#c79c4c', 0.28, 0.9), lens: new THREE.MeshPhysicalMaterial({ color: '#0b1518', roughness: 0.06, metalness: 0.75, clearcoat: 1, envMapIntensity: 1.4 }),
      frame: M('#0b0c0e', 0.35, 0.7),
    };
    this.mats = mats;
    const root = new THREE.Group();
    const bodyRoot = new THREE.Group(); root.add(bodyRoot);
    const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
    const ellipsoid = (rx, ry, rz, mat, x = 0, y = 0, z = 0, seg = 20) => { const m = mesh(new THREE.SphereGeometry(1, seg, Math.max(10, seg - 6)), mat, x, y, z); m.scale.set(rx, ry, rz); return m; };

    // ---------------- legs (shalwar)
    const legs = {};
    for (const side of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(side * 0.108, 0.94, 0); bodyRoot.add(hip);
      const thigh = mesh(loftAlongY([
        { y: 0.03, w: 0.096, d: 0.108, p: 0.9 }, { y: -0.12, w: 0.1, d: 0.112, p: 0.9 }, { y: -0.3, w: 0.091, d: 0.1, p: 0.9 }, { y: -0.47, w: 0.079, d: 0.086, p: 0.92 },
      ], 16), mats.trouser); hip.add(thigh);
      const knee = new THREE.Group(); knee.position.set(0, -0.47, 0); hip.add(knee);
      const shin = mesh(loftAlongY([
        { y: 0.02, w: 0.08, d: 0.087, p: 0.92 }, { y: -0.16, w: 0.085, d: 0.09, p: 0.92 }, { y: -0.32, w: 0.099, d: 0.103, p: 0.92 }, { y: -0.405, w: 0.074, d: 0.082, p: 0.95 }, { y: -0.435, w: 0.066, d: 0.074, p: 0.95 },
      ], 16), mats.trouser); knee.add(shin);
      // shoe: rounded upper + sole + toe cap
      const shoe = new THREE.Group(); shoe.position.set(0, -0.42, 0); knee.add(shoe);
      const upper = mesh(new RoundedBoxGeometry(0.108, 0.085, 0.275, 4, 0.04), mats.shoe, 0, -0.005, -0.062); shoe.add(upper);
      const toe = ellipsoid(0.054, 0.044, 0.07, mats.shoe, 0, -0.012, -0.178, 16); shoe.add(toe);
      const sole = mesh(new RoundedBoxGeometry(0.112, 0.026, 0.3, 3, 0.012), mats.sole, 0, -0.054, -0.065); shoe.add(sole);
      const heel = mesh(new RoundedBoxGeometry(0.1, 0.018, 0.07, 2, 0.01), mats.sole, 0, -0.07, 0.055); shoe.add(heel);
      // peshawari-style strap detail
      const strap = mesh(new RoundedBoxGeometry(0.114, 0.012, 0.07, 2, 0.006), mats.sole, 0, 0.036, -0.07); shoe.add(strap);
      legs[side < 0 ? 'L' : 'R'] = { hip, knee, shoe };
    }

    // ---------------- pelvis + torso
    const pelvis = ellipsoid(0.172, 0.115, 0.118, mats.trouser, 0, 0.985, 0, 22); bodyRoot.add(pelvis);
    const torsoPivot = new THREE.Group(); torsoPivot.position.set(0, 0.985, 0); bodyRoot.add(torsoPivot);
    // kurta lower flare (below waist)
    torsoPivot.add(mesh(loftAlongY([
      { y: -0.015, w: 0.172, d: 0.118, p: 0.9 }, { y: -0.08, w: 0.181, d: 0.124, p: 0.9 }, { y: -0.17, w: 0.184, d: 0.127, p: 0.92 }, { y: -0.18, w: 0.176, d: 0.12, p: 0.92 },
    ], 20), mats.kurta));
    const torsoGeo = loftAlongY([
      { y: -0.02, w: 0.169, d: 0.115, p: 0.86 }, { y: 0.08, w: 0.166, d: 0.113, p: 0.86 }, { y: 0.2, w: 0.182, d: 0.12, p: 0.86 }, { y: 0.34, w: 0.205, d: 0.13, p: 0.86 },
      { y: 0.45, w: 0.218, d: 0.123, p: 0.86 }, { y: 0.51, w: 0.188, d: 0.103, p: 0.86 }, { y: 0.55, w: 0.112, d: 0.082, p: 0.9 }, { y: 0.565, w: 0.07, d: 0.07, p: 1 },
    ], 24);
    torsoPivot.add(mesh(torsoGeo, mats.kurta));
    // waistcoat group
    const waistGroup = new THREE.Group(); torsoPivot.add(waistGroup);
    const vestGeo = loftAlongY([
      { y: 0.005, w: 0.174, d: 0.12, p: 0.86 }, { y: 0.075, w: 0.173, d: 0.12, p: 0.86 }, { y: 0.2, w: 0.19, d: 0.127, p: 0.86 }, { y: 0.34, w: 0.213, d: 0.137, p: 0.86 },
      { y: 0.445, w: 0.225, d: 0.13, p: 0.86 }, { y: 0.495, w: 0.202, d: 0.115, p: 0.86 }, { y: 0.512, w: 0.15, d: 0.094, p: 0.9 },
    ], 24);
    waistGroup.add(mesh(vestGeo, mats.waist));
    // V neck insert (cream)
    const vShape = new THREE.Shape(); vShape.moveTo(-0.072, 0.52); vShape.lineTo(0.072, 0.52); vShape.lineTo(0.03, 0.34); vShape.lineTo(0, 0.25); vShape.lineTo(-0.03, 0.34); vShape.closePath();
    const vGeo = new THREE.ShapeGeometry(vShape); const vMesh = mesh(vGeo, mats.kurta, 0, 0, -0.1335); vMesh.rotation.y = Math.PI; waistGroup.add(vMesh);
    const vEdgeL = mesh(new RoundedBoxGeometry(0.018, 0.25, 0.014, 2, 0.006), mats.kurta, -0.052, 0.4, -0.138); vEdgeL.rotation.z = -0.38; waistGroup.add(vEdgeL);
    const vEdgeR = mesh(new RoundedBoxGeometry(0.018, 0.25, 0.014, 2, 0.006), mats.kurta, 0.052, 0.4, -0.138); vEdgeR.rotation.z = 0.38; waistGroup.add(vEdgeR);
    for (let i = 0; i < 3; i++) waistGroup.add(mesh(new THREE.SphereGeometry(0.012, 12, 10), mats.gold, 0, 0.225 - i * 0.066, -0.132 - i * 0.001));
    // pocket watch chain
    const chainPts = [new THREE.Vector3(0.045, 0.2, -0.131), new THREE.Vector3(0.1, 0.165, -0.112), new THREE.Vector3(0.14, 0.17, -0.07)];
    const chain = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chainPts), 12, 0.0035, 6), mats.gold); waistGroup.add(chain);
    // mandarin collar
    const collar = mesh(new THREE.TorusGeometry(0.077, 0.016, 8, 24), mats.kurta, 0, 0.565, 0); collar.rotation.x = Math.PI / 2; collar.scale.set(1, 0.86, 1.2); torsoPivot.add(collar);

    // ---------------- arms
    const arms = {};
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 0.242, 0.45, 0); torsoPivot.add(shoulder);
      const cap = ellipsoid(0.082, 0.082, 0.086, mats.kurta, side * 0.005, 0.0, 0, 18); shoulder.add(cap);
      const upper = mesh(loftAlongY([
        { y: 0.03, w: 0.071, d: 0.08, p: 0.95 }, { y: -0.1, w: 0.071, d: 0.078, p: 0.95 }, { y: -0.25, w: 0.062, d: 0.068, p: 0.95 }, { y: -0.32, w: 0.058, d: 0.063, p: 0.95 },
      ], 16), mats.kurta); shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.set(0, -0.31, 0); shoulder.add(elbow);
      const fore = mesh(loftAlongY([
        { y: 0.03, w: 0.058, d: 0.063, p: 0.95 }, { y: -0.12, w: 0.06, d: 0.064, p: 0.95 }, { y: -0.25, w: 0.054, d: 0.057, p: 0.95 }, { y: -0.285, w: 0.047, d: 0.05, p: 0.95 },
      ], 16), mats.kurta); elbow.add(fore);
      const cuff = mesh(new THREE.TorusGeometry(0.043, 0.011, 8, 18), mats.kurta, 0, -0.292, 0); cuff.rotation.x = Math.PI / 2; elbow.add(cuff);
      const hand = ellipsoid(0.04, 0.065, 0.032, mats.skin, 0, -0.345, -0.004, 16); elbow.add(hand);
      const thumb = ellipsoid(0.017, 0.038, 0.022, mats.skin, side * -0.033, -0.328, -0.022, 12); thumb.rotation.z = side * 0.4; elbow.add(thumb);
      for (let f = 0; f < 3; f++) { elbow.add(ellipsoid(0.011, 0.03, 0.012, mats.skin, (f - 1) * 0.022, -0.397, -0.012, 8)); }
      shoulder.rotation.z = side * 0.09;
      arms[side < 0 ? 'L' : 'R'] = { shoulder, elbow };
    }

    // ---------------- neck + head
    torsoPivot.add(mesh(new THREE.CylinderGeometry(0.054, 0.062, 0.12, 16), mats.skin, 0, 0.59, 0));
    const head = new THREE.Group(); head.position.set(0, 0.635, 0); torsoPivot.add(head);
    const cranium = ellipsoid(0.099, 0.124, 0.108, mats.skin, 0, 0.11, 0, 32); head.add(cranium);
    const face = ellipsoid(0.083, 0.095, 0.086, mats.skin, 0, 0.07, -0.024, 28); head.add(face);
    const jaw = ellipsoid(0.07, 0.058, 0.07, mats.skin, 0, 0.022, -0.032, 24); head.add(jaw);
    // cheekbones
    for (const s of [-1, 1]) head.add(ellipsoid(0.036, 0.03, 0.03, mats.skin, s * 0.047, 0.086, -0.077, 16));
    // ears
    for (const s of [-1, 1]) { const e = ellipsoid(0.021, 0.038, 0.023, mats.skin, s * 0.101, 0.098, 0.006, 16); e.rotation.y = s * 0.25; head.add(e); const inner = ellipsoid(0.011, 0.023, 0.011, mats.lip, s * 0.108, 0.098, 0.002, 12); inner.material = mats.lip; inner.scale.multiplyScalar(0.9); head.add(inner); }
    // nose
    const noseBridge = ellipsoid(0.019, 0.045, 0.03, mats.skin, 0, 0.105, -0.111, 16); head.add(noseBridge);
    const noseTip = ellipsoid(0.027, 0.021, 0.03, mats.skin, 0, 0.078, -0.125, 16); head.add(noseTip);
    for (const s of [-1, 1]) head.add(ellipsoid(0.014, 0.012, 0.018, mats.skin, s * 0.021, 0.069, -0.11, 12));
    // eyes
    const eyeGroup = new THREE.Group(); head.add(eyeGroup);
    for (const s of [-1, 1]) {
      eyeGroup.add(ellipsoid(0.023, 0.0115, 0.012, mats.eyeWhite, s * 0.037, 0.118, -0.095, 16));
      eyeGroup.add(ellipsoid(0.0095, 0.0105, 0.006, mats.iris, s * 0.037, 0.118, -0.1045, 14));
      eyeGroup.add(ellipsoid(0.0048, 0.0055, 0.004, mats.pupil, s * 0.037, 0.118, -0.1085, 10));
      // upper lid / brow ridge
      const lid = ellipsoid(0.026, 0.007, 0.014, mats.skin, s * 0.037, 0.128, -0.096, 14); lid.rotation.z = s * 0.08; eyeGroup.add(lid);
    }
    // eyebrows
    const browGroup = new THREE.Group(); head.add(browGroup);
    for (const s of [-1, 1]) { const b = mesh(new RoundedBoxGeometry(0.052, 0.008, 0.012, 2, 0.004), mats.hair, s * 0.038, 0.141, -0.101); b.rotation.z = s * 0.12; b.rotation.y = s * -0.18; browGroup.add(b); }
    // mouth
    const mouth = new THREE.Group(); head.add(mouth);
    const upperLip = ellipsoid(0.029, 0.006, 0.011, mats.lip, 0, 0.038, -0.094, 16); mouth.add(upperLip);
    const lowerLip = ellipsoid(0.025, 0.008, 0.012, mats.lip, 0, 0.028, -0.093, 16); mouth.add(lowerLip);
    // beard (full by default)
    const beard = new THREE.Group(); head.add(beard);
    const bChin = ellipsoid(0.06, 0.058, 0.057, mats.hair, 0, 0.003, -0.058, 22); beard.add(bChin);
    const bChinTip = ellipsoid(0.038, 0.05, 0.04, mats.hair, 0, -0.033, -0.07, 18); beard.add(bChinTip);
    for (const s of [-1, 1]) {
      beard.add(ellipsoid(0.029, 0.07, 0.052, mats.hair, s * 0.064, 0.045, -0.034, 18));
      beard.add(ellipsoid(0.018, 0.058, 0.045, mats.hair, s * 0.078, 0.09, -0.022, 16));
      // moustache
      const mo = ellipsoid(0.027, 0.011, 0.014, mats.hair, s * 0.02, 0.057, -0.105, 16); mo.rotation.z = s * 0.18; beard.add(mo);
    }
    const soulPatch = ellipsoid(0.018, 0.02, 0.012, mats.hair, 0, 0.018, -0.101, 12); beard.add(soulPatch);
    // hair
    const hair = new THREE.Group(); head.add(hair);
    const hairCap = (() => { const g = new THREE.SphereGeometry(0.114, 34, 22, 0, TAU, 0, 1.62); const m = mesh(g, mats.hair, 0, 0.125, 0.011); m.scale.set(0.99, 1.07, 1.03); return m; })();
    hair.add(hairCap);
    const quiff = new THREE.Group(); hair.add(quiff);
    const q1 = ellipsoid(0.075, 0.046, 0.076, mats.hair, 0, 0.228, -0.032, 22); q1.rotation.x = -0.22; quiff.add(q1);
    const q2 = ellipsoid(0.043, 0.038, 0.06, mats.hair, -0.05, 0.224, -0.05, 18); q2.rotation.z = 0.3; quiff.add(q2);
    const q3 = ellipsoid(0.04, 0.032, 0.055, mats.hair, 0.052, 0.221, -0.052, 18); q3.rotation.z = -0.25; quiff.add(q3);
    const hairBack = ellipsoid(0.099, 0.14, 0.07, mats.hair, 0, 0.075, 0.066, 20); hairBack.visible = false; hair.add(hairBack);
    // sideburns
    for (const s of [-1, 1]) { const sb = ellipsoid(0.012, 0.06, 0.032, mats.hair, s * 0.094, 0.115, -0.03, 12); hair.add(sb); }
    // glasses
    const glasses = new THREE.Group(); head.add(glasses);
    for (const s of [-1, 1]) {
      const lens = mesh(new RoundedBoxGeometry(0.056, 0.036, 0.006, 3, 0.014), mats.lens, s * 0.039, 0.119, -0.111); glasses.add(lens);
      const frame = mesh(new RoundedBoxGeometry(0.061, 0.041, 0.005, 3, 0.015), mats.frame, s * 0.039, 0.119, -0.109); glasses.add(frame);
      const arm = mesh(new THREE.BoxGeometry(0.006, 0.007, 0.11), mats.frame, s * 0.093, 0.127, -0.055); arm.rotation.y = s * -0.16; glasses.add(arm);
    }
    glasses.add(mesh(new THREE.BoxGeometry(0.026, 0.006, 0.007), mats.frame, 0, 0.126, -0.112));
    glasses.add(mesh(new THREE.BoxGeometry(0.007, 0.006, 0.06), mats.frame, 0, 0.132, -0.09));

    // hand reference for held items (fishing rod etc.)
    const handAnchor = new THREE.Group(); handAnchor.position.set(0.02, -0.42, -0.03); arms.R.elbow.add(handAnchor);

    // ensure shadows
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return { root, bodyRoot, torsoPivot, legs, arms, head, hair, quiff, hairBack, beard, glasses, waistGroup, vMesh, vEdgeL, vEdgeR, chain, collar, handAnchor };
  }

  applyLook() {
    const L = this.look, m = this.mats;
    m.skin.color.set(LOOK_OPTIONS.skin[L.skin].color);
    m.kurta.color.set(LOOK_OPTIONS.kurta[L.kurta].color);
    const wcol = LOOK_OPTIONS.waistcoat[L.waistcoat].color;
    this.model.waistGroup.visible = !!wcol;
    if (wcol) m.waist.color.set(wcol);
    m.trouser.color.set(LOOK_OPTIONS.trousers[L.trousers].color);
    const { quiff, hairBack, beard, glasses, hair } = this.model;
    // hair
    quiff.visible = L.hair !== 1; hairBack.visible = L.hair === 2; // 2 = Long
    if (L.hair === 0) { quiff.scale.set(1, 1, 1); quiff.position.set(0, 0, 0); quiff.rotation.set(0, 0, 0); }
    else if (L.hair === 1) { quiff.scale.set(0.9, 0.35, 0.92); quiff.position.set(0, 0.193, 0.015); }
    else if (L.hair === 2) { quiff.scale.set(0.95, 0.72, 0.92); quiff.position.set(-0.018, 0.004, -0.004); quiff.rotation.z = -0.12; }
    else { quiff.scale.set(1.04, 1.12, 1.04); quiff.position.set(0, 0.004, 0.004); quiff.rotation.x = 0.06; }
    // beard
    beard.visible = L.beard !== 2;
    if (L.beard === 1) beard.scale.set(0.94, 0.82, 0.94); else beard.scale.set(1, 1, 1);
    // glasses
    glasses.visible = L.glasses !== 0;
    if (L.glasses === 2) { glasses.scale.set(0.94, 1.28, 1); glasses.position.y = -0.012; } else { glasses.scale.set(1, 1, 1); glasses.position.y = 0; }
  }

  spawnAt(x, y, z, yaw = 0) {
    this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.grounded = true; this.inWater = false; this.swimming = false;
    this.group.position.copy(this.pos); this.group.rotation.y = yaw; this.model.root.position.set(0, 0, 0); this.model.root.rotation.x = 0;
  }

  updateOnFoot(dt, { mx, mz, run, jump, world, active = true }) {
    this.time += dt;
    const moveLen = Math.hypot(mx, mz);
    const moving = moveLen > 0.05;
    const wasWater = this.inWater;
    // water probe at current pos
    const water = world.waterAt ? world.waterAt(this.pos.x, this.pos.z, this.pos.y) : null;
    this.inWater = !!water;
    if (water) { this.waterY = water.y; this.swimming = true; }
    if (active) {
      let targetSpeed = 0;
      if (moving) {
        const nx = mx / moveLen, nz = mz / moveLen;
        targetSpeed = this.inWater ? 2.45 : (run ? 6.9 : 3.35);
        const accel = this.grounded || this.inWater ? 10 : 2.8;
        this.vel.x = damp(this.vel.x, nx * targetSpeed, accel, dt);
        this.vel.z = damp(this.vel.z, nz * targetSpeed, accel, dt);
        const targetYaw = yawFromDir(nx, nz);
        this.yaw = dampAngle(this.yaw, targetYaw, 12, dt);
      } else {
        this.vel.x = damp(this.vel.x, 0, 11, dt); this.vel.z = damp(this.vel.z, 0, 11, dt);
      }
      if (this.inWater) {
        const targetY = water.y - 0.72;
        this.vel.y = damp(this.vel.y, (targetY - this.pos.y) * 5, 8, dt);
        this.pos.y += this.vel.y * dt; this.grounded = false;
        if (moving) this.swimming = true;
      } else {
        this.swimming = false;
        // gravity + jump
        if (jump && this.grounded && this.jumpCooldown <= 0) {
          this.vel.y = 6.3; this.grounded = false; this.jumpCooldown = 0.28;
          if (this.callbacks.onJump) this.callbacks.onJump();
        }
        this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
        const groundY = world.groundHeightAt ? world.groundHeightAt(this.pos.x, this.pos.z) : 0;
        this.vel.y -= 19 * dt;
        this.pos.y += this.vel.y * dt;
        if (this.pos.y <= groundY) { if (!this.grounded && this.vel.y < -5 && this.callbacks.onLand) this.callbacks.onLand(-this.vel.y); this.pos.y = groundY; this.vel.y = 0; this.grounded = true; }
      }
      this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
      if (world.resolveCollision) world.resolveCollision(this.pos, this.radius);
      if (world.clampPosition) world.clampPosition(this.pos, 0.5);
      // footsteps
      const hs = Math.hypot(this.vel.x, this.vel.z);
      if (!this.inWater && this.grounded && hs > 0.8) {
        this.stepDist += hs * dt;
        const stride = run ? 2.3 : 1.55;
        if (this.stepDist > stride) { this.stepDist = 0; this.footstepEvent = true; }
      }
      if (this.pos.y < -25) { this.pos.set(0, 0.5, 0); this.vel.set(0, 0, 0); }
    } else {
      this.vel.x = damp(this.vel.x, 0, 12, dt); this.vel.z = damp(this.vel.z, 0, 12, dt);
    }
    this.group.position.copy(this.pos); this.group.rotation.y = this.yaw;
    this._animate(dt, { moving, running: run && moving, speed: Math.hypot(this.vel.x, this.vel.z), inWater: this.inWater, grounded: this.grounded, active });
  }

  _animate(dt, { moving, running, speed, inWater, grounded, active }) {
    const m = this.model, t = this.time;
    this.runBlend = damp(this.runBlend, running ? 1 : 0, 8, dt);
    this.moveBlend = damp(this.moveBlend, moving ? 1 : 0, 9, dt);
    this.swimBlend = damp(this.swimBlend, inWater ? 1 : 0, 5, dt);
    if (moving && active) this.phase += dt * speed * (running ? 2.25 : 4.05);
    const sw = this.moveBlend * lerp(0.56, 0.98, this.runBlend);
    const ph = this.phase;
    const breathe = Math.sin(t * 1.6) * 0.006;

    // swimming body transform: horizontal crawl in water
    const sb = this.swimBlend;
    m.root.rotation.x = -1.12 * sb;
    m.root.position.set(0, 0.55 * sb, 0.62 * sb);
    // bob / lean when on foot
    const bob = (!inWater && active) ? Math.abs(Math.sin(ph)) * (0.025 + 0.03 * this.runBlend) * this.moveBlend : 0;
    m.bodyRoot.position.y = bob + breathe * 0.3;
    m.bodyRoot.rotation.x = 0;
    m.torsoPivot.rotation.x = lerp(0, -0.14, this.runBlend * this.moveBlend) + Math.sin(t * 1.3) * 0.012;
    m.torsoPivot.rotation.z = Math.sin(ph) * 0.035 * this.moveBlend * (1 - sb) + Math.sin(t * 0.8) * 0.006;
    m.torsoPivot.rotation.y = Math.sin(ph) * 0.08 * this.moveBlend * (1 - sb);
    m.head.rotation.x = lerp(0, 0.08, this.runBlend * this.moveBlend);
    m.head.rotation.y = Math.sin(t * 0.45) * 0.06 * (1 - this.moveBlend);

    if (sb > 0.01) {
      // freestyle swim
      const p = t * 4.2;
      m.arms.L.shoulder.rotation.x = lerp(m.arms.L.shoulder.rotation.x, p % TAU, 0.3);
      m.arms.L.shoulder.rotation.z = -0.28;
      m.arms.R.shoulder.rotation.x = lerp(m.arms.R.shoulder.rotation.x, (p + Math.PI) % TAU, 0.3);
      m.arms.R.shoulder.rotation.z = 0.28;
      m.arms.L.elbow.rotation.x = 0.22; m.arms.R.elbow.rotation.x = 0.22;
      m.legs.L.hip.rotation.x = Math.sin(t * 8.5) * 0.38; m.legs.R.hip.rotation.x = -Math.sin(t * 8.5) * 0.38;
      m.legs.L.knee.rotation.x = -0.12; m.legs.R.knee.rotation.x = -0.12;
      m.head.rotation.x = 0.35;
      m.bodyRoot.position.y = Math.sin(t * 2.2) * 0.03;
      return;
    }
    const jumpPose = !grounded ? 1 : 0;
    // legs
    if (jumpPose) {
      m.legs.L.hip.rotation.x = damp(m.legs.L.hip.rotation.x, 0.55, 12, dt); m.legs.R.hip.rotation.x = damp(m.legs.R.hip.rotation.x, -0.25, 12, dt);
      m.legs.L.knee.rotation.x = damp(m.legs.L.knee.rotation.x, -1.05, 12, dt); m.legs.R.knee.rotation.x = damp(m.legs.R.knee.rotation.x, -0.35, 12, dt);
      m.arms.L.shoulder.rotation.x = damp(m.arms.L.shoulder.rotation.x, -0.9, 10, dt); m.arms.R.shoulder.rotation.x = damp(m.arms.R.shoulder.rotation.x, -0.7, 10, dt);
      m.arms.L.shoulder.rotation.z = damp(m.arms.L.shoulder.rotation.z, -0.45, 10, dt); m.arms.R.shoulder.rotation.z = damp(m.arms.R.shoulder.rotation.z, 0.45, 10, dt);
      m.arms.L.elbow.rotation.x = damp(m.arms.L.elbow.rotation.x, 0.6, 10, dt); m.arms.R.elbow.rotation.x = damp(m.arms.R.elbow.rotation.x, 0.6, 10, dt);
    } else {
      const s = Math.sin(ph);
      const stride = sw;
      m.legs.L.hip.rotation.x = s * stride + 0.04;
      m.legs.R.hip.rotation.x = -s * stride + 0.04;
      const bend = 0.1 + 0.52 * this.runBlend;
      m.legs.L.knee.rotation.x = -(0.06 + Math.max(0, Math.sin(ph + 1.25)) * bend * (0.55 + 0.45 * this.moveBlend));
      m.legs.R.knee.rotation.x = -(0.06 + Math.max(0, Math.sin(ph + Math.PI + 1.25)) * bend * (0.55 + 0.45 * this.moveBlend));
      // arms opposite
      const aSw = this.moveBlend * lerp(0.42, 0.82, this.runBlend);
      m.arms.L.shoulder.rotation.x = damp(m.arms.L.shoulder.rotation.x, s * aSw + (moving ? 0 : Math.sin(t * 1.3) * 0.025), 18, dt);
      m.arms.R.shoulder.rotation.x = damp(m.arms.R.shoulder.rotation.x, -s * aSw + (moving ? 0 : -Math.sin(t * 1.3) * 0.025), 18, dt);
      m.arms.L.shoulder.rotation.z = -0.1 - 0.05 * this.runBlend;
      m.arms.R.shoulder.rotation.z = 0.1 + 0.05 * this.runBlend;
      const elbowBase = 0.2 + 0.95 * this.runBlend * this.moveBlend;
      m.arms.L.elbow.rotation.x = elbowBase + Math.max(0, -s) * 0.35 * this.moveBlend;
      m.arms.R.elbow.rotation.x = elbowBase + Math.max(0, s) * 0.35 * this.moveBlend;
    }
  }

  setInVehicle(hidden) { this.group.visible = !hidden; }
  addHealth(n) { this.health = clamp(this.health + n, 0, this.maxHealth); }
  damage(n) { this.health = clamp(this.health - n, 0, this.maxHealth); return this.health <= 0; }
  getLook() { return this.look; }
  serializeLook() { return { ...this.look }; }
  loadLook(l) { if (l) { this.look = { ...DEFAULT_LOOK, ...l }; this.applyLook(); } }
  setLook(patch) { Object.assign(this.look, patch); this.applyLook(); }

  // first-person eye transform
  getEyePosition(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + (this.inWater ? 1.35 : 1.66) + (this.model.bodyRoot.position.y), this.pos.z); }
}
