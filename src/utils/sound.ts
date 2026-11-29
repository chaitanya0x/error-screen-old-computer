type SoundEffect = 'tick' | 'open' | 'error' | 'unlock' | 'home';

class RetroAudioEngine {
  private enabled = false;
  private ctx: AudioContext | null = null;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next && this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {});
    } else if (next) {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      this.play('open');
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public play(effect: SoundEffect): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    try {
      const now = ctx.currentTime;
      if (effect === 'tick') {
        this.tone(ctx, 640, 'square', now, 0.025, 0.025);
      } else if (effect === 'open') {
        this.tone(ctx, 440, 'triangle', now, 0.04, 0.035);
        this.tone(ctx, 660, 'triangle', now + 0.04, 0.05, 0.035);
      } else if (effect === 'error') {
        this.tone(ctx, 210, 'square', now, 0.09, 0.03);
        this.tone(ctx, 165, 'square', now + 0.09, 0.11, 0.03);
      } else if (effect === 'unlock') {
        this.tone(ctx, 523.25, 'triangle', now, 0.07, 0.04);
        this.tone(ctx, 659.25, 'triangle', now + 0.07, 0.07, 0.04);
        this.tone(ctx, 783.99, 'triangle', now + 0.14, 0.12, 0.04);
      } else if (effect === 'home') {
        this.tone(ctx, 520, 'sine', now, 0.05, 0.035);
        this.tone(ctx, 780, 'sine', now + 0.05, 0.08, 0.035);
      }
    } catch {
      // Ignore audio errors in restricted environments
    }
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const retroAudio = new RetroAudioEngine();
