/** Synthesised lab sounds (no audio files). */
export class LabAudio {
  enabled = true;
  private ctx: AudioContext | null = null;
  private pourGain: GainNode | null = null;

  private context(): AudioContext | null {
    if (!this.enabled) return null;
    this.ctx ??= new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  private tone(from: number, to: number, dur: number, gain: number, type: OscillatorType = 'sine') {
    const c = this.context();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(to, c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }
  drip() { this.tone(520 + Math.random() * 120, 1300, 0.09, 0.07); }
  click() { this.tone(900, 500, 0.05, 0.05, 'triangle'); }
  wrong() { this.tone(240, 150, 0.28, 0.09, 'triangle'); }
  success() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, f, 0.35, 0.07), i * 130)); }

  pour(on: boolean) {
    if (!on) {
      if (this.pourGain && this.ctx) this.pourGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      return;
    }
    const c = this.context();
    if (!c) return;
    if (!this.pourGain) {
      const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 700 + Math.sin(i / 190)));
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1100;
      f.Q.value = 0.9;
      this.pourGain = c.createGain();
      this.pourGain.gain.value = 0;
      src.connect(f).connect(this.pourGain).connect(c.destination);
      src.start();
    }
    this.pourGain.gain.setTargetAtTime(0.07, c.currentTime, 0.05);
  }
  dispose() { void this.ctx?.close(); this.ctx = null; this.pourGain = null; }
}
