import * as THREE from 'three';
import { mulberry32, pick } from '../core/utils.js';

const cache = new Map();
function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c;
}
function toTex(canvas, { repeat = null, srgb = true, aniso = 4, emissive = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb && !emissive) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.needsUpdate = true;
  return t;
}
export function cachedTexture(key, w, h, draw, opts) {
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(w, h); const g = c.getContext('2d'); draw(g, w, h);
  const t = toTex(c, opts); cache.set(key, t); return t;
}
function noise(g, w, h, rng, count, minA, maxA, minS, maxS, colors = ['0,0,0', '255,255,255']) {
  for (let i = 0; i < count; i++) {
    const a = minA + rng() * (maxA - minA);
    const s = minS + rng() * (maxS - minS);
    g.fillStyle = `rgba(${pick(rng, colors)},${a.toFixed(3)})`;
    g.fillRect(rng() * w, rng() * h, s, s);
  }
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/* ---------------------------------------------------------------- surfaces */
export function asphaltTexture() {
  return cachedTexture('asphalt', 512, 512, (g, w, h) => {
    const rng = mulberry32(11);
    g.fillStyle = '#292b2e'; g.fillRect(0, 0, w, h);
    // large soft patches
    for (let i = 0; i < 24; i++) {
      const x = rng() * w, y = rng() * h, r = 30 + rng() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const dark = rng() > .5;
      gr.addColorStop(0, dark ? 'rgba(12,13,15,.22)' : 'rgba(95,92,86,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    noise(g, w, h, rng, 16000, .03, .16, 1, 3, ['0,0,0', '190,188,180', '120,116,108', '255,240,220']);
    // cracks
    g.strokeStyle = 'rgba(8,8,9,.4)'; g.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      let x = rng() * w, y = rng() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (rng() - .5) * 44; y += rng() * 25; g.lineTo(x, y); }
      g.stroke();
    }
    // tar lines
    g.strokeStyle = 'rgba(10,10,11,.5)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, 82); g.bezierCurveTo(150, 88, 320, 76, 512, 84); g.stroke();
  }, { repeat: [1, 1] });
}

export function sidewalkTexture(theme = 'lahore') {
  return cachedTexture('sidewalk_' + theme, 512, 512, (g, w, h) => {
    const rng = mulberry32(21);
    const base = theme === 'lahore' ? ['#8e5842', '#a1684c', '#7a4a38', '#b07a5c'] : ['#8b8d90', '#9b9da0', '#7c7e82', '#a9abae'];
    g.fillStyle = base[0]; g.fillRect(0, 0, w, h);
    const rows = 8, cols = 4, bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
      const off = r % 2 ? bw / 2 : 0;
      g.fillStyle = pick(rng, base);
      g.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(c * bw + off + 2, r * bh + bh - 5, bw - 4, 3);
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, 2);
    }
    noise(g, w, h, rng, 3500, .02, .1, 1, 3, ['0,0,0', '255,240,220']);
    g.strokeStyle = 'rgba(20,12,10,.35)'; g.lineWidth = 3;
    for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(w, r * bh); g.stroke(); }
  }, { repeat: [1, 1] });
}

export function sandstoneTexture(tone = 'red') {
  return cachedTexture('sandstone_' + tone, 512, 512, (g, w, h) => {
    const rng = mulberry32(tone === 'red' ? 31 : 37);
    const pal = tone === 'red' ? ['#9a4b32', '#a8563a', '#8c432c', '#b06243', '#a04e34'] : ['#e9e0ce', '#f2ebdc', '#dfd3bd', '#efe6d5'];
    g.fillStyle = pal[0]; g.fillRect(0, 0, w, h);
    const rows = 10, bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const bw = 96; const off = (r % 2) * bw * .5;
      for (let x = -bw; x < w + bw; x += bw) {
        g.fillStyle = pick(rng, pal); g.fillRect(x + off + 2, r * bh + 2, bw - 4, bh - 4);
        g.fillStyle = 'rgba(255,220,190,.07)'; g.fillRect(x + off + 2, r * bh + 2, bw - 4, 2);
        g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x + off + 2, r * bh + bh - 5, bw - 4, 3);
      }
    }
    noise(g, w, h, rng, 5000, .02, .1, 1, 3, ['0,0,0', '255,225,200']);
    // faint mortar lines
    g.strokeStyle = 'rgba(40,18,10,.3)'; g.lineWidth = 2;
    for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(w, r * bh); g.stroke(); }
  }, { repeat: [1, 1] });
}

