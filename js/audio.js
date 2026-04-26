window.PA = window.PA || {};

PA.Audio = {
  ctx: null,
  master: null,
  ambience: null,
  enabled: true,

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        this.enabled = false;
        return null;
      }
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  },

  resume() {
    const ctx = this.ensure();
    if (ctx && ctx.state === "suspended") ctx.resume();
  },

  tone(freq, duration = 0.12, type = "sine", volume = 0.18, bend = 1) {
    const ctx = this.ensure();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, freq * bend), ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  },

  noise(duration = 0.16, volume = 0.12, filterFreq = 900) {
    const ctx = this.ensure();
    if (!ctx) return;

    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
    source.stop(ctx.currentTime + duration + 0.01);
  },

  startAmbience() {
    const ctx = this.ensure();
    if (!ctx || this.ambience) return;

    const pad = ctx.createOscillator();
    const padGain = ctx.createGain();
    const distant = ctx.createOscillator();
    const distantGain = ctx.createGain();

    pad.type = "sine";
    pad.frequency.value = 82;
    padGain.gain.value = 0.035;

    distant.type = "triangle";
    distant.frequency.value = 164;
    distantGain.gain.value = 0.012;

    pad.connect(padGain);
    distant.connect(distantGain);
    padGain.connect(this.master);
    distantGain.connect(this.master);

    pad.start();
    distant.start();
    this.ambience = { pad, distant, padGain, distantGain };
  },

  stopAmbience() {
    if (!this.ambience) return;
    const ctx = this.ctx;
    const { pad, distant, padGain, distantGain } = this.ambience;
    if (ctx) {
      padGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      distantGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      pad.stop(ctx.currentTime + 0.45);
      distant.stop(ctx.currentTime + 0.45);
    }
    this.ambience = null;
  },

  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case "start":
        this.tone(392, 0.18, "triangle", 0.14, 1.42);
        setTimeout(() => this.tone(587, 0.22, "triangle", 0.12, 1.08), 85);
        break;
      case "page":
        this.tone(660, 0.08, "sine", 0.08, 1.18);
        break;
      case "jump":
        this.tone(280, 0.12, "square", 0.08, 1.75);
        this.noise(0.07, 0.035, 700);
        break;
      case "fish":
        this.tone(740, 0.08, "sine", 0.12, 1.3);
        setTimeout(() => this.tone(980, 0.09, "sine", 0.10, 1.12), 45);
        break;
      case "stomp":
        this.tone(180, 0.1, "sawtooth", 0.12, 0.55);
        this.noise(0.11, 0.08, 500);
        break;
      case "hurt":
        this.tone(220, 0.22, "sawtooth", 0.12, 0.48);
        this.noise(0.16, 0.08, 650);
        break;
      case "bossDown":
        this.tone(160, 0.24, "triangle", 0.16, 0.55);
        setTimeout(() => this.tone(246, 0.28, "triangle", 0.13, 1.8), 170);
        this.noise(0.36, 0.10, 420);
        break;
      case "win":
        [392, 494, 587, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, "triangle", 0.12, 1.06), i * 95));
        break;
      case "gameover":
        this.tone(196, 0.34, "triangle", 0.16, 0.5);
        break;
    }
  },
};
