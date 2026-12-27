import * as THREE from 'three';

// Loft a superellipse cross-section along Z (vehicle body, hull, fuselage).
// sections: [{ z, w, bottom, top, p? }]
export function loftAlongZ(sections, radial = 20, cap = true) {
  const n = sections.length, positions = [], uvs = [], indices = [];
  for (let j = 0; j < n; j++) {
    const s = sections[j]; const cy = (s.top + s.bottom) / 2, hy = (s.top - s.bottom) / 2;
    const p = s.p ?? 0.72; const ox = s.ox ?? 0, oy = s.oy ?? 0;
    for (let i = 0; i < radial; i++) {
      const a = (i / radial) * Math.PI * 2;
      const c = Math.cos(a), sn = Math.sin(a);
      const x = (s.w) * Math.sign(c) * Math.pow(Math.abs(c), p) + ox;
      const y = cy + hy * Math.sign(sn) * Math.pow(Math.abs(sn), p) + oy;
      positions.push(x, y, s.z); uvs.push(i / radial, j / (n - 1));
    }
  }
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < radial; i++) {
      const i2 = (i + 1) % radial;
      const a = j * radial + i, b = j * radial + i2, c = (j + 1) * radial + i, d = (j + 1) * radial + i2;
      indices.push(a, b, c, b, d, c);
    }
  }
  if (cap) {
    for (const [j, dir] of [[0, -1], [n - 1, 1]]) {
      const s = sections[j]; const center = positions.length / 3;
      positions.push(s.ox ?? 0, (s.top + s.bottom) / 2 + (s.oy ?? 0), s.z); uvs.push(0.5, 0.5);
      for (let i = 0; i < radial; i++) {
        const i2 = (i + 1) % radial;
        const a = j * radial + i, b = j * radial + i2;
        if (dir < 0) indices.push(center, b, a); else indices.push(center, a, b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// Loft an elliptical / superelliptical cross-section vertically (torso, limbs, towers).
// sections: [{ y, w, d, ox?, oz?, p? }] where w,d are half extents.
export function loftAlongY(sections, radial = 18, cap = true) {
  const n = sections.length, positions = [], uvs = [], indices = [];
  for (let j = 0; j < n; j++) {
    const s = sections[j]; const p = s.p ?? 1;
    for (let i = 0; i < radial; i++) {
      const a = (i / radial) * Math.PI * 2;
      const c = Math.cos(a), sn = Math.sin(a);
      const x = s.w * Math.sign(c) * Math.pow(Math.abs(c), p) + (s.ox ?? 0);
      const z = s.d * Math.sign(sn) * Math.pow(Math.abs(sn), p) + (s.oz ?? 0);
      positions.push(x, s.y, z); uvs.push(i / radial, j / (n - 1));
    }
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < radial; i++) {
    const i2 = (i + 1) % radial;
    const a = j * radial + i, b = j * radial + i2, c = (j + 1) * radial + i, d = (j + 1) * radial + i2;
    indices.push(a, c, b, b, c, d);
  }
  if (cap) {
    for (const [j, dir] of [[0, -1], [n - 1, 1]]) {
      const s = sections[j]; const center = positions.length / 3;
      positions.push(s.ox ?? 0, s.y, s.oz ?? 0); uvs.push(.5, .5);
      for (let i = 0; i < radial; i++) {
        const i2 = (i + 1) % radial; const a = j * radial + i, b = j * radial + i2;
        if (dir < 0) indices.push(center, a, b); else indices.push(center, b, a);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// Pointed Mughal arch shape, origin at bottom center.
export function archShape(w, h, pointed = true) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.52);
  if (pointed) {
    s.quadraticCurveTo(-w / 2, h * 0.82, 0, h);
    s.quadraticCurveTo(w / 2, h * 0.82, w / 2, h * 0.52);
  } else {
    s.absarc(0, h * 0.52, w / 2, Math.PI, 0, true);
  }
  s.lineTo(w / 2, 0); s.closePath();
  return s;
}
export function archGeometry(w, h, depth = 0.2, pointed = true) {
  const g = new THREE.ExtrudeGeometry(archShape(w, h, pointed), { depth, bevelEnabled: false, curveSegments: 14 });
  return g;
}
export function archOutlineGeometry(w, h, thickness = 0.4, depth = 0.25, pointed = true) {
  const outer = archShape(w, h, pointed);
  // inner hole
  const iw = w - thickness * 2, ih = h - thickness * 1.3;
  const hole = new THREE.Path();
  hole.moveTo(-iw / 2, 0); hole.lineTo(iw / 2, 0); hole.lineTo(iw / 2, ih * 0.52);
  if (pointed) { hole.quadraticCurveTo(iw / 2, ih * 0.82, 0, ih); hole.quadraticCurveTo(-iw / 2, ih * 0.82, -iw / 2, ih * 0.52); }
  else hole.absarc(0, ih * 0.52, iw / 2, 0, Math.PI, false);
  hole.lineTo(-iw / 2, 0);
  outer.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 14 });
  return g;
}

// Onion dome profile via LatheGeometry. radius is max width, height total.
export function onionDomeGeometry(radius, height, segments = 28) {
  const pts = [];
  const N = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N; // 0 bottom -> 1 top
    // bulbous profile: widest near bottom third, narrow neck, pointed finial
    let r;
    if (t < 0.12) r = radius * (0.72 + t * 0.6);
    else if (t < 0.52) { const u = (t - 0.12) / 0.4; r = radius * (0.79 + 0.24 * Math.sin(u * Math.PI * 0.72)); }
    else { const u = (t - 0.52) / 0.48; r = radius * Math.cos(u * Math.PI * 0.5) * 0.96; if (t > 0.86) r *= Math.max(0.05, (1 - t) / 0.14); }
    const y = height * t;
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(pts, segments);
}

export function flutedShaftGeometry(rBottom, rTop, height, radial = 24, segments = 8) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, height, radial, 18, false);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const a = Math.atan2(z, x);
    const rr = 1 + 0.035 * Math.sin(a * segments);
    pos.setX(i, x * rr); pos.setZ(i, z * rr);
  }
  g.computeVertexNormals();
  return g;
}

export function setShadows(obj, cast = true, receive = true) {
  obj.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}

export function disposeObject(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); }
        m.dispose();
      }
    }
  });
}