export function groundTexture(kind = 'grass') {
  return cachedTexture('ground_' + kind, 512, 512, (g, w, h) => {
    const rng = mulberry32(kind === 'grass' ? 51 : kind === 'sand' ? 53 : 57);
    if (kind === 'grass') {
      g.fillStyle = '#3f5a2c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${40 + rng() * 60 | 0},${80 + rng() * 70 | 0},${20 + rng() * 40 | 0},.25)`; g.fillRect(rng() * w, rng() * h, 2, 2 + rng() * 5); }
      for (let i = 0; i < 30; i++) { const x = rng() * w, y = rng() * h; const gr = g.createRadialGradient(x, y, 0, x, y, 60); gr.addColorStop(0, 'rgba(94,112,48,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120); }
    } else if (kind === 'sand') {
      g.fillStyle = '#b69565'; g.fillRect(0, 0, w, h);
      noise(g, w, h, rng, 9000, .04, .14, 1, 3, ['255,235,200', '80,55,30']);
      for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(90,65,35,.14)'; g.lineWidth = 3; g.beginPath(); const y = rng() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (rng() - .5) * 50, w * .7, y + (rng() - .5) * 50, w, y); g.stroke(); }
    } else if (kind === 'courtyard') {
      g.fillStyle = '#8e3d2b'; g.fillRect(0, 0, w, h);
      const s = 64;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        g.fillStyle = ((x / s + y / s) % 2) ? '#96422e' : '#853624'; g.fillRect(x + 2, y + 2, s - 4, s - 4);
      }
      g.strokeStyle = 'rgba(40,15,8,.45)'; g.lineWidth = 2;
      for (let i = 0; i <= w; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
      noise(g, w, h, rng, 2500, .02, .08, 1, 2, ['0,0,0', '255,220,190']);
    } else {
      g.fillStyle = '#a88d6c'; g.fillRect(0, 0, w, h);
      noise(g, w, h, rng, 6000, .03, .12, 1, 4, ['0,0,0', '255,240,210']);
    }
  }, { repeat: [1, 1] });
}

export function brickTexture(tone = 'red') {
  return cachedTexture('brick_' + tone, 256, 256, (g, w, h) => {
    const rng = mulberry32(tone === 'red' ? 71 : 73);
    const pal = tone === 'red' ? ['#7d3526', '#8e3e2b', '#6f2e21', '#994631'] : ['#6f6f6b', '#7f7f7a', '#5e5e5b', '#8b8a83'];
    g.fillStyle = '#4d2b22'; g.fillRect(0, 0, w, h);
    const bh = 16, bw = 44;
    for (let r = 0; r < h / bh; r++) for (let x = -bw; x < w + bw; x += bw) {
      const off = (r % 2) * bw * .5;
      g.fillStyle = pick(rng, pal); g.fillRect(x + off + 1.5, r * bh + 1.5, bw - 3, bh - 3);
    }
    noise(g, w, h, rng, 1800, .03, .12, 1, 3);
  }, { repeat: [1, 1] });
}

export function awningTexture(a = '#c0392b', b = '#f4ead5') {
  return cachedTexture('awning_' + a + b, 128, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / 8, 0, w / 8, h); }
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, h - 18, w, 18);
  }, { repeat: [1, 1] });
}

