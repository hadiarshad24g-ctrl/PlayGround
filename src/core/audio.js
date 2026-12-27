// Fully procedural Web Audio soundscape: no external audio files needed.
const STATIONS = [
  { name: 'CITY FM 89 — Lahore', notes: [0, 3, 7, 10, 12, 10, 7, 3, 5, 7, 10, 12, 14, 12, 10, 7], root: 261.63, tempo: 0.26, wave: 'triangle' },
  { name: 'RADIO PAKISTAN — Gold', notes: [0, 2, 4, 7, 9, 7, 4, 2, 0, -3, 0, 4, 7, 4, 2, 0], root: 220.0, tempo: 0.31, wave: 'sine' },
  { name: 'DESI BEATS 106.2', notes: [0, 0, 7, 5, 3, 0, 10, 7, 0, 0, 12, 10, 7, 5, 3, 0], root: 196.0, tempo: 0.2, wave: 'sawtooth' },
  { name: 'SUNSET DRIVE — 92.4', notes: [0, 4, 7, 11, 12, 11, 7, 4, 2, 5, 9, 14, 12, 9, 5, 2], root: 246.94, tempo: 0.28, wave: 'triangle' },
];

export class AudioSystem {
  constructor() { this.ctx = null; this.ready = false; this.muted = false; this.radioOn = true; this.station = 0; this._hornTimer = 4; this._noteIdx = 0; this._nextNote = 0; this._thunderQ = []; this._footT = 0; }
  get stationName() { return STATIONS[this.station].name; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const ctx = new AC(); this.ctx = ctx;
      this.master = ctx.createGain(); this.master.gain.value = 0.8;
      this.comp = ctx.createDynamicsCompressor(); this.comp.threshold.value = -16; this.comp.ratio.value = 5;
      this.master.connect(this.comp); this.comp.connect(ctx.destination);
      this._noiseBuf = this._makeNoise(3.0, 'white'); this._brownBuf = this._makeNoise(4.0, 'brown');
      // ---- city bed
      this.cityGain = ctx.createGain(); this.cityGain.gain.value = 0.0; this.cityGain.connect(this.master);
      const citySrc = ctx.createBufferSource(); citySrc.buffer = this._brownBuf; citySrc.loop = true;
      const cityLp = ctx.createBiquadFilter(); cityLp.type = 'lowpass'; cityLp.frequency.value = 420; cityLp.Q.value = 0.5;
      citySrc.connect(cityLp); cityLp.connect(this.cityGain); citySrc.start();
      const windSrc = ctx.createBufferSource(); windSrc.buffer = this._noiseBuf; windSrc.loop = true;
      this.windFilter = ctx.createBiquadFilter(); this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 700; this.windFilter.Q.value = 0.6;
      this.windGain = ctx.createGain(); this.windGain.gain.value = 0.0;
      windSrc.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.master); windSrc.start();
      // ---- rain
      const rainSrc = ctx.createBufferSource(); rainSrc.buffer = this._noiseBuf; rainSrc.loop = true;
      const rainHp = ctx.createBiquadFilter(); rainHp.type = 'highpass'; rainHp.frequency.value = 1400;
      const rainLp = ctx.createBiquadFilter(); rainLp.type = 'lowpass'; rainLp.frequency.value = 7000;
      this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0;
      rainSrc.connect(rainHp); rainHp.connect(rainLp); rainLp.connect(this.rainGain); this.rainGain.connect(this.master); rainSrc.start();
      // ---- engine
      this.engGain = ctx.createGain(); this.engGain.gain.value = 0;
      this.engFilter = ctx.createBiquadFilter(); this.engFilter.type = 'lowpass'; this.engFilter.frequency.value = 480; this.engFilter.Q.value = 1.2;
      this.engOsc1 = ctx.createOscillator(); this.engOsc1.type = 'sawtooth'; this.engOsc1.frequency.value = 52;
      this.engOsc2 = ctx.createOscillator(); this.engOsc2.type = 'square'; this.engOsc2.frequency.value = 104;
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      this.engOsc1.connect(this.engFilter); this.engOsc2.connect(g2); g2.connect(this.engFilter); this.engFilter.connect(this.engGain); this.engGain.connect(this.master);
      this.engOsc1.start(); this.engOsc2.start();
      // ---- siren
      this.sirGain = ctx.createGain(); this.sirGain.gain.value = 0;
      this.sirOsc = ctx.createOscillator(); this.sirOsc.type = 'triangle'; this.sirOsc.frequency.value = 720;
      const sf = ctx.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 900; sf.Q.value = 1.5;
      this.sirOsc.connect(sf); sf.connect(this.sirGain); this.sirGain.connect(this.master); this.sirOsc.start();
      // ---- radio/music bus
      this.musicGain = ctx.createGain(); this.musicGain.gain.value = 0;
      this.delay = ctx.createDelay(0.6); this.delay.delayTime.value = 0.27; const fb = ctx.createGain(); fb.gain.value = 0.28;
      this.delay.connect(fb); fb.connect(this.delay); this.delay.connect(this.musicGain); this.musicGain.connect(this.master);
      this.ready = true;
    } catch (e) { console.warn('Audio init failed', e); }
  }
  _makeNoise(seconds, type) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    return buf;
  }
  _now() { return this.ctx ? this.ctx.currentTime : 0; }
  _env(g, t, a, peak, d, sustain = 0.0001) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain), t + a + d); }
  _tone(freq, type, peak, start, dur, dest = null, slideTo = null) {
    if (!this.ready) return; const ctx = this.ctx, t = start ?? this._now();
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  _noiseBurst(peak, dur, freq, q = 1, type = 'bandpass', when = 0) {
    if (!this.ready) return; const ctx = this.ctx, t = ctx.currentTime + when;
    const s = ctx.createBufferSource(); s.buffer = this._noiseBuf; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  ui(kind = 'click') {
    if (!this.ready) return; const t = this._now();
    if (kind === 'click') this._tone(660, 'sine', 0.08, t, 0.08, null, 880);
    else if (kind === 'confirm') { this._tone(523, 'sine', 0.1, t, 0.16); this._tone(784, 'sine', 0.1, t + 0.09, 0.22); }
    else if (kind === 'error') { this._tone(180, 'square', 0.07, t, 0.14, null, 120); }
    else if (kind === 'cash') { [880, 1175, 1568, 2093].forEach((f, i) => this._tone(f, 'triangle', 0.08, t + i * 0.055, 0.16)); }
    else if (kind === 'mission') { [392, 523, 659, 784].forEach((f, i) => this._tone(f, 'triangle', 0.1, t + i * 0.12, 0.4)); }
    else if (kind === 'eat') { this._noiseBurst(0.2, 0.08, 900, 1.2); this._tone(300, 'sine', 0.05, t + 0.1, 0.1, null, 220); }
    else if (kind === 'splash') { this._noiseBurst(0.28, 0.45, 1200, 0.7, 'lowpass'); }
    else if (kind === 'punch') { this._noiseBurst(0.45, 0.12, 170, 0.9, 'lowpass'); this._tone(90, 'sine', 0.25, t, 0.12, null, 45); }
    else if (kind === 'fish') { this._tone(700, 'sine', 0.1, t, 0.12, null, 1100); this._tone(1050, 'sine', 0.1, t + 0.12, 0.2, null, 1400); }
    else if (kind === 'star') { this._tone(1100, 'square', 0.035, t, 0.1); this._tone(1500, 'square', 0.035, t + 0.07, 0.12); }
  }
  footstep(surface = 'road') { if (!this.ready) return; this._noiseBurst(0.12, 0.06, surface === 'road' ? 500 : 900, 1.1, 'bandpass'); }
  horn() { if (!this.ready) return; const t = this._now(); this._tone(415, 'square', 0.06, t, 0.28); this._tone(523, 'square', 0.05, t, 0.28); }
  distantHorn() { if (!this.ready) return; const t = this._now(), f = 280 + Math.random() * 260; this._tone(f, 'sawtooth', 0.018, t, 0.35 + Math.random() * 0.3); this._tone(f * 1.25, 'sawtooth', 0.014, t, 0.3); }
  thunder(delay = 0) { if (!this.ready) return; this._thunderQ.push({ t: this._now() + delay, dur: 2.6 + Math.random() * 1.6 }); }
  startSiren() { /* handled in update */ }
  radioCycle() { this.station = (this.station + 1) % STATIONS.length; this._noteIdx = 0; this._nextNote = 0; return STATIONS[this.station].name; }
  toggleRadio() { this.radioOn = !this.radioOn; return this.radioOn; }

  update(dt, state) {
    if (!this.ready) return; const ctx = this.ctx, t = ctx.currentTime;
    const { inVehicle = false, vehicleKind = 'car', speed = 0, rpm = 0, throttle = 0, night = 0, rain = 0, wind = 0.2, siren = 0, city = 'lahore', paused = false } = state || {};
    const masterTarget = this.muted ? 0 : (paused ? 0.35 : 0.8);
    this.master.gain.setTargetAtTime(masterTarget, t, 0.08);
    // city ambience
    const cityVol = (city === 'islamabad' ? 0.32 : 0.5) * (1 - night * 0.35);
    this.cityGain.gain.setTargetAtTime(cityVol, t, 0.5);
    this.windGain.gain.setTargetAtTime(0.02 + wind * 0.045 + (city === 'karachi' ? 0.04 : 0), t, 0.6);
    this.windFilter.frequency.setTargetAtTime(520 + wind * 420 + Math.sin(t * 0.3) * 160, t, 0.5);
    this.rainGain.gain.setTargetAtTime(rain * 0.22, t, 0.4);
    // horns occasionally
    this._hornTimer -= dt; if (this._hornTimer < 0) { this._hornTimer = 5 + Math.random() * 11; if (!paused && rain < 0.5) this.distantHorn(); }
    // engine
    let eg = 0, ef = 50, efil = 500;
    if (inVehicle) {
      const sp = Math.min(Math.abs(speed), 1.2);
      if (vehicleKind === 'heli' || vehicleKind === 'plane') { eg = 0.085 + throttle * 0.05; ef = 78 + sp * 85 + throttle * 22; efil = 700 + sp * 500; }
      else if (vehicleKind === 'boat') { eg = 0.07 + Math.abs(throttle) * 0.05; ef = 42 + sp * 70; efil = 380 + sp * 300; }
      else if (vehicleKind === 'rickshaw' || vehicleKind === 'bike') { eg = 0.055 + throttle * 0.045; ef = 64 + sp * 150 + Math.abs(throttle) * 18; efil = 900 + sp * 900; }
      else if (vehicleKind === 'truck' || vehicleKind === 'bus') { eg = 0.085 + throttle * 0.035; ef = 36 + sp * 68 + rpm * 14; efil = 330 + sp * 300; }
      else { eg = 0.06 + throttle * 0.055 + sp * 0.02; ef = 48 + rpm * 105 + sp * 38; efil = 420 + rpm * 1250; }
    }
    this.engGain.gain.setTargetAtTime(eg, t, 0.08);
    this.engOsc1.frequency.setTargetAtTime(ef, t, 0.06); this.engOsc2.frequency.setTargetAtTime(ef * (vehicleKind === 'heli' || vehicleKind === 'plane' ? 3.1 : 2.02), t, 0.06);
    this.engFilter.frequency.setTargetAtTime(efil, t, 0.09);
    // siren (two tone wail)
    this.sirGain.gain.setTargetAtTime(siren > 0 ? 0.035 * siren : 0, t, 0.15);
    if (siren > 0) this.sirOsc.frequency.setTargetAtTime(680 + 230 * (Math.sin(t * 5.5) > 0 ? 1 : 0), t, 0.04);
    // radio
    const wantMusic = this.radioOn && inVehicle && !paused;
    this.musicGain.gain.setTargetAtTime(wantMusic ? 0.075 : 0, t, 0.35);
    if (wantMusic) {
      if (this._nextNote < t) this._nextNote = t + 0.05;
      const st = STATIONS[this.station];
      while (this._nextNote < t + 0.25) {
        const n = st.notes[this._noteIdx % st.notes.length], f = st.root * Math.pow(2, n / 12);
        this._radioNote(f, st.wave, this._nextNote, st.tempo * 1.6);
        if (this._noteIdx % 4 === 0) { this._radioBass(st.root / 2 * Math.pow(2, st.notes[this._noteIdx % st.notes.length] / 12), this._nextNote, st.tempo); }
        this._noteIdx++; this._nextNote += st.tempo;
      }
    }
    // thunder queue
    for (let i = this._thunderQ.length - 1; i >= 0; i--) {
      const q = this._thunderQ[i]; if (t >= q.t) { this._thunderSynth(q.dur); this._thunderQ.splice(i, 1); }
    }
  }
  _radioNote(f, wave, when, dur) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave === 'sawtooth' ? 'triangle' : wave; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.16, when + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(this.musicGain); g.connect(this.delay); o.start(when); o.stop(when + dur + 0.05);
  }
  _radioBass(f, when, dur) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.22, when + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, when + dur * 2.4);
    o.connect(g); g.connect(this.musicGain); o.start(when); o.stop(when + dur * 2.5);
  }
  _thunderSynth(dur) {
    const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this._brownBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(70, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.85, t + 0.06); g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.1);
  }
}
