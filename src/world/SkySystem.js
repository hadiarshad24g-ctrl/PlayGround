import * as THREE from 'three';
import { clamp, lerp, smoothstep, mod, formatClock } from '../core/utils.js';

const COLOR_KEYS = ['top', 'horizon', 'ground', 'sun', 'hemiSky', 'hemiGround', 'fog'];
const TIME_KEYS = [
  { h: 0.0, top: '#03071a', horizon: '#0d1830', ground: '#070a11', sun: '#9db4ee', sunI: 0.10, hemiSky: '#22335c', hemiGround: '#0c0b0a', hemiI: 0.34, fog: '#080f1d', exposure: 1.08, night: 1.0 },
  { h: 5.0, top: '#071127', horizon: '#2b2c4c', ground: '#0a0b11', sun: '#ffb27d', sunI: 0.18, hemiSky: '#2a3a62', hemiGround: '#17110f', hemiI: 0.42, fog: '#1e2038', exposure: 1.08, night: 0.82 },
  { h: 6.2, top: '#28477a', horizon: '#ff9b5e', ground: '#2a1d18', sun: '#ffb374', sunI: 1.55, hemiSky: '#7f8db4', hemiGround: '#4b3528', hemiI: 0.62, fog: '#d59a78', exposure: 1.0, night: 0.16 },
  { h: 8.0, top: '#2a66aa', horizon: '#efd0ad', ground: '#3a2e24', sun: '#ffe1b5', sunI: 2.55, hemiSky: '#a8c1e2', hemiGround: '#6c5846', hemiI: 0.78, fog: '#d4c1aa', exposure: 0.96, night: 0.0 },
  { h: 12.0, top: '#2869b8', horizon: '#b7d0e8', ground: '#3f3228', sun: '#fff4de', sunI: 3.15, hemiSky: '#bcd6f1', hemiGround: '#75604c', hemiI: 0.95, fog: '#bcccdc', exposure: 0.92, night: 0.0 },
  { h: 16.0, top: '#2c62a4', horizon: '#f2c48d', ground: '#3c2d21', sun: '#ffd08a', sunI: 3.0, hemiSky: '#b3c4dc', hemiGround: '#775d48', hemiI: 0.85, fog: '#e0bc94', exposure: 0.95, night: 0.0 },
  { h: 17.3, top: '#254a86', horizon: '#ffad5f', ground: '#3a2619', sun: '#ffb45c', sunI: 3.0, hemiSky: '#a9b9d9', hemiGround: '#7a5a42', hemiI: 0.74, fog: '#e59c66', exposure: 1.0, night: 0.06 },
  { h: 18.5, top: '#20305f', horizon: '#ff7d47', ground: '#2d1b16', sun: '#ff8a48', sunI: 2.1, hemiSky: '#7d87b3', hemiGround: '#5e4334', hemiI: 0.58, fog: '#cc7557', exposure: 1.03, night: 0.28 },
  { h: 19.4, top: '#0c1738', horizon: '#6c4068', ground: '#100e14', sun: '#ff9b6b', sunI: 0.5, hemiSky: '#3b4773', hemiGround: '#2a1f1b', hemiI: 0.43, fog: '#3a2d4b', exposure: 1.06, night: 0.7 },
  { h: 20.4, top: '#03071a', horizon: '#0d1830', ground: '#070a11', sun: '#9db4ee', sunI: 0.10, hemiSky: '#22335c', hemiGround: '#0c0b0a', hemiI: 0.34, fog: '#080f1d', exposure: 1.08, night: 1.0 },
  { h: 24.0, top: '#03071a', horizon: '#0d1830', ground: '#070a11', sun: '#9db4ee', sunI: 0.10, hemiSky: '#22335c', hemiGround: '#0c0b0a', hemiI: 0.34, fog: '#080f1d', exposure: 1.08, night: 1.0 },
].map(k => { const o = { ...k }; for (const c of COLOR_KEYS) o[c] = new THREE.Color(k[c]); return o; });

