// All sound is synthesized with WebAudio — no audio files, no network.
// One job: every gobble, chime, thud and the little banjo-ish tune.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, duration, type, volume, when = 0, slideTo = null) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  // The turkey's proud gobble: three fast descending squawks.
  gobble() {
    this.tone(520, 0.09, 'sawtooth', 0.16, 0, 300);
    this.tone(460, 0.09, 'sawtooth', 0.16, 0.1, 280);
    this.tone(600, 0.14, 'sawtooth', 0.18, 0.2, 240);
  }

  jump() {
    this.tone(280, 0.16, 'square', 0.1, 0, 560);
  }

  corn() {
    this.tone(880, 0.09, 'sine', 0.16);
    this.tone(1318, 0.14, 'sine', 0.14, 0.07);
  }

  feather() {
    [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.14, i * 0.06));
  }

  thud() {
    this.tone(120, 0.22, 'sine', 0.3, 0, 55);
    this.tone(90, 0.18, 'triangle', 0.18, 0.02, 45);
  }

  alarm() {
    this.tone(740, 0.12, 'square', 0.1);
    this.tone(740, 0.12, 'square', 0.1, 0.16);
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.14, i * 0.22));
  }

  escaped() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.13));
  }

  hide() {
    this.tone(300, 0.3, 'sine', 0.1, 0, 520);
  }

  // A cheerful plucky loop: C major pentatonic, banjo-ish square wave.
  startMusic() {
    if (!this.context || this.musicTimer) return;
    const melody = [523, 0, 659, 784, 0, 659, 587, 523, 0, 440, 523, 659, 0, 784, 880, 784];
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const note = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      if (note) this.tone(note, 0.16, 'square', 0.045);
      if (this.musicStep % 4 === 0) this.tone(131, 0.3, 'triangle', 0.07);
    }, 170);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