export function woodTexture(dark = false) {
  return cachedTexture('wood_' + dark, 256, 256, (g, w, h) => {
    const rng = mulberry32(dark ? 81 : 83);
    g.fillStyle = dark ? '#3e2a1b' : '#8a5a32'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${dark ? '20,10,4' : '240,200,150'},${.05 + rng() * .12})`; g.lineWidth = 1 + rng() * 2; g.beginPath(); const y = rng() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rng() * 6, w * .7, y - rng() * 6, w, y); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, { repeat: [1, 1] });
}

export function marbleTexture() {
  return cachedTexture('marble', 512, 512, (g, w, h) => {
    const rng = mulberry32(91);
    g.fillStyle = '#eee9df'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      g.strokeStyle = `rgba(${120 + rng() * 40 | 0},${110 + rng() * 40 | 0},${100 + rng() * 40 | 0},${.12 + rng() * .15})`;
      g.lineWidth = 1 + rng() * 3; g.beginPath(); let x = rng() * w, y = rng() * h; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rng() - .5) * 150; y += (rng() - .5) * 150; g.lineTo(x, y); } g.stroke();
    }
    noise(g, w, h, rng, 1500, .02, .06, 1, 3);
  }, { repeat: [1, 1] });
}

export function plasterTexture(color = '#d9c6a5') {
  return cachedTexture('plaster_' + color, 256, 256, (g, w, h) => {
    const rng = mulberry32(101 + color.length * 7 + color.charCodeAt(1));
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    noise(g, w, h, rng, 4000, .02, .09, 1, 4, ['0,0,0', '255,240,220']);
    for (let i = 0; i < 5; i++) { const x = rng() * w; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,50,30,.12)'); gr.addColorStop(1, 'rgba(70,50,30,0)'); g.fillStyle = gr; g.fillRect(x, 0, 10 + rng() * 30, h); }
  }, { repeat: [1, 1] });
}

/* ---------------------------------------------------------------- facades */
function shade(hex, f) {
  const c = new THREE.Color(hex); c.multiplyScalar(f);
  return '#' + c.getHexString();
}
function drawWindows(g, e, w, h, cfg, mode) {
  const { floors, cols, style, wall, accent, seed, margins = [26, 30], litRatio = 0.4 } = cfg;
  const rng = mulberry32(seed);
  const [mx, my] = margins;
  const usableW = w - mx * 2, floorH = (h - my * 2) / floors;
  const colW = usableW / cols;
  for (let f = 0; f < floors; f++) {
    const y0 = my + f * floorH;
    for (let c = 0; c < cols; c++) {
      const x0 = mx + c * colW;
      // window geometry inside cell
      const ww = colW * (style === 'glass' ? 0.86 : 0.56);
      const wh = floorH * (style === 'glass' ? 0.8 : 0.58);
      const wx = x0 + (colW - ww) / 2;
      const wy = y0 + floorH * (style === 'glass' ? 0.1 : 0.16);
      const lit = rng() < litRatio;
      const warm = rng();
      const winCol = lit ? (warm > .35 ? '#ffd28a' : '#ffe9c2') : (style === 'glass' ? '#173442' : '#1a222b');
      const drawOne = (ctx, emissive) => {
        if (emissive) {
          if (lit) {
            const gr = ctx.createLinearGradient(wx, wy, wx, wy + wh);
            gr.addColorStop(0, warm > .5 ? '#ffd696' : '#ffbf73'); gr.addColorStop(1, '#a45c24');
            ctx.fillStyle = gr;
            if (style === 'haveli' || style === 'colonial' || style === 'islamic') {
              ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + wh * .35); ctx.quadraticCurveTo(wx + ww / 2, wy - wh * .22, wx + ww, wy + wh * .35); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
            } else ctx.fillRect(wx, wy, ww, wh);
            // curtains / silhouettes
            ctx.fillStyle = 'rgba(30,12,4,.35)'; ctx.fillRect(wx, wy, ww * .18, wh); ctx.fillRect(wx + ww * .82, wy, ww * .18, wh);
          }
          return;
        }
        // frame + recess shadow
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        if (style === 'haveli' || style === 'colonial' || style === 'islamic') {
          const gr = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          gr.addColorStop(0, shade(winCol, .9)); gr.addColorStop(1, shade(winCol, .55));
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + wh * .38); ctx.quadraticCurveTo(wx + ww / 2, wy - wh * .2, wx + ww, wy + wh * .38); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
          // trim around arch
          ctx.strokeStyle = accent; ctx.lineWidth = Math.max(3, ww * .07);
          ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + wh * .38); ctx.quadraticCurveTo(wx + ww / 2, wy - wh * .24, wx + ww, wy + wh * .38); ctx.lineTo(wx + ww, wy + wh); ctx.stroke();
          // mullions
          ctx.strokeStyle = 'rgba(20,15,10,.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy - wh * .1); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * .55); ctx.lineTo(wx + ww, wy + wh * .55); ctx.stroke();
        } else {
          const gr = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
          if (style === 'glass') { gr.addColorStop(0, lit ? winCol : '#3e7186'); gr.addColorStop(.5, lit ? '#d79954' : '#17323f'); gr.addColorStop(1, lit ? '#f4c682' : '#0e2029'); }
          else { gr.addColorStop(0, lit ? '#ffe0a4' : '#48606e'); gr.addColorStop(1, lit ? '#d28a45' : '#141d25'); }
          ctx.fillStyle = gr; ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeStyle = style === 'glass' ? 'rgba(160,185,195,.5)' : '#d8d3c8'; ctx.lineWidth = style === 'glass' ? 2 : 4;
          ctx.strokeRect(wx, wy, ww, wh);
          if (style !== 'glass') {
            ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * .5); ctx.lineTo(wx + ww, wy + wh * .5); ctx.strokeStyle = 'rgba(225,222,210,.8)'; ctx.lineWidth = 3; ctx.stroke();
          }
        }
        // grill / bars for haveli
        if (style === 'haveli' && ww > 24) {
          ctx.strokeStyle = 'rgba(18,14,10,.55)'; ctx.lineWidth = 1.5;
          for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx + ww * k / 4, wy + wh * .42); ctx.lineTo(wx + ww * k / 4, wy + wh); ctx.stroke(); }
        }
        // AC unit
        if ((style === 'haveli' || style === 'bazaar' || style === 'modern') && rng() < .22) {
          const aw = ww * .42, ah = wh * .24;
          ctx.fillStyle = '#c9c8c2'; ctx.fillRect(wx + ww * .3, wy + wh * .76, aw, ah);
          ctx.fillStyle = '#87888a'; ctx.fillRect(wx + ww * .32, wy + wh * .79, aw * .6, ah * .6);
          ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(wx + ww * .3, wy + wh * .76 + ah, aw, 3);
        }
      };
      drawOne(g, false); drawOne(e, true);
    }
    // floor ledges / balcony details for color map only
    if (f > 0 || style !== 'glass') {
      const yL = y0 + 1;
      if (style === 'modern' || style === 'glass') {
        g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(0, yL - 2, w, Math.max(3, floorH * .035));
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, yL + Math.max(3, floorH * .035) - 2, w, 3);
        if (e) { e.fillStyle = 'rgba(0,0,0,1)'; e.fillRect(0, 0, 0, 0); }
      } else {
        g.fillStyle = shade(wall, .72); g.fillRect(0, y0 + floorH * .91, w, Math.max(4, floorH * .06));
        g.fillStyle = shade(wall, 1.14); g.fillRect(0, y0 + floorH * .9, w, 2);
      }
    }
  }
  // glass mullion lines full-height
  if (style === 'glass') {
    for (const ctx of [g]) {
      ctx.strokeStyle = 'rgba(20,28,32,.75)'; ctx.lineWidth = 4;
      for (let c = 0; c <= cols; c++) { const x = mx + c * colW; ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(x, h - my); ctx.stroke(); }
    }
  }
}

export function facadeTextures(cfg) {
  const { style, wall, accent, floors, cols, seed, litRatio = 0.38, wallKey } = cfg;
  const keyBase = `facade_${style}_${wallKey || wall}_${floors}_${cols}_${seed}`;
  const map = cachedTexture(keyBase + '_m', 512, 512, (g, w, h) => {
    const rng = mulberry32(seed * 13 + 5);
    // wall base
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, shade(wall, 1.08)); gr.addColorStop(.55, wall); gr.addColorStop(1, shade(wall, .82));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // stone block lines for haveli/colonial
    if (style === 'haveli' || style === 'colonial' || style === 'islamic') {
      g.strokeStyle = 'rgba(50,30,18,.12)'; g.lineWidth = 1.5;
      for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (let y = 0; y < h; y += 22) for (let x = (y / 22 % 2) * 30; x < w; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); }
    }
    if (style === 'glass') { g.fillStyle = '#10222d'; g.fillRect(0, 0, w, h); }
    // grime / streaks
    for (let i = 0; i < 26; i++) {
      const x = rng() * w, ww = 2 + rng() * 14, hh = 30 + rng() * 180;
      const gr2 = g.createLinearGradient(0, 0, 0, hh);
      gr2.addColorStop(0, 'rgba(30,22,14,.16)'); gr2.addColorStop(1, 'rgba(30,22,14,0)');
      g.fillStyle = gr2; g.fillRect(x, rng() * h * .5, ww, hh);
    }
    // cornice bands
    g.fillStyle = accent; g.fillRect(0, 0, w, 12); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 12, w, 5);
    g.fillStyle = shade(wall, .66); g.fillRect(0, h - 16, w, 16);
    if (style === 'haveli' || style === 'colonial' || style === 'islamic') {
      // decorative border bands
      g.strokeStyle = accent; g.lineWidth = 3;
      for (let x = 12; x < w; x += 34) { g.beginPath(); g.arc(x + 8, 34, 7, 0, Math.PI * 2); g.stroke(); }
      if (e0(g)) e0(g).fillStyle = 'rgba(0,0,0,1)';
    }
    noise(g, w, h, rng, 2500, .02, .07, 1, 3);
    drawWindows(g, null, w, h, cfg, 'map');
    // random hanging wires
    g.strokeStyle = 'rgba(20,18,16,.35)'; g.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) { const y = 60 + rng() * (h - 120); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w / 2, y + 30 + rng() * 20, w, y + rng() * 20); g.stroke(); }
  }, { repeat: [1, 1] });
  const emissive = cachedTexture(keyBase + '_e', 512, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    drawWindows(g, g, w, h, cfg, 'emissive');
  }, { srgb: false });
  return { map, emissive };
}
// dummy used above so drawWindows can accept null in map pass
function e0() { return null; }

/* ---------------------------------------------------------------- shopfronts */
const SHOP_PALETTES = [
  ['#1c3b34', '#e7c873', '#f2e6cb'], ['#5b1e1b', '#f1cf7a', '#f6e9d2'], ['#1d2c4d', '#ffd27a', '#f4e8cf'],
  ['#7a3b12', '#ffe0a3', '#f8ecd6'], ['#2f4858', '#ffcf6b', '#f5ead3'], ['#6b2135', '#f3d38a', '#f8ecd8'],
  ['#31431f', '#f7d47c', '#f7efd9'], ['#4a2c3a', '#f4c96e', '#f5e9d1'], ['#8a2f20', '#ffe2a0', '#faf0dc'],
];
export function shopfrontTextures(seed, paletteIdx, kind = 'open', theme = 'lahore') {
  const key = `shop_${theme}_${seed}_${paletteIdx}_${kind}`;
  const pal = SHOP_PALETTES[paletteIdx % SHOP_PALETTES.length];
  const draw = (g, w, h, em) => {
    const rng = mulberry32(seed * 17 + 3);
    if (em) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); } else {
      g.fillStyle = theme === 'karachi' ? '#cdbfa8' : '#b8a284'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      noise(g, w, h, rng, 1500, .02, .1, 1, 4);
      // pillars
      g.fillStyle = shade(pal[0], .8); g.fillRect(0, 0, 22, h); g.fillRect(w - 22, 0, 22, h);
      g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(4, 0, 4, h); g.fillRect(w - 18, 0, 4, h);
      // top fascia
      g.fillStyle = pal[0]; g.fillRect(0, 0, w, 58);
      g.fillStyle = pal[1]; g.fillRect(0, 52, w, 6);
    }
    const drawGlow = (ctx) => {
      const x = 42, y = 84, ww = w - 84, hh = h - 104;
      ctx.save();
      if (kind === 'shutter' || kind === 'closed') {
        if (!em) {
          const gr = ctx.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#8b8d8b'); gr.addColorStop(1, '#5e6261'); ctx.fillStyle = gr; ctx.fillRect(x, y, ww, hh);
          ctx.strokeStyle = 'rgba(20,22,22,.5)'; ctx.lineWidth = 3; for (let yy = y + 10; yy < y + hh; yy += 13) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + ww, yy); ctx.stroke(); }
          ctx.fillStyle = 'rgba(30,20,12,.5)'; ctx.fillRect(x + ww * .25, y + hh * .45, ww * .5, 26); ctx.fillStyle = '#d8c28e'; ctx.font = '700 17px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CLOSED', x + ww / 2, y + hh * .45 + 19);
          // paint splashes
          ctx.fillStyle = 'rgba(20,60,45,.35)'; ctx.fillRect(x, y + hh - 20, ww, 20);
        }
      } else {
        // warm interior backdrop
        const gr = ctx.createLinearGradient(0, y, 0, y + hh);
        gr.addColorStop(0, '#ffdf9d'); gr.addColorStop(.45, '#f4b65c'); gr.addColorStop(1, '#7a4a24');
        ctx.fillStyle = gr; ctx.fillRect(x, y, ww, hh);
        // shelves and merchandise blobs
        for (let s = 0; s < 3; s++) {
          const yy = y + 24 + s * (hh - 44) / 3;
          ctx.fillStyle = 'rgba(50,26,12,.6)'; ctx.fillRect(x + 8, yy + 22, ww - 16, 5);
          for (let k = 0; k < 13; k++) {
            ctx.fillStyle = pick(rng, ['#7b1e1e', '#1d4b3c', '#c98a2b', '#3f3670', '#b44a3a', '#d6c39a', '#254b6b', '#a0295c']);
            ctx.fillRect(x + 12 + k * (ww - 30) / 13, yy + 2 + rng() * 5, 12 + rng() * 7, 18 - rng() * 5);
          }
        }
        // counter / glass reflection
        if (!em) {
          const gl = ctx.createLinearGradient(x, y, x + ww, y + hh); gl.addColorStop(0, 'rgba(255,255,255,.26)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.25)');
          ctx.fillStyle = gl; ctx.fillRect(x, y, ww, hh);
          ctx.strokeStyle = '#3a2d22'; ctx.lineWidth = 7; ctx.strokeRect(x, y, ww, hh);
          ctx.beginPath(); ctx.moveTo(x + ww * .62, y); ctx.lineTo(x + ww * .62, y + hh); ctx.stroke();
          ctx.fillStyle = 'rgba(10,8,6,.55)'; ctx.fillRect(x, y + hh - 36, ww, 36);
          // door
          ctx.fillStyle = 'rgba(20,14,10,.8)'; ctx.fillRect(x + ww * .62 + 12, y + 10, ww * .36 - 12, hh - 10);
          ctx.fillStyle = 'rgba(255,210,140,.45)'; ctx.fillRect(x + ww * .62 + 20, y + 20, ww * .36 - 28, hh * .5);
        } else {
          // suppress shelf glow slightly to keep glass read
          ctx.fillStyle = 'rgba(40,16,4,.22)'; ctx.fillRect(x, y, ww, hh);
        }
      }
      // hanging bulbs
      if (em || kind === 'open' || kind === 'cafe') {
        for (let k = 0; k < 5; k++) {
          const lx = x + 30 + k * (ww - 60) / 4, ly = y + 12;
          ctx.fillStyle = em ? '#ffd899' : '#ffe7b0'; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    };
    drawGlow(g);
    if (em) drawGlow(g);
  };
  const map = cachedTexture(key + '_m', 512, 300, (g, w, h) => draw(g, w, h, false), { repeat: [1, 1] });
  const emissive = cachedTexture(key + '_e', 512, 300, (g, w, h) => draw(g, w, h, true), { srgb: false });
  return { map, emissive };
}

/* ---------------------------------------------------------------- signs */
export function signTexture(text, opts = {}) {
  const { sub = '', urdu = '', bg = '#123b2a', fg = '#ffe6a3', accent = '#e6b34a', border = true, keyExtra = '' } = opts;
  const key = `sign_${text}_${bg}_${fg}_${urdu}_${sub}_${keyExtra}`;
  return cachedTexture(key, 512, 128, (g, w, h) => {
    if (bg === 'lightbox') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff7dc'); gr.addColorStop(1, '#f0d28c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#7a1715'; g.font = '800 58px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, urdu ? 46 : 64);
      if (urdu) { g.fillStyle = '#103c2b'; g.font = '700 30px "Noto Nastaliq Urdu", serif'; g.fillText(urdu, w / 2, 98); }
      if (border) { g.strokeStyle = '#3a2412'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
      return;
    }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(bg, 1.3)); gr.addColorStop(.5, bg); gr.addColorStop(1, shade(bg, .7));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (border) {
      g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.strokeStyle = shade(bg, .55); g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
    }
    // small ornamental diamonds
    g.fillStyle = accent; for (const x of [26, w - 26]) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 9, 64); g.lineTo(x, 55); g.lineTo(x - 9, 64); g.closePath(); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
    g.fillStyle = fg; g.font = `800 ${urdu ? 50 : 58}px Oswald, sans-serif`;
    g.fillText(text, w / 2, urdu ? 46 : 66, w - 74);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    if (urdu) { g.fillStyle = accent; g.font = '700 31px "Noto Nastaliq Urdu", serif'; g.fillText(urdu, w / 2, 99, w - 80); }
    if (sub) { g.fillStyle = accent; g.font = '600 22px Inter, sans-serif'; g.fillText(sub, w / 2, h - 24, w - 80); }
    // weathering
    const rng = mulberry32(text.length * 19);
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(0,0,0,${.04 + rng() * .08})`; g.fillRect(rng() * w, rng() * h, 20 + rng() * 60, 2 + rng() * 4); }
  }, { repeat: [1, 1] });
}

