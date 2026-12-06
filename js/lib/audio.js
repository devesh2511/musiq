// Generated lo-fi beat (Web Audio API). Original pattern, no samples, no files.
// Tempo and key vary per song via `seed`, so prev/next feel different.

const KEY = 'musiq:muted';

export function isMutedStored() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}
export function storeMuted(muted) {
  try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* private mode */ }
}

// Minor-key lo-fi progression (i – VI – III – VII), as semitone offsets from the root.
const PROGRESSION = [
  [0, 3, 7, 10],     // i7
  [-4, 0, 3, 7],     // VImaj7
  [3, 7, 10, 14],    // IIImaj7
  [-2, 2, 5, 9],     // VII6
];
const KICK  = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
const SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const BASS  = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];

const midiToHz = m => 440 * 2 ** ((m - 69) / 12);

export class BeatEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bus = null;
    this.timer = null;
    this._muted = isMutedStored();
    this.bpm = 84;
    this.root = 57; // A3
  }

  get muted() { return this._muted; }
  get running() { return this.timer !== null; }

  setMuted(muted) {
    this._muted = muted;
    storeMuted(muted);
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.6, t, 0.04);
    }
  }

  _ensureContext() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    const tone = this.ctx.createBiquadFilter();
    tone.type = 'lowpass'; tone.frequency.value = 7800;
    this.master = this.ctx.createGain();
    this.master.gain.value = this._muted ? 0 : 0.6;
    this.out = comp;
    this.master.connect(tone).connect(comp).connect(this.ctx.destination);
    this.noise = this._noiseBuffer(1.5);
    this.crackle = this._crackleBuffer(4);
  }

  start(seed = 0) {
    this.stop();
    this._ensureContext();
    if (!this.ctx) return;
    this.ctx.resume?.().catch(() => {});
    this.bpm = 80 + (seed % 11);
    this.root = 55 + (seed % 7);
    this.bus = this.ctx.createGain();
    this.bus.gain.value = 0;
    this.bus.gain.setTargetAtTime(1, this.ctx.currentTime, 0.08);
    this.bus.connect(this.master);
    this._startCrackle();
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.timer = setInterval(() => this._schedule(), 25);
    this._schedule();
  }

  // A soft tick for record scrubbing (one per lyric line). Goes straight to the
  // master, so it works while the beat is paused. Silent when muted.
  tick() {
    if (this._muted) return;
    this._ensureContext();
    if (!this.ctx) return;
    this.ctx.resume?.().catch(() => {});
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1500, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.025);
    this._env(g, t, 0.08, 0.002, 0.03);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + 0.05);
  }

  stop() {
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    if (this.bus && this.ctx) {
      const bus = this.bus;
      const t = this.ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(0, t, 0.05);
      setTimeout(() => bus.disconnect(), 400);
      this.bus = null;
    }
    if (this.crackleSrc) { try { this.crackleSrc.stop(); } catch { /* already stopped */ } this.crackleSrc = null; }
  }

  _schedule() {
    const sixteenth = 60 / this.bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.15) {
      const s = this.step % 16;
      const bar = Math.floor(this.step / 16) % PROGRESSION.length;
      const swing = s % 2 === 1 ? sixteenth * 0.18 : 0;
      const t = this.nextTime + swing;
      if (KICK[s]) this._kick(t);
      if (SNARE[s]) this._snare(t);
      if (s % 2 === 0) this._hat(t, s % 4 === 0 ? 0.08 : 0.05);
      else if (Math.random() < 0.18) this._hat(t, 0.025);
      if (s === 0) this._chord(t, PROGRESSION[bar], sixteenth * 16);
      if (BASS[s]) this._bass(t, PROGRESSION[bar][0], sixteenth * (s === 0 ? 6 : 4));
      this.nextTime += sixteenth;
      this.step++;
    }
  }

  _env(gainNode, t, peak, attack, decay) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(peak, t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  _kick(t) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    this._env(g, t, 0.7, 0.004, 0.42);
    o.connect(g).connect(this.bus);
    o.start(t); o.stop(t + 0.5);
  }

  _snare(t) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.8;
    const g = this.ctx.createGain();
    this._env(g, t, 0.32, 0.003, 0.2);
    src.connect(bp).connect(g).connect(this.bus);
    src.start(t); src.stop(t + 0.3);
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle'; body.frequency.setValueAtTime(190, t);
    this._env(bg, t, 0.12, 0.002, 0.1);
    body.connect(bg).connect(this.bus);
    body.start(t); body.stop(t + 0.15);
  }

  _hat(t, level) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 7200;
    const g = this.ctx.createGain();
    this._env(g, t, level, 0.002, 0.045);
    src.connect(hp).connect(g).connect(this.bus);
    src.start(t, Math.random()); src.stop(t + 0.08);
  }

  _chord(t, intervals, length) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.35);
    g.gain.setTargetAtTime(0.0001, t + length - 0.25, 0.18);
    lp.connect(g).connect(this.bus);
    for (const iv of intervals) {
      for (const [type, detune] of [['triangle', -6], ['sine', 7]]) {
        const o = this.ctx.createOscillator();
        o.type = type;
        o.frequency.value = midiToHz(this.root + iv);
        o.detune.value = detune;
        o.connect(lp);
        o.start(t); o.stop(t + length + 0.6);
      }
    }
  }

  _bass(t, iv, length) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.value = midiToHz(this.root + iv - 24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.34, t + 0.02);
    g.gain.setTargetAtTime(0.0001, t + length * 0.8, 0.08);
    o.connect(g).connect(this.bus);
    o.start(t); o.stop(t + length + 0.4);
  }

  _startCrackle() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.crackle; src.loop = true;
    const g = this.ctx.createGain(); g.gain.value = 0.05;
    src.connect(g).connect(this.bus);
    src.start();
    this.crackleSrc = src;
  }

  _noiseBuffer(seconds) {
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  _crackleBuffer(seconds) {
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.02;                       // faint hiss
      if (Math.random() < 0.0004) d[i] = (Math.random() * 2 - 1) * 0.9; // dust pops
    }
    return buf;
  }
}
