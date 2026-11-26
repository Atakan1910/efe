import type { AuthorId } from '../types/note';

/**
 * Saf Web Audio API ile sentezlenen sıcak ambiyans, kristal cam tınıları
 * ve analog plak çalar sesi (iğne inişi, hafif plak çıtırtısı ve romantik melodi).
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private isEnabled = false;

  // Plak çalar durumu
  private isVinylPlaying = false;
  private vinylGain: GainNode | null = null;
  private vinylNoiseNode: AudioBufferSourceNode | null = null;
  private vinylTimerId: number | null = null;
  private vinylStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private startAmbientPad() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.ambientNodes.length > 0) return;

    const ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambientGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1.8);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 340;
    lowpass.Q.value = 0.7;

    lowpass.connect(ambientGain);
    ambientGain.connect(this.masterGain);

    const freqs = [146.83, 220.0, 329.63];
    const oscGains = [0.42, 0.32, 0.14];

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 85;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start();
    this.ambientNodes.push(lfo, lfoGain);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1) * 3.5;
      gain.gain.value = oscGains[idx];
      osc.connect(gain);
      gain.connect(lowpass);
      osc.start();
      this.ambientNodes.push(osc, gain);
    });

    this.ambientGain = ambientGain;
  }

  private stopAmbientPad() {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(Math.max(0.0001, this.ambientGain.gain.value), now);
    this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    const nodesToStop = [...this.ambientNodes];
    this.ambientNodes = [];
    this.ambientGain = null;

    window.setTimeout(() => {
      nodesToStop.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Node already stopped
        }
      });
    }, 600);
  }

  public setEnabled(enabled: boolean): boolean {
    this.isEnabled = enabled;
    const ctx = enabled ? this.ensureContext() : this.ctx;
    if (!ctx || !this.masterGain) return this.isEnabled;

    const now = ctx.currentTime;
    if (enabled) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.9, now + 0.35);
      this.startAmbientPad();
      this.playCrystalTone(659.25, 0.045, 1.4, 0);
      this.playCrystalTone(880.0, 0.03, 1.6, 0.08);
    } else {
      this.stopAmbientPad();
      if (!this.isVinylPlaying) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      }
    }

    return this.isEnabled;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  private playCrystalTone(freq: number, peakGain: number, duration: number, delay = 0) {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2.0, start);
    harmonicGain.gain.setValueAtTime(0.18, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + duration + 0.05);
    harmonic.stop(start + duration + 0.05);
  }

  public playDrawChime(author: AuthorId) {
    if (!this.isEnabled) return;
    if (author === 'isil') {
      this.playCrystalTone(587.33, 0.06, 2.2, 0.04);
      this.playCrystalTone(739.99, 0.045, 2.1, 0.14);
      this.playCrystalTone(880.0, 0.04, 2.3, 0.24);
      this.playCrystalTone(1318.51, 0.02, 2.0, 0.36);
    } else {
      this.playCrystalTone(587.33, 0.055, 2.2, 0.04);
      this.playCrystalTone(880.0, 0.045, 2.2, 0.15);
      this.playCrystalTone(987.77, 0.038, 2.1, 0.26);
      this.playCrystalTone(1479.98, 0.018, 1.9, 0.38);
    }
  }

  public playDropChime(author: AuthorId) {
    if (!this.isEnabled) return;
    const base = author === 'isil' ? 880.0 : 783.99;
    this.playCrystalTone(base, 0.045, 1.6, 0.02);
    this.playCrystalTone(587.33, 0.055, 2.0, 0.14);
  }

  public playStirChimes() {
    if (!this.isEnabled) return;
    this.playCrystalTone(1046.5, 0.022, 1.0, 0.02);
    this.playCrystalTone(1174.66, 0.02, 1.1, 0.11);
    this.playCrystalTone(1318.51, 0.018, 1.2, 0.2);
    this.playCrystalTone(880.0, 0.022, 1.3, 0.31);
  }

  public playCloseSoft() {
    if (!this.isEnabled) return;
    this.playCrystalTone(440.0, 0.028, 1.1, 0.02);
  }

  /** Plak iğnesinin plağa dokunma sesi ve analog çıtırtı + nostaljik arpej döngüsü */
  public startVinylPlayback() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopVinylPlayback(false);
    this.isVinylPlaying = true;

    const now = ctx.currentTime;
    // Ses kapalıyken bile kullanıcı plağa bastığında plak sesini duyabilsin
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.9, now + 0.25);

    const vinylGain = ctx.createGain();
    vinylGain.gain.setValueAtTime(0.0001, now);
    vinylGain.gain.linearRampToValueAtTime(1.0, now + 0.35);
    vinylGain.connect(this.masterGain);
    this.vinylGain = vinylGain;

    // İğne dokunuş sesi (yumuşak bas dokunuş)
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(125, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    thumpGain.gain.setValueAtTime(0.09, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(vinylGain);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.14);

    // Hafif analog plak yüzey çıtırtısı
    const sampleRate = ctx.sampleRate;
    const bufferLen = sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferLen, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      const white = (Math.random() * 2 - 1) * 0.018;
      const crackle = Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.35 : 0;
      data[i] = white + crackle;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1850;
    bandpass.Q.value = 0.65;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.22;

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(vinylGain);
    noise.start(now);
    this.vinylNoiseNode = noise;

    // Nostaljik yavaş vals / müzik kutusu armonisi (Am -> Dm -> G -> C -> F -> E7)
    const chordSequence = [
      [220.0, 329.63, 440.0, 523.25], // Am
      [146.83, 293.66, 349.23, 440.0], // Dm
      [196.0, 293.66, 392.0, 493.88], // G
      [130.81, 261.63, 329.63, 523.25], // C
      [174.61, 261.63, 349.23, 440.0], // F
      [164.81, 246.94, 329.63, 415.3], // E7
    ];

    this.vinylStep = 0;
    const playBar = () => {
      if (!this.isVinylPlaying || !this.ctx || !this.vinylGain) return;
      const bar = chordSequence[this.vinylStep % chordSequence.length];
      this.vinylStep += 1;

      bar.forEach((freq, idx) => {
        if (!this.ctx || !this.vinylGain) return;
        const start = this.ctx.currentTime + idx * 0.22 + 0.05;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const noteGain = this.ctx.createGain();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, start);

        const peak = idx === 0 ? 0.045 : 0.032;
        noteGain.gain.setValueAtTime(0.0001, start);
        noteGain.gain.linearRampToValueAtTime(peak, start + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 2.1);

        const overtoneGain = this.ctx.createGain();
        overtoneGain.gain.value = 0.12;

        osc.connect(filter);
        overtone.connect(overtoneGain);
        overtoneGain.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.vinylGain);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 2.2);
        overtone.stop(start + 2.2);
      });
    };

    playBar();
    this.vinylTimerId = window.setInterval(playBar, 2400);
  }

  public stopVinylPlayback(playLiftSound = true) {
    this.isVinylPlaying = false;
    if (this.vinylTimerId !== null) {
      window.clearInterval(this.vinylTimerId);
      this.vinylTimerId = null;
    }

    const ctx = this.ctx;
    if (this.vinylNoiseNode) {
      try {
        this.vinylNoiseNode.stop();
        this.vinylNoiseNode.disconnect();
      } catch {
        // Already stopped
      }
      this.vinylNoiseNode = null;
    }

    if (ctx && this.vinylGain) {
      const now = ctx.currentTime;
      const g = this.vinylGain;
      this.vinylGain = null;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      if (playLiftSound && this.masterGain && !this.isEnabled) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }

      window.setTimeout(() => {
        try {
          g.disconnect();
        } catch {
          // Already disconnected
        }
      }, 300);
    }
  }
}

export const soundEngine = new AmbientSoundEngine();
