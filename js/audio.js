class AudioManager {
  constructor() {
    this.ctx = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.initialized = true;
  }

  play(type) {
    if (!this.initialized) return;
    try {
      switch (type) {
        case 'shoot':
          this.tone(420, 0.08, 'square', 0.1);
          break;
        case 'hit':
          this.tone(180, 0.12, 'sawtooth', 0.12);
          break;
        case 'explosion':
          this.noise(0.25);
          break;
        case 'steel':
          this.tone(880, 0.04, 'square', 0.08);
          break;
        case 'start':
          this.tone(523, 0.15, 'square', 0.12);
          setTimeout(() => this.tone(659, 0.15, 'square', 0.12), 120);
          setTimeout(() => this.tone(784, 0.2, 'square', 0.12), 240);
          break;
        case 'gameover':
          this.tone(392, 0.25, 'sawtooth', 0.12);
          setTimeout(() => this.tone(294, 0.25, 'sawtooth', 0.12), 250);
          setTimeout(() => this.tone(196, 0.5, 'sawtooth', 0.12), 500);
          break;
      }
    } catch (e) {
      // Ignore audio errors
    }
  }

  tone(freq, duration, type = 'square', vol = 0.1) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  noise(duration) {
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
  }
}
