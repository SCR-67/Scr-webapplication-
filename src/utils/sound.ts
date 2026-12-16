// Synthesized Web Audio API sound effects (zero external asset failures)
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', volume = 0.12) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio errors when autoplay is blocked
    }
  }

  click() {
    this.playTone(620, 0.05, 'triangle', 0.08);
  }

  tick() {
    this.playTone(900, 0.03, 'square', 0.05);
  }

  coin() {
    this.playTone(987.77, 0.07, 'sine', 0.14);
    setTimeout(() => this.playTone(1318.51, 0.12, 'sine', 0.14), 60);
  }

  flip() {
    this.playTone(440, 0.06, 'sine', 0.08);
  }

  match() {
    this.playTone(587.33, 0.08, 'triangle', 0.12);
    setTimeout(() => this.playTone(880, 0.14, 'triangle', 0.12), 80);
  }

  hazard() {
    this.playTone(160, 0.22, 'sawtooth', 0.12);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.14), idx * 90);
    });
  }
}

export const soundFX = new SoundEngine();