export const WEATHER_PRESETS = {
  clear:   { label: 'Clear Skies', cloud: 0.30, rain: 0.0, storm: 0.0, fog: 0.0, wind: 0.3, stormy: 0.0 },
  hazy:    { label: 'Lahore Haze', cloud: 0.36, rain: 0.0, storm: 0.0, fog: 0.55, wind: 0.2, stormy: 0.12 },
  overcast:{ label: 'Overcast', cloud: 0.72, rain: 0.0, storm: 0.0, fog: 0.18, wind: 0.5, stormy: 0.52 },
  rain:    { label: 'Monsoon Rain', cloud: 0.86, rain: 0.65, storm: 0.0, fog: 0.28, wind: 0.75, stormy: 0.72 },
  storm:   { label: 'Thunderstorm', cloud: 1.0, rain: 1.0, storm: 1.0, fog: 0.34, wind: 1.0, stormy: 0.92 },
  fog:     { label: 'Morning Fog', cloud: 0.25, rain: 0.0, storm: 0.0, fog: 1.0, wind: 0.1, stormy: 0.36 },
};
export const WEATHER_ORDER = ['clear', 'hazy', 'rain', 'storm', 'fog', 'overcast'];
export const TIME_PRESETS = {
  dawn: 6.25, morning: 8.5, noon: 12.5, afternoon: 16.0, golden: 17.3, sunset: 18.45, night: 21.0,
};

const skyVert = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
}`;
const skyFrag = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform vec3 uTop, uHorizon, uGround, uSunColor, uCloudLit, uCloudDark, uSunDir, uMoonDir;
uniform float uTime, uCloudCover, uSunVis, uNight, uFlash, uStorm, uHaze, uMoonVis;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot * p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;
  // base atmospheric gradient
  float g = pow(smoothstep(-0.03, 0.72, h), 0.62);
  vec3 col = mix(uHorizon, uTop, g);
  // warm haze band near horizon
  float band = exp(-max(h, 0.0) * 9.0);
  col = mix(col, mix(uHorizon, uSunColor, 0.36), band * 0.55 * (0.35 + 0.65 * uSunVis));
  // sun glow + disc
  float sd = max(dot(dir, uSunDir), 0.0);
  float sunUp = smoothstep(-0.08, 0.06, uSunDir.y);
  vec3 sunHalo = uSunColor * (pow(sd, 7.0) * 0.34 + pow(sd, 42.0) * 0.85 + pow(sd, 260.0) * 2.6);
  col += sunHalo * uSunVis * sunUp;
  float disc = smoothstep(0.99955, 0.99982, sd);
  col += vec3(1.0, 0.92, 0.78) * disc * 5.5 * uSunVis * sunUp;
  // stars
  if (uNight > 0.02 && h > 0.0) {
    vec2 suv = dir.xz / (h + 0.42) * 92.0;
    vec2 id = floor(suv); vec2 f = fract(suv) - 0.5;
    float rnd = hash(id);
    vec2 off = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
    float star = step(0.982, rnd) * smoothstep(0.09, 0.0, length(f - off * 0.55));
    float tw = 0.65 + 0.35 * sin(uTime * 1.7 + rnd * 90.0);
    col += vec3(0.82, 0.9, 1.0) * star * tw * uNight * smoothstep(0.02, 0.3, h) * 1.5;
  }
  // moon
  float md = max(dot(dir, uMoonDir), 0.0);
  float moon = smoothstep(0.99925, 0.99955, md);
  col += vec3(0.86, 0.9, 1.0) * (moon * 2.1 + pow(md, 180.0) * 0.22) * uNight * uMoonVis;
  if (h > -0.02) {
    // projected cloud deck
    float hh = max(h, 0.03);
    vec2 p = dir.xz / (hh + 0.16) * 0.72;
    vec2 wind = vec2(uTime * 0.0042, uTime * 0.0018);
    float n1 = fbm(p * 1.25 + wind + 2.7);
    float n2 = fbm(p * 2.9 - wind * 1.6 + 11.3);
    float c = n1 * 0.7 + n2 * 0.3;
    float lo = 0.76 - uCloudCover * 0.52;
    float hi = 0.96 - uCloudCover * 0.46;
    float density = smoothstep(lo, hi, c);
    density *= smoothstep(-0.015, 0.12, h);
    // fake self-shadowing: sample noise towards the sun
    float c2 = fbm((p + normalize(uSunDir.xz) * 0.18) * 1.25 + wind + 2.7) * 0.7 + n2 * 0.3;
    float shade = smoothstep(lo, hi, c2);
    float lit = clamp(1.0 - shade * 0.75 + pow(sd, 2.0) * 0.55, 0.0, 1.2);
    vec3 cloud = mix(uCloudDark, uCloudLit, lit);
    cloud += uSunColor * pow(sd, 8.0) * 0.5 * uSunVis;
    // horizon blending so clouds dissolve into haze
    cloud = mix(cloud, uHorizon, smoothstep(0.18, 0.0, h) * 0.55);
    float cover = clamp(density * (0.62 + uCloudCover * 0.62), 0.0, 1.0);
    col = mix(col, cloud, cover);
  } else {
    // below the horizon: distant ground haze
    float b = smoothstep(0.0, -0.25, h);
    col = mix(uHorizon, uGround, b);
  }
  col += vec3(0.62, 0.72, 1.0) * uFlash * 0.9;
  // very subtle dithering to avoid banding
  float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(max(col + dither, 0.0), 1.0);
}`;

