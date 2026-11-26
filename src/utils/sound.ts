import type { AuthorId } from '../types/note';

/**
 * Saf Web Audio API ile sentezlenen sıcak nocturnal ambiyans ve kristal cam tınıları.
 * Harici ses dosyası gerektirmez, varsayılan olarak kapalı (muted) başlar.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private isEnabled = false;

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
    ambientGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 1.8);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 340;
    lowpass.Q.value = 0.7;

    lowpass.connect(ambientGain);
    ambientGain.connect(this.masterGain);

    // Sıcak D3 - A3 - E4 yumuşak gece armonisi
    const freqs = [146.83, 220.0, 329.63];
    const oscGains = [0.42, 0.32, 0.14];

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09; // Çok yavaş nefes alma ritmi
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
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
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

    // İnce cam tınısı için 2.756x inharmonik kristal kısmi frekans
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

  /** Kavanozdan bir ışık çekildiğinde çalan cam/kristal tınısı */
  public playDrawChime(author: AuthorId) {
    if (!this.isEnabled) return;
    if (author === 'isil') {
      // Sıcak altın arpej (D5 -> F#5 -> A5 -> E6)
      this.playCrystalTone(587.33, 0.06, 2.2, 0.04);
      this.playCrystalTone(739.99, 0.045, 2.1, 0.14);
      this.playCrystalTone(880.0, 0.04, 2.3, 0.24);
      this.playCrystalTone(1318.51, 0.02, 2.0, 0.36);
    } else {
      // Ay ışığı mavisi arpej (D5 -> A5 -> B5 -> F#6)
      this.playCrystalTone(587.33, 0.055, 2.2, 0.04);
      this.playCrystalTone(880.0, 0.045, 2.2, 0.15);
      this.playCrystalTone(987.77, 0.038, 2.1, 0.26);
      this.playCrystalTone(1479.98, 0.018, 1.9, 0.38);
    }
  }

  /** Yeni ışık kavanoza bırakıldığında çalan yumuşak düşüş tınısı */
  public playDropChime(author: AuthorId) {
    if (!this.isEnabled) return;
    const base = author === 'isil' ? 880.0 : 783.99;
    this.playCrystalTone(base, 0.045, 1.6, 0.02);
    this.playCrystalTone(587.33, 0.055, 2.0, 0.14);
  }

  /** Kavanoz karıştırıldığında hafif cam titreşimi */
  public playStirChimes() {
    if (!this.isEnabled) return;
    this.playCrystalTone(1046.5, 0.022, 1.0, 0.02);
    this.playCrystalTone(1174.66, 0.02, 1.1, 0.11);
    this.playCrystalTone(1318.51, 0.018, 1.2, 0.2);
    this.playCrystalTone(880.0, 0.022, 1.3, 0.31);
  }

  /** Not kavanoza geri bırakıldığında hafif kapanış tınısı */
  public playCloseSoft() {
    if (!this.isEnabled) return;
    this.playCrystalTone(440.0, 0.028, 1.1, 0.02);
  }
}

export const soundEngine = new AmbientSoundEngine();
