let shared: MatchAudio | null = null;

export class MatchAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private crowd: GainNode | null = null;
  private crowdSrc: AudioBufferSourceNode | null = null;
  muted = false;

  unlock() {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC({ latencyHint: "interactive" });
      this.master = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.crowd = this.ctx.createGain();
      this.sfx.gain.value = 0.8;
      this.crowd.gain.value = 0.0;
      this.master.gain.value = 0.9;
      this.sfx.connect(this.master);
      this.crowd.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.startCrowd();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setMuted(v: boolean) {
    this.muted = v;
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(v ? 0 : 0.9, this.ctx.currentTime, 0.03);
  }

  setCrowd(level: number) {
    if (!this.crowd || !this.ctx || this.muted) return;
    const g = Math.max(0, Math.min(1, level));
    this.crowd.gain.setTargetAtTime(g * g * 0.22, this.ctx.currentTime, 0.08);
  }

  private startCrowd() {
    if (!this.ctx || !this.crowd) return;
    const seconds = 2;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let y = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      y = y * 0.96 + white * 0.04;
      data[i] = y * 0.8;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 680;
    src.connect(filter);
    filter.connect(this.crowd);
    src.start();
    this.crowdSrc = src;
  }

  private burst(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
    if (!this.ctx || !this.sfx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.sfx);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, gain: number, freq = 900) {
    if (!this.ctx || !this.sfx || this.muted) return;
    const t = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfx);
    src.start(t);
  }

  kick() {
    this.noise(0.12, 0.55, 220);
    this.burst(140, 0.09, "sine", 0.4, -70);
  }

  whistle() {
    this.burst(1850, 0.28, "square", 0.08, 180);
  }

  post() {
    this.burst(620, 0.18, "triangle", 0.2, -280);
  }

  goal() {
    this.burst(392, 0.4, "sawtooth", 0.07, 40);
    this.burst(523, 0.45, "triangle", 0.06, 20);
    this.burst(659, 0.5, "sine", 0.05, 10);
    this.noise(0.4, 0.2, 400);
  }

  net() {
    this.noise(0.18, 0.25, 500);
  }

  dispose() {
    try {
      this.crowdSrc?.stop();
    } catch {
      /* already stopped */
    }
    void this.ctx?.close();
    this.ctx = null;
  }
}

export function getAudio() {
  if (!shared) shared = new MatchAudio();
  return shared;
}