export class SkySystem {
  constructor(scene, renderer, quality = 'high') {
    this.scene = scene; this.renderer = renderer; this.quality = quality;
    this.hours = 17.3; this.timeSpeed = 0.2 / 60; // game hours per second (slow living world clock)
    this.autoTime = true;
    this.weather = 'clear'; this.prevWeather = 'clear';
    this.cloud = WEATHER_PRESETS.clear.cloud; this.rain = 0; this.storm = 0; this.fogW = 0; this.wind = 0.3; this.stormy = 0;
    this.wetness = 0; this.night = 0; this.daylight = 1; this.sunDir = new THREE.Vector3(-0.7, 0.2, -0.5).normalize();
    this.moonDir = new THREE.Vector3(0.5, 0.55, -0.4).normalize();
    this.elapsed = 0; this.flash = 0; this.lightningTimer = 4 + Math.random() * 6;
    this.focus = new THREE.Vector3(); this.onThunder = null;
    this.envDirty = true; this.envHour = -99; this.envWeather = '';
    this.envUpdateTimer = 0;
    this._tmpColor = new THREE.Color(); this._c = {}; for (const c of COLOR_KEYS) this._c[c] = new THREE.Color();

    // shader sky
    this.uniforms = {
      uTop: { value: new THREE.Color('#254a86') }, uHorizon: { value: new THREE.Color('#ffad5f') }, uGround: { value: new THREE.Color('#3a2619') },
      uSunColor: { value: new THREE.Color('#ffb45c') }, uCloudLit: { value: new THREE.Color('#ffe0b8') }, uCloudDark: { value: new THREE.Color('#5e5a70') },
      uSunDir: { value: this.sunDir }, uMoonDir: { value: this.moonDir }, uTime: { value: 0 }, uCloudCover: { value: 0.3 }, uSunVis: { value: 1 },
      uNight: { value: 0 }, uFlash: { value: 0 }, uStorm: { value: 0 }, uHaze: { value: 0 }, uMoonVis: { value: 0 },
    };
    this.skyGeo = new THREE.SphereGeometry(1900, 48, 28);
    this.skyMat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, fog: false });
    this.skyMesh = new THREE.Mesh(this.skyGeo, this.skyMat);
    this.skyMesh.frustumCulled = false; this.skyMesh.renderOrder = -100; this.skyMesh.matrixAutoUpdate = false;
    scene.add(this.skyMesh);

    // lights
    this.sunLight = new THREE.DirectionalLight('#ffb45c', 3);
    this.sunLight.castShadow = true;
    const sm = quality === 'low' ? 1024 : (quality === 'medium' ? 1536 : 2048);
    this.sunLight.shadow.mapSize.set(sm, sm);
    const sc = this.sunLight.shadow.camera; sc.near = 1; sc.far = 260; sc.left = -62; sc.right = 62; sc.top = 62; sc.bottom = -62;
    this.sunLight.shadow.bias = -0.00035; this.sunLight.shadow.normalBias = 0.045; this.sunLight.shadow.radius = 2.2;
    this.sunLight.target.position.set(0, 0, 0);
    scene.add(this.sunLight, this.sunLight.target);
    this.hemiLight = new THREE.HemisphereLight('#a9b9d9', '#7a5a42', 0.74);
    scene.add(this.hemiLight);
    this.moonLight = new THREE.DirectionalLight('#8fa8e8', 0.22);
    scene.add(this.moonLight, this.moonLight.target);

    scene.fog = new THREE.FogExp2('#e59c66', 0.0016);

    // environment map
    this.pmrem = new THREE.PMREMGenerator(renderer); this.pmrem.compileEquirectangularShader();
    this.envScene = new THREE.Scene();
    const envDome = new THREE.Mesh(this.skyGeo, this.skyMat.clone());
    envDome.material.side = THREE.BackSide; envDome.material.depthWrite = false;
    this.envDome = envDome; this.envScene.add(envDome);
    this.envRT = null;

    // rain
    this._initRain();
    this.setWeather('clear', true);
    this.setTime(17.3, true);
  }

  _initRain() {
    const count = this.quality === 'low' ? 900 : (this.quality === 'medium' ? 1500 : 2200);
    this.rainCount = count;
    const pos = new Float32Array(count * 2 * 3);
    this.rainSeed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 56, z = (Math.random() - 0.5) * 56, y = Math.random() * 26;
      const len = 0.55 + Math.random() * 0.75;
      this.rainSeed[i * 3] = x; this.rainSeed[i * 3 + 1] = y; this.rainSeed[i * 3 + 2] = z;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x; pos[i * 6 + 4] = y - len; pos[i * 6 + 5] = z;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: '#c7d8e8', transparent: true, opacity: 0.0, depthWrite: false, fog: true });
    this.rainMesh = new THREE.LineSegments(geo, mat); this.rainMesh.frustumCulled = false; this.rainMesh.visible = false; this.rainMesh.renderOrder = 10;
    this.scene.add(this.rainMesh);
  }

  setWeather(name, instant = false) {
    if (!WEATHER_PRESETS[name]) name = 'clear';
    this.prevWeather = this.weather; this.weather = name;
    const p = WEATHER_PRESETS[name];
    if (instant) {
      this.cloud = p.cloud; this.rain = p.rain; this.storm = p.storm; this.fogW = p.fog; this.wind = p.wind; this.stormy = p.stormy;
    }
    this.envDirty = true;
  }
  setTime(h, instant = false) {
    this.hours = mod(h, 24);
    if (instant) this.envDirty = true;
  }
  cycleWeather() { const i = WEATHER_ORDER.indexOf(this.weather); this.setWeather(WEATHER_ORDER[(i + 1) % WEATHER_ORDER.length]); }
  getWeatherLabel() { return WEATHER_PRESETS[this.weather].label; }
  getClock() { return formatClock(this.hours); }

  _sampleTime(h) {
    let a = TIME_KEYS[0], b = TIME_KEYS[TIME_KEYS.length - 1];
    for (let i = 0; i < TIME_KEYS.length - 1; i++) {
      if (h >= TIME_KEYS[i].h && h <= TIME_KEYS[i + 1].h) { a = TIME_KEYS[i]; b = TIME_KEYS[i + 1]; break; }
    }
    const t = smoothstep(a.h, b.h, h);
    const o = { sunI: lerp(a.sunI, b.sunI, t), hemiI: lerp(a.hemiI, b.hemiI, t), exposure: lerp(a.exposure, b.exposure, t), night: lerp(a.night, b.night, t) };
    for (const c of COLOR_KEYS) { o[c] = this._c[c].copy(a[c]).lerp(b[c], t); }
    return o;
  }

  _sunDirection(h) {
    // Art-directed arc: rises east, arcs overhead, sets WNW in front of the Mall Road vista.
    const dawn = new THREE.Vector3(0.88, 0.06, 0.28), noon = new THREE.Vector3(0.12, 0.92, 0.42), dusk = new THREE.Vector3(-0.78, 0.075, -0.58);
    let dir = new THREE.Vector3();
    if (h >= 6 && h <= 12.6) { const t = (h - 6) / 6.6; dir.copy(dawn).lerp(noon, t); dir.y = lerp(dawn.y, noon.y, Math.pow(t, 0.75)); }
    else if (h > 12.6 && h <= 19.1) { const t = (h - 12.6) / 6.5; dir.copy(noon).lerp(dusk, t); dir.y = lerp(noon.y, dusk.y, Math.pow(t, 1.55)); }
    else { const nightT = h > 19.1 ? (h - 19.1) / 10.9 : (h + 4.9) / 10.9; dir.copy(dusk); dir.y = -0.15 - 0.2 * Math.sin(Math.min(nightT, 1) * Math.PI); dir.x = lerp(-0.78, 0.88, nightT) * 0.9; }
    return dir.normalize();
  }

  update(dt, camera, focus) {
    dt = Math.min(dt, 0.1); this.elapsed += dt;
    if (this.autoTime) this.hours = mod(this.hours + this.timeSpeed * dt, 24);
    if (focus) this.focus.copy(focus);

    // smooth weather state
    const p = WEATHER_PRESETS[this.weather];
    const k = 1 - Math.exp(-0.9 * dt);
    this.cloud = lerp(this.cloud, p.cloud, k); this.rain = lerp(this.rain, p.rain, k); this.storm = lerp(this.storm, p.storm, k);
    this.fogW = lerp(this.fogW, p.fog, k); this.wind = lerp(this.wind, p.wind, k); this.stormy = lerp(this.stormy, p.stormy, k);
    this.wetness = lerp(this.wetness, clamp(p.rain * 0.95 + p.fog * 0.08, 0, 1), 1 - Math.exp(-0.6 * dt));

    const s = this._sampleTime(this.hours);
    const storm = this.stormy, rain = this.rain;
    const tmp = this._tmpColor;
    const darken = (hex, f) => { tmp.set(hex).multiplyScalar(f); return tmp; };

    // atmosphere values
    const top = tmp.copy(s.top).clone().lerp(darken('#3c4656', 1), storm * 0.78);
    const hor = tmp.copy(s.horizon).clone().lerp(darken('#9aa1aa', 0.9), storm * 0.72 * (0.4 + 0.6 * clamp(s.night + 0.4, 0, 1)));
    let horizon = hor;
    if (this.fogW > 0.02) { const fogCol = this._tmpColor.set(s.night > 0.5 ? '#3a4252' : '#c8c2b8').clone(); horizon.lerp(fogCol, this.fogW * 0.72); top.lerp(fogCol, this.fogW * 0.28); }
    const ground = this._c.ground.copy(s.ground).lerp(new THREE.Color('#2d333a'), storm * 0.6);
    const sunCol = this._tmpColor.copy(s.sun).clone();
    const sunVis = clamp(1 - storm * 1.05, 0, 1) * clamp(1 - this.fogW * 0.45, 0, 1);
    const night = clamp(s.night + storm * 0.25 * (1 - s.night), 0, 1);
    this.night = night; this.daylight = 1 - night;

    // sun/moon direction
    this.sunDir.copy(this._sunDirection(this.hours));
    this.moonDir.set(0.46, 0.52, -0.5).normalize();

    // lightning
    let flashBoost = 0;
    if (rain > 0.55) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.flash = 1; this.lightningTimer = 5 + Math.random() * 9;
        if (this.onThunder) this.onThunder(Math.random() * 0.8);
      }
    }
    if (this.flash > 0.001) {
      this.flash *= Math.exp(-5.5 * dt);
      flashBoost = this.flash * (0.55 + 0.45 * Math.sin(this.elapsed * 55)) * (0.4 + 0.6 * this.storm);
    } else flashBoost = 0;

    // uniforms
    const u = this.uniforms;
    u.uTop.value.copy(top); u.uHorizon.value.copy(horizon); u.uGround.value.copy(ground); u.uSunColor.value.copy(sunCol);
    const cloudLit = this._tmpColor.copy(sunCol).lerp(new THREE.Color('#ffffff'), 0.35 - storm * 0.3).multiplyScalar(0.95 - storm * 0.45);
    u.uCloudLit.value.copy(cloudLit);
    u.uCloudDark.value.set(s.night > 0.5 ? '#111827' : '#6e6a78').lerp(new THREE.Color('#242a32'), storm * 0.9).multiplyScalar(1 - night * 0.45);
    u.uSunDir.value.copy(this.sunDir); u.uMoonDir.value.copy(this.moonDir);
    u.uTime.value = this.elapsed; u.uCloudCover.value = this.cloud; u.uSunVis.value = sunVis * (1 - night * 0.85 + 0.15);
    u.uNight.value = night * (1 - storm * 0.55); u.uFlash.value = flashBoost; u.uStorm.value = storm;
    u.uMoonVis.value = clamp(night * 1.2 - storm * 0.6, 0, 1) * (1 - this.fogW * 0.5);

    // lights
    const sunUpF = smoothstep(-0.05, 0.1, this.sunDir.y);
    const energy = s.sunI * (1 - storm * 0.72) * (0.35 + 0.65 * sunUpF) * (1 - this.fogW * 0.3);
    this.sunLight.color.copy(sunCol).lerp(new THREE.Color('#dfe7f5'), storm * 0.7);
    this.sunLight.intensity = energy + flashBoost * 7;
    this.sunLight.position.copy(this.focus).addScaledVector(this.sunDir, 120);
    this.sunLight.target.position.copy(this.focus);
    this.sunLight.target.updateMatrixWorld();
    this.hemiLight.color.copy(s.hemiSky).lerp(new THREE.Color('#596270'), storm * 0.55);
    this.hemiLight.groundColor.copy(s.hemiGround).lerp(new THREE.Color('#34312e'), storm * 0.4);
    this.hemiLight.intensity = s.hemiI * (1 - storm * 0.25) + flashBoost * 2.6;
    this.moonLight.position.copy(this.focus).addScaledVector(this.moonDir, 80);
    this.moonLight.target.position.copy(this.focus); this.moonLight.target.updateMatrixWorld();
    this.moonLight.intensity = night * 0.26 * (1 - storm * 0.5);

    // fog + exposure
    const fogColor = this._tmpColor.copy(horizon).lerp(ground, 0.12);
    this.scene.fog.color.copy(fogColor);
    this.scene.fog.density = (0.00135 + night * 0.0005 + storm * 0.0028 + this.fogW * 0.0082 + 0.0006 * (1 - sunVis));
    this.targetExposure = s.exposure * (1 - storm * 0.12 + this.fogW * 0.02 + flashBoost * 0.2);
    if (this.renderer.toneMappingExposure !== undefined) {
      this.renderer.toneMappingExposure = this.targetExposure;
    }

    // sky follows camera
    if (camera) this.skyMesh.position.copy(camera.position);
    this.skyMesh.updateMatrix();
    this.skyMesh.matrixWorld.copy(this.skyMesh.matrix);

    // rain particles
    if (this.rain > 0.02) {
      this.rainMesh.visible = true;
      this.rainMesh.material.opacity = clamp(this.rain * 0.55, 0, 0.55);
      const arr = this.rainMesh.geometry.attributes.position.array;
      const fall = (18 + this.rain * 10) * dt; const driftX = -this.wind * 4 * dt; const driftZ = -this.wind * 1.3 * dt;
      const cx = camera.position.x, cz = camera.position.z, topY = camera.position.y + 15;
      for (let i = 0; i < this.rainCount; i++) {
        let x = arr[i * 6] + driftX, y = arr[i * 6 + 1] - fall, z = arr[i * 6 + 2] + driftZ;
        if (y < camera.position.y - 7) { y = topY + Math.random() * 9; x = cx + (Math.random() - 0.5) * 56; z = cz + (Math.random() - 0.5) * 56; }
        if (x < cx - 30) x += 60; else if (x > cx + 30) x -= 60;
        if (z < cz - 30) z += 60; else if (z > cz + 30) z -= 60;
        const len = 0.7 + (i % 7) * 0.08 + this.rain * 0.6;
        arr[i * 6] = x; arr[i * 6 + 1] = y; arr[i * 6 + 2] = z;
        arr[i * 6 + 3] = x + this.wind * 0.12 * len; arr[i * 6 + 4] = y - len; arr[i * 6 + 5] = z + 0.04 * len;
      }
      this.rainMesh.geometry.attributes.position.needsUpdate = true;
    } else { this.rainMesh.visible = false; }

    // refresh environment reflections now and then (cheap enough, big visual payoff)
    this.envUpdateTimer -= dt;
    if ((this.envDirty || Math.abs(this.hours - this.envHour) > 1.2 || this.weather !== this.envWeather) && this.envUpdateTimer <= 0) {
      this._refreshEnv(); this.envDirty = false; this.envHour = this.hours; this.envWeather = this.weather; this.envUpdateTimer = 2.5;
    }
  }

  _refreshEnv() {
    const m = this.envDome.material;
    for (const k in this.uniforms) { if (m.uniforms[k] && this.uniforms[k].value && this.uniforms[k].value.copy) m.uniforms[k].value.copy(this.uniforms[k].value); }
    this.envDome.material.uniforms.uSunVis.value = 1; // keep sun highlight in reflection
    this.envDome.material.uniforms.uCloudCover.value = this.uniforms.uCloudCover.value;
    this.envDome.material.needsUpdate = true;
    try {
      const rt = this.pmrem.fromScene(this.envScene, 0.02, 0.1, 100);
      if (this.envRT) this.envRT.dispose();
      this.envRT = rt; this.scene.environment = rt.texture;
    } catch (err) { console.warn('Env refresh failed', err); }
  }
}
