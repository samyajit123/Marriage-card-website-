// Soft instrumental Indian wedding flute / shehnai melody over a gentle tanpura drone
// Pure Web Audio API synthesis — zero external MP3 dependencies, starts cleanly on user tap.

class AmbientWeddingAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private melodyTimer: number | null = null;
  private isPlaying = false;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public start(): void {
    if (this.isPlaying || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.1, now + 1.5);
    master.connect(this.ctx.destination);
    this.masterGain = master;

    // Gentle Carnatic tanpura drone (D3 - A3 - D4)
    const droneFreqs = [146.83, 220.0, 293.66];
    this.droneOscs = droneFreqs.map((freq, index) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();

      osc.type = index === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now);
      gain.gain.setValueAtTime(index === 0 ? 0.22 : 0.1, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now);
      return osc;
    });

    // Auspicious Raga Bhupali / Mohanam phrase (D4, E4, F#4, A4, B4, D5)
    // Soft bansuri flute + subtle warm shehnai overtone with gentle vibrato
    const phrase = [
      { freq: 440.0, dur: 1.35 },   // Pa (A4)
      { freq: 493.88, dur: 0.95 },  // Dha (B4)
      { freq: 587.33, dur: 1.75 },  // Sa' (D5)
      { freq: 493.88, dur: 0.9 },   // Dha
      { freq: 440.0, dur: 1.2 },    // Pa
      { freq: 369.99, dur: 1.55 },  // Ga (F#4)
      { freq: 329.63, dur: 1.05 },  // Re (E4)
      { freq: 293.66, dur: 1.85 },  // Sa (D4)
      { freq: 329.63, dur: 0.9 },   // Re
      { freq: 369.99, dur: 1.15 },  // Ga
      { freq: 440.0, dur: 1.9 },    // Pa
    ];

    let noteIdx = 0;

    const scheduleNextNote = () => {
      if (!this.ctx || !this.masterGain || !this.isPlaying) return;
      const note = phrase[noteIdx % phrase.length];
      noteIdx += 1;

      const t = this.ctx.currentTime;
      const flute = this.ctx.createOscillator();
      const reed = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const bandpass = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      // Warm flute fundamental + soft reed/shehnai harmonic
      flute.type = 'sine';
      flute.frequency.setValueAtTime(note.freq, t);

      reed.type = 'triangle';
      reed.frequency.setValueAtTime(note.freq * 2, t);

      // Gentle gamaka / vibrato
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.8, t);
      lfoGain.gain.setValueAtTime(note.freq * 0.008, t);
      lfo.connect(lfoGain);
      lfoGain.connect(flute.frequency);
      lfoGain.connect(reed.frequency);

      const reedMix = this.ctx.createGain();
      reedMix.gain.setValueAtTime(0.16, t);

      bandpass.type = 'lowpass';
      bandpass.frequency.setValueAtTime(1350, t);
      bandpass.Q.setValueAtTime(1.2, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.26);
      env.gain.setValueAtTime(0.2, t + Math.max(0.32, note.dur - 0.35));
      env.gain.exponentialRampToValueAtTime(0.0001, t + note.dur + 0.25);

      flute.connect(bandpass);
      reed.connect(reedMix);
      reedMix.connect(bandpass);
      bandpass.connect(env);
      env.connect(this.masterGain);

      lfo.start(t);
      flute.start(t);
      reed.start(t);

      const stopAt = t + note.dur + 0.32;
      lfo.stop(stopAt);
      flute.stop(stopAt);
      reed.stop(stopAt);

      this.melodyTimer = window.setTimeout(
        scheduleNextNote,
        Math.round((note.dur + 0.32) * 1000)
      );
    };

    this.isPlaying = true;
    scheduleNextNote();
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.masterGain.gain.value),
          now
        );
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // Ignore ramp errors on cleanup
      }
    }

    const oldOscs = this.droneOscs;
    this.droneOscs = [];
    window.setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 380);
  }
}

export const ambientAudio = new AmbientWeddingAudio();
