import { MusicTrackId } from '../game/types';

class KawaiiSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private track: MusicTrackId = 'clasica';
  private musicPlaying = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.musicPlaying) {
      this.startLoop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setTrack(track: MusicTrackId): void {
    if (this.track === track) return;
    this.track = track;
    this.stepIndex = 0;
    if (this.musicPlaying && !this.muted) {
      this.stopLoopOnly();
      this.startLoop();
    }
  }

  public startMusic(track?: MusicTrackId): void {
    if (track) this.track = track;
    this.musicPlaying = true;
    if (this.muted) return;
    this.ensureContext();
    this.stopLoopOnly();
    this.startLoop();
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    this.stopLoopOnly();
  }

  private stopLoopOnly(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startLoop(): void {
    if (typeof window === 'undefined') return;
    // Gentle music-box melodies in C major / F major pentatonic
    const clasicaNotes = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
    ];
    const alegreNotes = [
      523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 783.99,
      698.46, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 1046.5,
    ];

    const intervalMs = this.track === 'alegre' ? 320 : 440;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicPlaying) return;
      const notes = this.track === 'alegre' ? alegreNotes : clasicaNotes;
      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex++;
      if (freq > 0) {
        this.playTone(freq, 0.28, 'sine', 0.035, 0.012);
      }
    }, intervalMs);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    attack = 0.01,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe fallback
    }
  }

  public playClick(): void {
    this.playTone(660, 0.09, 'sine', 0.07, 0.005);
  }

  public playIngredient(stepIndex: number): void {
    const scale = [523.25, 587.33, 659.25, 783.99];
    const freq = scale[stepIndex % scale.length];
    this.playTone(freq, 0.14, 'triangle', 0.09, 0.008);
    this.playTone(freq * 1.5, 0.09, 'sine', 0.04, 0.01, 0.03);
  }

  public playCraftSparkle(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.18, 'sine', 0.075, 0.008, idx * 0.055);
    });
  }

  public playDeliverSuccess(isFavorite: boolean): void {
    const notes = isFavorite
      ? [659.25, 783.99, 987.77, 1046.5, 1318.5]
      : [587.33, 739.99, 880.0];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.22, 'triangle', 0.08, 0.01, idx * 0.06);
    });
  }

  public playOops(): void {
    this.playTone(310, 0.14, 'sine', 0.07, 0.008, 0);
    this.playTone(250, 0.18, 'sine', 0.06, 0.008, 0.08);
  }

  public playLevelUp(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((f, idx) => {
      this.playTone(f, 0.32, 'triangle', 0.09, 0.01, idx * 0.08);
    });
  }
}

export const soundEngine = new KawaiiSoundEngine();
