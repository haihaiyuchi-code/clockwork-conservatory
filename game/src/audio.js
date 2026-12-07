// audio.js — every sound is synthesised live with WebAudio; no audio files.
// A soft music-box arpeggio under the scene, plus small foley for clicks,
// pickups, the rain pump and the final bloom. Starts on the first gesture,
// as browsers require, and can be muted with the speaker button or M.

export class ConservatoryAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.scheduleMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, { type = 'sine', dur = 0.25, gain = 0.12, delay = 0, slide = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise({ dur = 0.5, gain = 0.08, delay = 0, low = 400, high = 2400 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime((low + high) / 2, t0);
    filter.frequency.exponentialRampToValueAtTime(high, t0 + dur);
    filter.Q.value = 0.7;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  }

  // A slow music-box loop in D major pentatonic; quiet enough to think over.
  scheduleMusic() {
    const scale = [293.66, 369.99, 440.0, 493.88, 587.33, 739.99, 880.0];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 3, 4, 6, 5, 4, 2];
    const tick = () => {
      if (!this.ctx) return;
      if (!this.muted) {
        const note = scale[pattern[this.musicStep % pattern.length]];
        this.tone(note, { type: 'triangle', dur: 1.4, gain: 0.035 });
        if (this.musicStep % 8 === 0) this.tone(note / 2, { type: 'sine', dur: 2.6, gain: 0.045 });
        this.musicStep++;
      }
      this.musicTimer = window.setTimeout(tick, 620);
    };
    tick();
  }

  click() { this.tone(660, { type: 'triangle', dur: 0.07, gain: 0.05 }); }
  hoverTick() { this.tone(990, { type: 'sine', dur: 0.04, gain: 0.015 }); }
  footstep() { this.noise({ dur: 0.06, gain: 0.018, low: 200, high: 700 }); }
  blip(speaker) {
    const base = speaker === 'Pell' ? 240 : 520;
    this.tone(base + Math.random() * 60, { type: 'square', dur: 0.05, gain: 0.012 });
  }
  pickup() {
    [587.33, 739.99, 880].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.35, gain: 0.07, delay: i * 0.07 }));
  }
  water() {
    this.noise({ dur: 1.5, gain: 0.09, low: 500, high: 3200 });
    [0.2, 0.5, 0.9].forEach((d) =>
      this.tone(1200 + Math.random() * 500, { dur: 0.12, gain: 0.025, delay: d, slide: -500 }));
  }
  fernChime() {
    [880, 1108.7, 1318.5, 1760].forEach((f, i) =>
      this.tone(f, { type: 'sine', dur: 0.9, gain: 0.05, delay: i * 0.11 }));
  }
  refusal() { this.tone(196, { type: 'triangle', dur: 0.22, gain: 0.05, slide: -40 }); }
  bloom() {
    [293.66, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 2.2, gain: 0.07, delay: i * 0.13 }));
    this.noise({ dur: 2.0, gain: 0.03, low: 1200, high: 5200 });
  }
}
