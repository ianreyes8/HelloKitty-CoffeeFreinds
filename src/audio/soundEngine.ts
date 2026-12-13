import { MusicTrackId } from '../game/types';
import {
  BassTimbre,
  ChordStyle,
  DrumHit,
  LeadTimbre,
  midiToFreq,
  TRACK_ARRANGEMENTS,
} from './tracks';

class KawaiiSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private rainNoiseBuffer: AudioBuffer | null = null;

  private rainRumbleSource: AudioBufferSourceNode | null = null;
  private rainPatterSource: AudioBufferSourceNode | null = null;
  private rainLfo: OscillatorNode | null = null;
  private rainGain: GainNode | null = null;

  private muted = false;
  private musicVolume = 0.85;
  private sfxVolume = 0.9;
  private backgroundSuspended = false;
  private schedulerTimer: number | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;
  private track: MusicTrackId = 'clasica';
  private previewTrackId: MusicTrackId | null = null;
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
        const ctx = new AudioCtx();
        this.ctx = ctx;
        this.setupMasterChain(ctx);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createRoomImpulse(ctx: AudioContext, seconds = 1.55): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Exponential decay with soft early diffusion and warm wooden damping
        const envelope = Math.pow(1 - t, 2.6) * (i < sampleRate * 0.02 ? i / (sampleRate * 0.02) : 1);
        const white = Math.random() * 2 - 1;
        // Single-pole lowpass progressively warms the reverb tail
        const cutoff = 0.34 * (1 - t * 0.72) + 0.06;
        lp += cutoff * (white - lp);
        data[i] = lp * envelope * 0.62;
      }
    }
    return impulse;
  }

  private setupMasterChain(ctx: AudioContext): void {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(20, ctx.currentTime);
    compressor.ratio.setValueAtTime(3.2, ctx.currentTime);
    compressor.attack.setValueAtTime(0.008, ctx.currentTime);
    compressor.release.setValueAtTime(0.22, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.94, ctx.currentTime);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Dedicated music & SFX buses so volumes can be tuned independently
    const musicBus = ctx.createGain();
    musicBus.gain.setValueAtTime(0.88 * this.musicVolume, ctx.currentTime);
    musicBus.connect(compressor);
    this.musicBus = musicBus;

    const sfxBus = ctx.createGain();
    sfxBus.gain.setValueAtTime(this.sfxVolume, ctx.currentTime);
    sfxBus.connect(masterGain);
    this.sfxBus = sfxBus;

    // Genuine Stereo Warm Wooden Jazz-Club Room Convolver
    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(0.42, ctx.currentTime);

    const convolver = ctx.createConvolver();
    convolver.buffer = this.createRoomImpulse(ctx, 1.55);

    const roomTone = ctx.createBiquadFilter();
    roomTone.type = 'lowpass';
    roomTone.frequency.setValueAtTime(2600, ctx.currentTime);

    reverbSend.connect(convolver);
    convolver.connect(roomTone);
    roomTone.connect(musicBus);
    this.reverbSend = reverbSend;

    // Precompute 1s white-noise buffer for brushes/breath/hammers
    const sampleRate = ctx.sampleRate;
    const whiteBuf = ctx.createBuffer(1, sampleRate, sampleRate);
    const whiteData = whiteBuf.getChannelData(0);
    for (let i = 0; i < sampleRate; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = whiteBuf;

    // Precompute 4s warm pink-noise buffer for organic rain outside the café window
    const rainLength = sampleRate * 4;
    const pinkBuf = ctx.createBuffer(1, rainLength, sampleRate);
    const pinkData = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < rainLength; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    this.rainNoiseBuffer = pinkBuf;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopLoopOnly();
      this.stopRainAmbience();
      if (this.musicBus && this.ctx) {
        this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
      }
    } else {
      if (this.ctx && this.musicBus) {
        if (this.ctx.state === 'suspended' && (this.musicPlaying || this.previewTrackId)) {
          void this.ctx.resume().catch(() => {});
        }
        this.musicBus.gain.setTargetAtTime(0.88 * this.musicVolume, this.ctx.currentTime, 0.04);
      }
      if ((this.musicPlaying || this.previewTrackId) && !this.backgroundSuspended) {
        this.ensureContext();
        this.startScheduler();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolumes(musicVol: number, sfxVol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    if (this.ctx) {
      if (this.musicBus && !this.muted) {
        this.musicBus.gain.setTargetAtTime(0.88 * this.musicVolume, this.ctx.currentTime, 0.04);
      }
      if (this.sfxBus) {
        this.sfxBus.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
      }
    }
  }

  public suspendForBackground(): void {
    this.backgroundSuspended = true;
    this.stopLoopOnly();
    this.stopRainAmbience();
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {});
    }
  }

  public resumeFromBackground(): void {
    if (!this.backgroundSuspended) return;
    this.backgroundSuspended = false;
    if (this.muted) return;
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (this.musicPlaying || this.previewTrackId) {
      this.ensureContext();
      this.startScheduler();
    }
  }

  public setTrack(track: MusicTrackId): void {
    if (this.track === track) return;
    this.track = track;
    if (!this.previewTrackId) {
      this.stepIndex = 0;
      if (this.musicPlaying && !this.muted && !this.backgroundSuspended) {
        this.stopLoopOnly();
        this.startScheduler();
      } else {
        this.syncRainAmbience();
      }
    }
  }

  public startMusic(track?: MusicTrackId): void {
    if (track) this.track = track;
    this.previewTrackId = null;
    this.musicPlaying = true;
    if (this.muted || this.backgroundSuspended) return;
    const ctx = this.ensureContext();
    if (ctx && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(0.88 * this.musicVolume, ctx.currentTime, 0.05);
    }
    this.stopLoopOnly();
    this.startScheduler();
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    this.previewTrackId = null;
    this.stopLoopOnly();
    this.stopRainAmbience();
  }

  public startPreview(track: MusicTrackId): void {
    this.previewTrackId = track;
    this.stepIndex = 0;
    if (this.muted || this.backgroundSuspended) return;
    const ctx = this.ensureContext();
    if (ctx && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(0.88 * this.musicVolume, ctx.currentTime, 0.04);
    }
    this.stopLoopOnly();
    this.startScheduler();
  }

  public stopPreview(): void {
    if (!this.previewTrackId) return;
    this.previewTrackId = null;
    this.stepIndex = 0;
    this.stopLoopOnly();
    if (this.musicPlaying && !this.muted) {
      this.startScheduler();
    } else {
      this.stopRainAmbience();
    }
  }

  public getPreviewTrack(): MusicTrackId | null {
    return this.previewTrackId;
  }

  private stopLoopOnly(): void {
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private getActiveArrangement() {
    const activeId = this.previewTrackId ?? this.track;
    return TRACK_ARRANGEMENTS[activeId] ?? TRACK_ARRANGEMENTS.clasica;
  }

  private syncRainAmbience(): void {
    const arr = this.getActiveArrangement();
    const shouldPlayRain =
      !this.muted &&
      (this.musicPlaying || Boolean(this.previewTrackId)) &&
      arr.ambient === 'rain';

    if (shouldPlayRain) {
      this.startRainAmbience();
    } else {
      this.stopRainAmbience();
    }
  }

  private startRainAmbience(): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !this.rainNoiseBuffer) return;
    if (this.rainRumbleSource) return;

    try {
      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      rainGain.gain.linearRampToValueAtTime(0.036, ctx.currentTime + 0.9);
      rainGain.connect(bus);

      // Layer 1: Warm low muffled rain outside café glass
      const rumble = ctx.createBufferSource();
      rumble.buffer = this.rainNoiseBuffer;
      rumble.loop = true;
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(420, ctx.currentTime);
      rumble.connect(rumbleFilter);
      rumbleFilter.connect(rainGain);

      // Layer 2: Gentle mid-band rain patter (offset loop start for stereo/organic texture)
      const patter = ctx.createBufferSource();
      patter.buffer = this.rainNoiseBuffer;
      patter.loop = true;
      const patterHp = ctx.createBiquadFilter();
      patterHp.type = 'highpass';
      patterHp.frequency.setValueAtTime(650, ctx.currentTime);
      const patterLp = ctx.createBiquadFilter();
      patterLp.type = 'lowpass';
      patterLp.frequency.setValueAtTime(1650, ctx.currentTime);
      const patterGain = ctx.createGain();
      patterGain.gain.setValueAtTime(0.45, ctx.currentTime);
      patter.connect(patterHp);
      patterHp.connect(patterLp);
      patterLp.connect(patterGain);
      patterGain.connect(rainGain);

      // Organic slow weather swell
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.008, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(rainGain.gain);

      rumble.start(0);
      patter.start(0, 1.37);
      lfo.start();

      this.rainRumbleSource = rumble;
      this.rainPatterSource = patter;
      this.rainLfo = lfo;
      this.rainGain = rainGain;
    } catch {
      // Safe fallback
    }
  }

  private stopRainAmbience(): void {
    const ctx = this.ctx;
    if (this.rainGain && ctx) {
      try {
        this.rainGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      } catch {
        // Ignore
      }
    }
    const oldRumble = this.rainRumbleSource;
    const oldPatter = this.rainPatterSource;
    const oldLfo = this.rainLfo;
    this.rainRumbleSource = null;
    this.rainPatterSource = null;
    this.rainLfo = null;
    this.rainGain = null;

    if (oldRumble || oldPatter || oldLfo) {
      const stopAt = ctx ? ctx.currentTime + 0.25 : 0;
      try {
        oldRumble?.stop(stopAt);
        oldPatter?.stop(stopAt);
        oldLfo?.stop(stopAt);
      } catch {
        // Already stopped
      }
    }
  }

  private startScheduler(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.syncRainAmbience();
    this.nextStepTime = ctx.currentTime + 0.05;
    const scheduleAheadTime = 0.14;

    const tick = () => {
      if (this.muted || (!this.musicPlaying && !this.previewTrackId)) return;
      const activeCtx = this.ensureContext();
      if (!activeCtx) return;

      const arr = this.getActiveArrangement();
      const baseStepSec = 60 / arr.bpm / arr.stepsPerBeat;

      if (this.nextStepTime < activeCtx.currentTime - 0.3) {
        this.nextStepTime = activeCtx.currentTime + 0.03;
      }

      while (this.nextStepTime < activeCtx.currentTime + scheduleAheadTime) {
        const idx = this.stepIndex % arr.totalSteps;
        const step = arr.steps[idx];
        const swingOffset =
          idx % 2 === 1 && arr.swing > 0 ? baseStepSec * arr.swing : 0;
        const baseWhen = this.nextStepTime + swingOffset;
        const humanJitter = () =>
          arr.humanize ? (Math.random() - 0.5) * 0.012 : 0;
        const humanVel = () =>
          arr.humanize ? 0.9 + Math.random() * 0.2 : 1;

        if (step.chord && step.chord.length > 0) {
          const chordDur = (step.chordSteps ?? 4) * baseStepSec * 0.96;
          this.scheduleChord(
            step.chord.map(midiToFreq),
            chordDur,
            arr.chordStyle ?? 'pad',
            Math.max(activeCtx.currentTime, baseWhen + humanJitter()),
            humanVel(),
          );
        }

        if (typeof step.bass === 'number') {
          const bassDur = (step.bassSteps ?? 2) * baseStepSec * 0.92;
          this.scheduleBassNote(
            midiToFreq(step.bass),
            bassDur,
            arr.bassTimbre,
            Math.max(activeCtx.currentTime, baseWhen + humanJitter() * 0.5),
            humanVel(),
          );
        }

        if (typeof step.arp === 'number') {
          this.scheduleArpNote(
            midiToFreq(step.arp),
            baseStepSec * 1.45,
            arr.chordStyle === 'piano_comp',
            Math.max(activeCtx.currentTime, baseWhen + humanJitter()),
          );
        }

        if (typeof step.lead === 'number') {
          const leadDur = (step.leadSteps ?? 2) * baseStepSec * 0.98;
          this.scheduleLeadNote(
            midiToFreq(step.lead),
            leadDur,
            arr.leadTimbre,
            Math.max(activeCtx.currentTime, baseWhen + humanJitter()),
            humanVel(),
          );
        }

        if (step.drums) {
          for (const hit of step.drums) {
            this.scheduleDrum(
              hit,
              Math.max(activeCtx.currentTime, baseWhen + humanJitter() * 0.6),
              humanVel(),
            );
          }
        }

        this.nextStepTime += baseStepSec;
        this.stepIndex = (this.stepIndex + 1) % arr.totalSteps;
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 25);
  }

  private scheduleLeadNote(
    freq: number,
    duration: number,
    timbre: LeadTimbre,
    when: number,
    vel = 1,
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    if (timbre === 'acoustic_piano') {
      // Singing right-hand grand piano melody clearly leading the jazz trio
      this.schedulePianoNote(freq, duration * 1.65, when, 0.068 * vel, true);
      return;
    }

    if (timbre === 'jazz_horn') {
      // Smoky, breathy muted tenor sax / flügelhorn with formant warmth & pitch scoop
      const chestFormant = ctx.createBiquadFilter();
      chestFormant.type = 'lowpass';
      chestFormant.Q.setValueAtTime(1.1, when);
      chestFormant.frequency.setValueAtTime(520, when);
      chestFormant.frequency.linearRampToValueAtTime(1320, when + 0.085);
      chestFormant.frequency.exponentialRampToValueAtTime(840, when + duration);

      const throatFormant = ctx.createBiquadFilter();
      throatFormant.type = 'peaking';
      throatFormant.frequency.setValueAtTime(1050, when);
      throatFormant.Q.setValueAtTime(2.2, when);
      throatFormant.gain.setValueAtTime(4.5, when);

      const env = ctx.createGain();
      const peak = 0.056 * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.075);
      env.gain.exponentialRampToValueAtTime(peak * 0.72, when + duration * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.14);

      const reedOsc = ctx.createOscillator();
      reedOsc.type = 'sawtooth';
      // Expressive crooner/horn scoop (-30 cents -> 0 over 55ms)
      reedOsc.frequency.setValueAtTime(freq * 0.982, when);
      reedOsc.frequency.exponentialRampToValueAtTime(freq, when + 0.055);

      const warmBody = ctx.createOscillator();
      warmBody.type = 'sine';
      warmBody.frequency.setValueAtTime(freq * 0.982, when);
      warmBody.frequency.exponentialRampToValueAtTime(freq, when + 0.055);

      const reedMix = ctx.createGain();
      reedMix.gain.setValueAtTime(0.24, when);

      // Late, subtle human vibrato (blooms only after 220ms on sustained notes)
      const vibrato = ctx.createOscillator();
      vibrato.type = 'sine';
      vibrato.frequency.setValueAtTime(4.7, when);
      const vibDepth = ctx.createGain();
      vibDepth.gain.setValueAtTime(0, when);
      if (duration > 0.45) {
        vibDepth.gain.setValueAtTime(0, when + 0.22);
        vibDepth.gain.linearRampToValueAtTime(5.5, when + Math.min(0.55, duration * 0.75));
      }
      vibrato.connect(vibDepth);
      vibDepth.connect(reedOsc.detune);
      vibDepth.connect(warmBody.detune);

      // Soft warm air/breath attack
      if (this.noiseBuffer) {
        const breath = ctx.createBufferSource();
        breath.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1150, when);
        bp.Q.setValueAtTime(1.4, when);
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, when);
        bg.gain.linearRampToValueAtTime(0.011 * vel, when + 0.025);
        bg.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
        breath.connect(bp);
        bp.connect(bg);
        bg.connect(bus);
        breath.start(when);
        breath.stop(when + 0.12);
      }

      reedOsc.connect(reedMix);
      reedMix.connect(chestFormant);
      warmBody.connect(chestFormant);
      chestFormant.connect(throatFormant);
      throatFormant.connect(env);
      env.connect(bus);
      if (this.reverbSend) {
        const rev = ctx.createGain();
        rev.gain.setValueAtTime(0.75, when);
        env.connect(rev);
        rev.connect(this.reverbSend);
      }

      reedOsc.start(when);
      warmBody.start(when);
      vibrato.start(when);
      reedOsc.stop(when + duration + 0.16);
      warmBody.stop(when + duration + 0.16);
      vibrato.stop(when + duration + 0.16);
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      timbre === 'synth_bell' ? 4200 : timbre === 'music_box' ? 3600 : 2800,
      when,
    );
    filter.frequency.exponentialRampToValueAtTime(1400, when + duration);

    const env = ctx.createGain();
    const peak = (timbre === 'synth_bell' ? 0.072 : 0.068) * vel;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.012);
    env.gain.exponentialRampToValueAtTime(peak * 0.45, when + duration * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.06);

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = timbre === 'music_box' ? 'sine' : 'triangle';
    oscB.type = timbre === 'synth_bell' ? 'triangle' : 'sine';
    oscA.frequency.setValueAtTime(freq, when);
    oscB.frequency.setValueAtTime(
      timbre === 'music_box' ? freq * 2 : freq,
      when,
    );
    oscA.detune.setValueAtTime(-5, when);
    oscB.detune.setValueAtTime(5, when);

    const oscBGain = ctx.createGain();
    oscBGain.gain.setValueAtTime(timbre === 'music_box' ? 0.25 : 0.75, when);

    oscA.connect(filter);
    oscB.connect(oscBGain);
    oscBGain.connect(filter);
    filter.connect(env);
    env.connect(bus);
    if (this.reverbSend) {
      env.connect(this.reverbSend);
    }

    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + duration + 0.08);
    oscB.stop(when + duration + 0.08);
  }

  private schedulePianoNote(
    freq: number,
    duration: number,
    when: number,
    peakGain: number,
    isLead = false,
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    // Acoustic felt-hammer damper curve: warm strike brightness tapering into rich wooden sustain
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const brightPeak = isLead ? Math.min(3400, freq * 6.2) : Math.min(2400, freq * 4.8);
    filter.frequency.setValueAtTime(brightPeak, when);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(380, freq * (isLead ? 1.65 : 1.3)),
      when + duration * 0.92,
    );

    // Grand piano wooden soundboard warmth
    const soundboard = ctx.createBiquadFilter();
    soundboard.type = 'peaking';
    soundboard.frequency.setValueAtTime(270, when);
    soundboard.Q.setValueAtTime(1.2, when);
    soundboard.gain.setValueAtTime(isLead ? 2.8 : 2.0, when);

    const env = ctx.createGain();
    const tail = isLead ? 0.28 : 0.2;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peakGain, when + 0.005);
    env.gain.exponentialRampToValueAtTime(
      peakGain * (isLead ? 0.5 : 0.4),
      when + Math.min(0.3, duration * 0.45),
    );
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + tail);

    // 1st harmonic trichord unison pair (gentle acoustic string chorus)
    const p1 = ctx.createOscillator();
    p1.type = 'triangle';
    p1.frequency.setValueAtTime(freq, when);
    p1.detune.setValueAtTime(-1.5, when);

    const p1b = ctx.createOscillator();
    p1b.type = 'sine';
    p1b.frequency.setValueAtTime(freq * 1.0005, when);
    const p1bGain = ctx.createGain();
    p1bGain.gain.setValueAtTime(isLead ? 0.48 : 0.34, when);

    // 2nd & 3rd slightly stretched piano string partials
    const p2 = ctx.createOscillator();
    p2.type = 'sine';
    p2.frequency.setValueAtTime(freq * 2.0012, when);
    const p2Gain = ctx.createGain();
    p2Gain.gain.setValueAtTime(isLead ? 0.3 : 0.22, when);
    p2Gain.gain.exponentialRampToValueAtTime(0.02, when + Math.min(0.45, duration));

    const p3 = ctx.createOscillator();
    p3.type = 'sine';
    p3.frequency.setValueAtTime(freq * 3.0045, when);
    const p3Gain = ctx.createGain();
    p3Gain.gain.setValueAtTime(isLead ? 0.11 : 0.075, when);
    p3Gain.gain.exponentialRampToValueAtTime(0.004, when + 0.18);

    // Subtle soft felt hammer thump
    if (this.noiseBuffer) {
      const hammer = ctx.createBufferSource();
      hammer.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, when);
      bp.Q.setValueAtTime(1.4, when);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, when);
      hg.gain.linearRampToValueAtTime(peakGain * 0.26, when + 0.002);
      hg.gain.exponentialRampToValueAtTime(0.0001, when + 0.024);
      hammer.connect(bp);
      bp.connect(hg);
      hg.connect(bus);
      hammer.start(when);
      hammer.stop(when + 0.032);
    }

    p1.connect(filter);
    p1b.connect(p1bGain);
    p1bGain.connect(filter);
    p2.connect(p2Gain);
    p2Gain.connect(filter);
    p3.connect(p3Gain);
    p3Gain.connect(filter);
    filter.connect(soundboard);
    soundboard.connect(env);
    env.connect(bus);
    if (this.reverbSend) {
      const send = ctx.createGain();
      send.gain.setValueAtTime(isLead ? 0.62 : 0.48, when);
      env.connect(send);
      send.connect(this.reverbSend);
    }

    const stopAt = when + duration + tail + 0.04;
    p1.start(when);
    p1b.start(when);
    p2.start(when);
    p3.start(when);
    p1.stop(stopAt);
    p1b.stop(stopAt);
    p2.stop(stopAt);
    p3.stop(stopAt);
  }

  private scheduleChord(
    freqs: number[],
    duration: number,
    style: ChordStyle,
    when: number,
    vel = 1,
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    if (style === 'piano_comp') {
      // Slightly rolled Bill Evans-style jazz chord voicing
      freqs.forEach((f, idx) => {
        const rollOffset = idx * 0.015;
        const notePeak = (idx === 0 ? 0.028 : 0.021) * vel;
        this.schedulePianoNote(f, duration * 1.15, when + rollOffset, notePeak);
      });
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, when);
    filter.frequency.exponentialRampToValueAtTime(750, when + duration);

    const env = ctx.createGain();
    const perVoiceGain = 0.022 * vel;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(perVoiceGain, when + 0.03);
    env.gain.exponentialRampToValueAtTime(perVoiceGain * 0.55, when + duration * 0.5);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.08);

    filter.connect(env);
    env.connect(bus);
    if (this.reverbSend) {
      const sendGain = ctx.createGain();
      sendGain.gain.setValueAtTime(0.4, when);
      env.connect(sendGain);
      sendGain.connect(this.reverbSend);
    }

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(filter);
      osc.start(when);
      osc.stop(when + duration + 0.1);
    }
  }

  private scheduleArpNote(
    freq: number,
    duration: number,
    acousticPiano: boolean,
    when: number,
  ): void {
    if (acousticPiano) {
      this.schedulePianoNote(freq, duration * 1.8, when, 0.022);
      return;
    }

    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);

    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(0.026, when + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(env);

    env.connect(bus);
    if (this.reverbSend) {
      env.connect(this.reverbSend);
    }

    osc.start(when);
    osc.stop(when + duration + 0.03);
  }

  private scheduleBassNote(
    freq: number,
    duration: number,
    timbre: BassTimbre,
    when: number,
    vel = 1,
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    if (timbre === 'upright_bass') {
      // Warm acoustic wooden double bass (contrabajo): resonant body + gut string pluck
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.15, when);
      filter.frequency.setValueAtTime(720, when);
      filter.frequency.exponentialRampToValueAtTime(190, when + Math.min(0.52, duration));

      const bodyPeak = ctx.createBiquadFilter();
      bodyPeak.type = 'peaking';
      bodyPeak.frequency.setValueAtTime(118, when);
      bodyPeak.Q.setValueAtTime(1.7, when);
      bodyPeak.gain.setValueAtTime(3.8, when);

      const env = ctx.createGain();
      const peak = 0.175 * vel;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.015);
      env.gain.exponentialRampToValueAtTime(peak * 0.58, when + duration * 0.5);
      env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.16);

      const fund = ctx.createOscillator();
      fund.type = 'sine';
      // Subtle fretless finger intonation scoop
      fund.frequency.setValueAtTime(freq * 0.99, when);
      fund.frequency.exponentialRampToValueAtTime(freq, when + 0.025);

      const woodBody = ctx.createOscillator();
      woodBody.type = 'triangle';
      woodBody.frequency.setValueAtTime(freq * 0.99, when);
      woodBody.frequency.exponentialRampToValueAtTime(freq, when + 0.025);

      const woodGain = ctx.createGain();
      woodGain.gain.setValueAtTime(0.5, when);

      // Soft finger-on-fingerboard gut pluck transient
      if (this.noiseBuffer) {
        const pluck = ctx.createBufferSource();
        pluck.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(290, when);
        lp.Q.setValueAtTime(1.2, when);
        const pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, when);
        pg.gain.linearRampToValueAtTime(0.036 * vel, when + 0.003);
        pg.gain.exponentialRampToValueAtTime(0.0001, when + 0.03);
        pluck.connect(lp);
        lp.connect(pg);
        pg.connect(bus);
        pluck.start(when);
        pluck.stop(when + 0.038);
      }

      fund.connect(filter);
      woodBody.connect(woodGain);
      woodGain.connect(filter);
      filter.connect(bodyPeak);
      bodyPeak.connect(env);
      env.connect(bus);
      if (this.reverbSend) {
        const bassRev = ctx.createGain();
        bassRev.gain.setValueAtTime(0.22, when);
        env.connect(bassRev);
        bassRev.connect(this.reverbSend);
      }

      fund.start(when);
      woodBody.start(when);
      fund.stop(when + duration + 0.18);
      woodBody.stop(when + duration + 0.18);
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      timbre === 'pluck_bass' ? 920 : 540,
      when,
    );
    filter.frequency.exponentialRampToValueAtTime(240, when + duration);

    const env = ctx.createGain();
    const peak = (timbre === 'pluck_bass' ? 0.12 : 0.11) * vel;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.015);
    env.gain.exponentialRampToValueAtTime(peak * 0.6, when + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.04);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, when);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, when);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.45, when);

    sub.connect(filter);
    body.connect(bodyGain);
    bodyGain.connect(filter);
    filter.connect(env);
    env.connect(bus);

    sub.start(when);
    body.start(when);
    sub.stop(when + duration + 0.06);
    body.stop(when + duration + 0.06);
  }

  private scheduleDrum(hit: DrumHit, when: number, vel = 1): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    if (hit === 'kick') {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(98, when);
      osc.frequency.exponentialRampToValueAtTime(42, when + 0.12);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.095 * vel, when + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.15);

      osc.connect(env);
      env.connect(bus);
      osc.start(when);
      osc.stop(when + 0.17);
      return;
    }

    if (hit === 'ride') {
      // Warm dark Turkish jazz ride cymbal (wood-tip ping + dark bronze wash)
      const partials = [1480, 2120, 2890, 3680];
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3200, when);
      bp.Q.setValueAtTime(0.7, when);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.0085 * vel, when + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.28);

      bp.connect(env);
      env.connect(bus);
      if (this.reverbSend) env.connect(this.reverbSend);

      for (const f of partials) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, when);
        osc.connect(bp);
        osc.start(when);
        osc.stop(when + 0.3);
      }

      if (this.noiseBuffer) {
        const stick = ctx.createBufferSource();
        stick.buffer = this.noiseBuffer;
        const stickBp = ctx.createBiquadFilter();
        stickBp.type = 'bandpass';
        stickBp.frequency.setValueAtTime(4600, when);
        stickBp.Q.setValueAtTime(1.6, when);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, when);
        sg.gain.linearRampToValueAtTime(0.011 * vel, when + 0.002);
        sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.095);
        stick.connect(stickBp);
        stickBp.connect(sg);
        sg.connect(bus);
        stick.start(when);
        stick.stop(when + 0.11);
      }
      return;
    }

    if (hit === 'rim') {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, when);
      osc.frequency.exponentialRampToValueAtTime(380, when + 0.035);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.032 * vel, when + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);

      osc.connect(env);
      env.connect(bus);
      osc.start(when);
      osc.stop(when + 0.055);
      return;
    }

    if (hit === 'chime') {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1567.98, when);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.022 * vel, when + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.45);

      osc.connect(env);
      env.connect(bus);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(when);
      osc.stop(when + 0.48);
      return;
    }

    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    if (hit === 'brush_snare') {
      // Silky circular wire brush sweep across snare drum head
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1350, when);
      filter.frequency.linearRampToValueAtTime(2350, when + 0.14);
      filter.Q.setValueAtTime(0.85, when);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.017 * vel, when + 0.055);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.25);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);
      if (this.reverbSend) {
        const bRev = ctx.createGain();
        bRev.gain.setValueAtTime(0.35, when);
        env.connect(bRev);
        bRev.connect(this.reverbSend);
      }
      noise.start(when);
      noise.stop(when + 0.27);
    } else if (hit === 'snare') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, when);
      filter.Q.setValueAtTime(1.1, when);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.052 * vel, when + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);
      noise.start(when);
      noise.stop(when + 0.13);
    } else {
      // soft brushed hi-hat
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(6500, when);

      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.022 * vel, when + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);
      noise.start(when);
      noise.stop(when + 0.055);
    }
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
      gain.connect(this.sfxBus ?? this.masterGain ?? ctx.destination);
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