export function lightboxTexture(text, opts = {}) { return signTexture(text, { ...opts, bg: 'lightbox' }); }

export function billboardTexture(lines, opts = {}) {
  const key = `bill_${lines.join('|')}_${opts.bg || ''}_${opts.style || ''}`;
  return cachedTexture(key, 1024, 512, (g, w, h) => {
    const rng = mulberry32(lines.join('').length * 7 + 3);
    const style = opts.style || 'ad';
    if (style === 'tourism') {
      // dramatic northern landscape silhouette
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0c2038'); sky.addColorStop(.5, '#e98c4b'); sky.addColorStop(1, '#f8d28f'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      g.fillStyle = '#5a6685'; g.beginPath(); g.moveTo(0, 340); g.lineTo(150, 180); g.lineTo(260, 250); g.lineTo(420, 90); g.lineTo(580, 230); g.lineTo(700, 150); g.lineTo(850, 270); g.lineTo(1024, 200); g.lineTo(1024, 512); g.lineTo(0, 512); g.closePath(); g.fill();
      g.fillStyle = '#eef3f8'; g.beginPath(); g.moveTo(420, 90); g.lineTo(480, 150); g.lineTo(440, 170); g.lineTo(400, 140); g.closePath(); g.fill();
      g.fillStyle = '#2d3a52'; g.beginPath(); g.moveTo(0, 400); g.lineTo(220, 280); g.lineTo(400, 380); g.lineTo(610, 250); g.lineTo(820, 390); g.lineTo(1024, 300); g.lineTo(1024, 512); g.lineTo(0, 512); g.closePath(); g.fill();
      g.fillStyle = 'rgba(7,16,28,.55)'; g.fillRect(0, 0, w, h);
      g.textAlign = 'center'; g.fillStyle = '#fff3da'; g.font = '400 170px "Bebas Neue", sans-serif'; g.fillText('PAKISTAN', w / 2, 230);
      g.fillStyle = '#ffd27a'; g.font = '700 46px Oswald, sans-serif'; g.fillText('LAND OF PURE ADVENTURE', w / 2, 310);
      g.fillStyle = '#fff'; g.font = '600 34px Inter, sans-serif'; g.fillText('Mountains • Valleys • 5,000 years of history', w / 2, 390);
      g.strokeStyle = '#ffd27a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
      return;
    }
    const bg = opts.bg || 'linear-gradient(125deg,#06231b,#0f5a3e 55%,#c7952c)';
    let gr;
    if (bg.startsWith('linear')) { gr = g.createLinearGradient(0, 0, w, h); const cols = bg.match(/#[0-9a-f]{6}/gi) || ['#06231b', '#0f5a3e', '#c7952c']; cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); g.fillStyle = gr; }
    else { g.fillStyle = bg; }
    g.fillRect(0, 0, w, h);
    // decorative flourishes
    g.globalAlpha = .16; g.strokeStyle = '#fff'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * .82, h * .4, 70 + i * 46, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1;
    if (style === 'truck') {
      g.fillStyle = '#0d5c47'; g.fillRect(0, 0, w, 70); g.fillStyle = '#f3c13a'; g.fillRect(0, 70, w, 12); g.fillStyle = '#c62828'; g.fillRect(0, h - 80, w, 80);
      g.fillStyle = '#ffe27a'; g.font = '400 130px "Bebas Neue", sans-serif'; g.textAlign = 'center'; g.fillText(lines[0], w / 2, 240);
      g.fillStyle = '#ffd54f'; g.font = '700 54px "Noto Nastaliq Urdu", serif'; if (lines[1]) g.fillText(lines[1], w / 2, 340);
      // mirror-work flower border
      for (let x = 26; x < w - 20; x += 44) { g.fillStyle = (x / 44) % 2 ? '#39c2b0' : '#ff7a59'; g.beginPath(); g.arc(x, 40, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(x, 40, 5, 0, Math.PI * 2); g.fill(); }
      return;
    }
    // origin: big brand headline + tagline + CTA stripe
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, h - 92, w, 92);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff7e8'; g.font = `400 ${lines[0].length > 13 ? 116 : 148}px "Bebas Neue", sans-serif`;
    g.fillText(lines[0], 54, lines[1] ? 205 : 280);
    if (lines[1]) { g.fillStyle = '#ffd477'; g.font = '700 58px Oswald, sans-serif'; g.fillText(lines[1], 58, 290); }
    if (lines[2]) { g.fillStyle = 'rgba(255,255,255,.88)'; g.font = '500 31px Inter, sans-serif'; g.fillText(lines[2], 60, 355, w - 120); }
    g.fillStyle = '#ffd477'; g.fillRect(58, h - 68, 250, 7);
    g.fillStyle = '#fff'; g.font = '700 26px Inter, sans-serif'; g.fillText(opts.cta || 'LAHORE • PAKISTAN', 58, h - 26);
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    // halftone corner
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,215,120,${.05 + rng() * .12})`; g.beginPath(); g.arc(w - 30 - rng() * 220, 30 + rng() * 180, 3 + rng() * 4, 0, 7); g.fill(); }
  }, { repeat: [1, 1] });
}

export function flagTexture() {
  return cachedTexture('flag_pk', 512, 320, (g, w, h) => {
    g.fillStyle = '#f6f4ed'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0b5a35'; g.fillRect(w * .26, 0, w * .74, h);
    g.fillStyle = '#f8f5ea';
    // crescent
    g.beginPath(); g.arc(w * .58, h * .5, 74, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w * .61, h * .46, 64, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
    // star
    g.save(); g.translate(w * .69, h * .43); g.rotate(-.3); g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fillStyle = '#f8f5ea'; g.fill(); g.restore();
    // subtle cloth shading
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.3, 'rgba(255,255,255,.08)'); gr.addColorStop(.65, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(255,255,255,.06)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { repeat: [1, 1] });
}

export function plateTexture(text = 'LEB-786', style = 'white') {
  return cachedTexture('plate_' + text + style, 512, 128, (g, w, h) => {
    g.fillStyle = style === 'white' ? '#f2efe4' : '#1c2a22'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 78px Oswald, monospace';
    g.fillText(text, w / 2, h / 2 + 6);
    g.fillStyle = '#0b5a35'; g.fillRect(20, 18, 70, 22);
    g.fillStyle = '#fff'; g.font = '700 18px Inter, sans-serif'; g.fillText('PUNJAB', 55, 31);
  }, { repeat: [1, 1] });
}

export function streetSignTexture(lines, opts = {}) {
  const key = 'streetsign_' + lines.join('|') + (opts.bg || '');
  return cachedTexture(key, 512, 256, (g, w, h) => {
    g.fillStyle = opts.bg || '#0b6a3f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2f2e9'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    const startY = lines.length === 1 ? h / 2 : h / (lines.length + 1) * 1.1;
    lines.forEach((l, i) => {
      g.fillStyle = '#f7f4e8'; g.font = '700 46px Oswald, sans-serif'; g.fillText(l, 34, startY + i * 72, w - 150);
      // arrow
      g.fillStyle = '#f7f4e8'; g.beginPath(); g.moveTo(w - 86, startY + i * 72 - 20); g.lineTo(w - 50, startY + i * 72); g.lineTo(w - 86, startY + i * 72 + 20); g.lineTo(w - 86, startY + i * 72 + 8); g.lineTo(w - 118, startY + i * 72 + 8); g.lineTo(w - 118, startY + i * 72 - 8); g.lineTo(w - 86, startY + i * 72 - 8); g.closePath(); g.fill();
    });
  }, { repeat: [1, 1] });
}

export function moonTexture() {
  return cachedTexture('moon', 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(110, 100, 10, 128, 128, 122); gr.addColorStop(0, '#fdfbf2'); gr.addColorStop(.75, '#d9d3c0'); gr.addColorStop(1, 'rgba(180,175,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill();
    const rng = mulberry32(33);
    for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(120,115,105,${.08 + rng() * .14})`; g.beginPath(); g.arc(50 + rng() * 150, 50 + rng() * 150, 6 + rng() * 22, 0, 7); g.fill(); }
  }, { repeat: [1, 1] });
}

export function curtainTexture(color = '#7a2f1f') {
  return cachedTexture('curtain_' + color, 128, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.5, 'rgba(255,220,170,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
  }, { repeat: [1, 1] });
}

export function fishTexture(color = '#e59a3a') {
  return cachedTexture('fish_' + color, 64, 32, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(10, 8, 28, 5);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 20, w, 4);
  }, { repeat: [1, 1] });
}

export function clearTextureCache() { cache.clear(); }
