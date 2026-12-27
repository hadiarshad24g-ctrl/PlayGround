import { clamp } from './utils.js';

const PREVENT = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'ShiftLeft', 'ShiftRight']);
const KEY_TO_ACTION = {
  KeyF: 'interact', KeyE: 'interact', Space: 'jump', KeyQ: 'attack', KeyC: 'camera', KeyH: 'horn',
  Tab: 'menu', Escape: 'pause', KeyM: 'map', KeyR: 'radio', KeyV: 'camera', KeyB: 'phone',
  KeyG: 'garage', KeyJ: 'mission', KeyP: 'pause', KeyT: 'timewarp', KeyY: 'weather', KeyK: 'photo',
};

export class Input {
  constructor() {
    this.keys = new Set(); this.pressedKeys = new Set(); this.pressedActions = new Set();
    this.touchHeld = {}; this.joy = { x: 0, y: 0, active: false };
    this.lookDX = 0; this.lookDY = 0; this.wheel = 0;
    this.enabled = true; this.uiCapture = false;
    this.isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    this._bindKeyboard(); this._bindMouse(); this._bindTouch();
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (PREVENT.has(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) {
        this.pressedKeys.add(e.code);
        const a = KEY_TO_ACTION[e.code]; if (a) this.pressedActions.add(a);
      }
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    window.addEventListener('blur', () => { this.keys.clear(); this.touchHeld = {}; this.joy.x = this.joy.y = 0; this.joy.active = false; });
  }

  _bindMouse() {
    const canvas = document.getElementById('game-canvas');
    let dragging = false, lx = 0, ly = 0, pid = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button !== 0) return;
      dragging = true; pid = e.pointerId; lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pid) return;
      this.lookDX += (e.clientX - lx); this.lookDY += (e.clientY - ly); lx = e.clientX; ly = e.clientY;
    });
    const up = (e) => { if (e.pointerId === pid) { dragging = false; pid = null; } };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.wheel += Math.sign(e.deltaY); }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  _bindTouch() {
    const joyBase = document.getElementById('joy-base'), joyKnob = document.getElementById('joy-knob');
    const joyZone = document.getElementById('joy-zone');
    if (joyBase && joyKnob) {
      let pid = null; const R = 44;
      const setFromEvent = (e) => {
        const r = joyBase.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = e.clientX - cx, dy = e.clientY - cy; const len = Math.hypot(dx, dy);
        if (len > R) { dx = dx / len * R; dy = dy / len * R; }
        this.joy.x = dx / R; this.joy.y = -dy / R; this.joy.active = true;
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      };
      const end = (e) => { if (pid !== null && e.pointerId !== pid) return; pid = null; this.joy.x = 0; this.joy.y = 0; this.joy.active = false; joyKnob.style.transform = 'translate(0px, 0px)'; joyBase.classList.remove('active'); };
      const startTarget = joyZone || joyBase;
      startTarget.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.touch-btn')) return;
        e.preventDefault(); pid = e.pointerId; joyBase.classList.add('active'); setFromEvent(e);
        try { startTarget.setPointerCapture(pid); } catch (_) { }
      });
      startTarget.addEventListener('pointermove', (e) => { if (e.pointerId === pid) { e.preventDefault(); setFromEvent(e); } });
      startTarget.addEventListener('pointerup', end); startTarget.addEventListener('pointercancel', end); startTarget.addEventListener('lostpointercapture', end);
    }
    // touch look zone
    const look = document.getElementById('look-zone');
    if (look) {
      let pid = null, lx = 0, ly = 0;
      look.addEventListener('pointerdown', (e) => {
        if (pid !== null) return; pid = e.pointerId; lx = e.clientX; ly = e.clientY; e.preventDefault();
        try { look.setPointerCapture(pid); } catch (_) { }
        look.classList.add('active');
      });
      look.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pid) return;
        this.lookDX += (e.clientX - lx) * 1.35; this.lookDY += (e.clientY - ly) * 1.35; lx = e.clientX; ly = e.clientY;
      });
      const end = (e) => { if (e.pointerId !== pid) return; pid = null; look.classList.remove('active'); };
      look.addEventListener('pointerup', end); look.addEventListener('pointercancel', end);
    }
    // action buttons
    document.querySelectorAll('[data-action]').forEach(btn => {
      const action = btn.dataset.action;
      const down = (e) => {
        e.preventDefault(); e.stopPropagation();
        this.touchHeld[action] = true; this.pressedActions.add(action); btn.classList.add('pressed');
        try { btn.setPointerCapture(e.pointerId); } catch (_) { }
      };
      const up = (e) => { this.touchHeld[action] = false; btn.classList.remove('pressed'); };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
    });
  }

  held(action) {
    if (!this.enabled) return false;
    const k = this.keys, t = this.touchHeld, j = this.joy;
    switch (action) {
      case 'forward': return k.has('KeyW') || k.has('ArrowUp') || j.y > 0.22 || !!t.forward;
      case 'back': return k.has('KeyS') || k.has('ArrowDown') || j.y < -0.22 || !!t.back;
      case 'left': return k.has('KeyA') || k.has('ArrowLeft') || j.x < -0.22 || !!t.left;
      case 'right': return k.has('KeyD') || k.has('ArrowRight') || j.x > 0.22 || !!t.right;
      case 'sprint': return k.has('ShiftLeft') || k.has('ShiftRight') || !!t.sprint;
      case 'jump': return k.has('Space') || !!t.jump;
      case 'brake': return k.has('Space') || !!t.brake;
      case 'horn': return k.has('KeyH') || !!t.horn;
      default: return !!t[action];
    }
  }
  consume(action) {
    if (this.pressedActions.has(action)) { this.pressedActions.delete(action); return true; }
    return false;
  }
  keyPressed(code) {
    if (this.pressedKeys.has(code)) { this.pressedKeys.delete(code); return true; }
    return false;
  }
  peekKey(code) { return this.pressedKeys.has(code); }
  axes() { return { x: this.joy.x, y: this.joy.y }; }
  takeLook() { const d = { dx: this.lookDX, dy: this.lookDY }; this.lookDX = 0; this.lookDY = 0; return d; }
  takeWheel() { const w = this.wheel; this.wheel = 0; return w; }
  clearTransient() { this.pressedActions.clear(); this.pressedKeys.clear(); this.lookDX = 0; this.lookDY = 0; this.wheel = 0; this.touchHeld = {}; }
  endFrame() {
    this.pressedKeys.clear(); this.pressedActions.clear(); this.lookDX = 0; this.lookDY = 0; this.wheel = 0;
    // one-shot touch buttons
    for (const k of ['jump', 'interact', 'attack', 'camera']) if (this.touchHeld[k] && !this._heldTouch?.[k]) this._heldTouch = { ...(this._heldTouch || {}), [k]: true };
  }
}
