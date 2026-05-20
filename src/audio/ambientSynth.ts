/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MoodType } from "../types";

class AmbientSynthEngine {
  private ctx: AudioContext | null = null;
  private primaryGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private synthGain: GainNode | null = null;
  private typingGain: GainNode | null = null;
  private fireplaceGain: GainNode | null = null;
  private wavesGain: GainNode | null = null;
  private cricketsGain: GainNode | null = null;

  private activeMood: MoodType = "calm";
  private isPlaying: boolean = false;
  private sequencerTimer: any = null;
  private rainTimer: any = null;

  constructor() {
    // Initialized lazily on user interaction
  }

  public init() {
    if (this.ctx) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master configuration
      this.primaryGain = this.ctx.createGain();
      this.primaryGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.primaryGain.connect(this.ctx.destination);

      // Node sub-gains
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      this.rainGain.connect(this.primaryGain);

      this.vinylGain = this.ctx.createGain();
      this.vinylGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      this.vinylGain.connect(this.primaryGain);

      this.synthGain = this.ctx.createGain();
      this.synthGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.synthGain.connect(this.primaryGain);

      this.typingGain = this.ctx.createGain();
      this.typingGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.typingGain.connect(this.primaryGain);

      this.fireplaceGain = this.ctx.createGain();
      this.fireplaceGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.fireplaceGain.connect(this.primaryGain);

      this.wavesGain = this.ctx.createGain();
      this.wavesGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.wavesGain.connect(this.primaryGain);

      this.cricketsGain = this.ctx.createGain();
      this.cricketsGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.cricketsGain.connect(this.primaryGain);

      this.startRainEmulation();
      this.startVinylCrackles();
      this.startAmbientMusicLoop();
      this.startFireplaceEmulation();
      this.startLofiWavesEmulation();
      this.startCricketsEmulation();

      this.isPlaying = true;
      console.log("After 2AM high-fidelity Web Audio Synthesizer initialized");
    } catch (e) {
      console.error("Web Audio Init Error:", e);
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // 1. Procedural Pink Noise generator to simulate a soft midnight rain
  private startRainEmulation() {
    if (!this.ctx || !this.rainGain) return;

    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0.0, b1 = 0.0, b2 = 0.0, b3 = 0.0, b4 = 0.0, b5 = 0.0, b6 = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.115926;
      output[i] *= 0.11; // normalise filter
      b6 = white * 0.115926;
    }

    const playNoise = () => {
      if (!this.ctx || !this.rainGain) return;
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      // Add a lowpass filter to make it warmer, less harsh
      const lpFilter = this.ctx.createBiquadFilter();
      lpFilter.type = "lowpass";
      
      // Map cutoff frequency based on current mood state
      const cutoff = this.activeMood === "rainy_night" ? 1400 : 750;
      lpFilter.frequency.setValueAtTime(cutoff, this.ctx.currentTime);

      noiseNode.connect(lpFilter);
      lpFilter.connect(this.rainGain);
      noiseNode.start(0);
    };

    try {
      playNoise();
    } catch (e) {
      console.warn("Rain loop play deferral:", e);
    }
  }

  // 2. Procedural Vinyl pop / rumble emulator
  private startVinylCrackles() {
    if (!this.ctx || !this.vinylGain) return;

    // A low frequency hum mimicking motor rotation vibration
    const rumbleOsc = this.ctx.createOscillator();
    rumbleOsc.type = "sine";
    rumbleOsc.frequency.setValueAtTime(33, this.ctx.currentTime); // 33 RPM hum
    const rumbleFilter = this.ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.setValueAtTime(45, this.ctx.currentTime);

    rumbleOsc.connect(rumbleFilter);
    rumbleFilter.connect(this.vinylGain);
    rumbleOsc.start(0);

    // Popping generator via periodic noise clicks
    const triggerPop = () => {
      if (!this.ctx || !this.vinylGain || !this.isPlaying) return;

      const clickNode = this.ctx.createBufferSource();
      const clickBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.005, this.ctx.sampleRate);
      const data = clickBuffer.getChannelData(0);

      // Create a single transient snap
      for (let i = 0; i < clickBuffer.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 15);
      }

      clickNode.buffer = clickBuffer;
      
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(4000, this.ctx.currentTime);
      bandpass.Q.setValueAtTime(1.5, this.ctx.currentTime);

      clickNode.connect(bandpass);
      bandpass.connect(this.vinylGain);
      clickNode.start(0);

      const nextPopMs = Math.random() * 1500 + 400;
      setTimeout(triggerPop, nextPopMs);
    };

    triggerPop();
  }

  // 3. Ethereal Chords Sequencer (Melodic ambient piano/synth)
  private startAmbientMusicLoop() {
    const playChordSequence = () => {
      if (!this.ctx || !this.synthGain || !this.isPlaying) return;

      const now = this.ctx.currentTime;
      // Beautiful midnight chords based on current mood
      let freqs: number[] = [];

      switch (this.activeMood) {
        case "sad": // C minor 9 (C, Eb, G, Bb, D)
          freqs = [130.81, 155.56, 196.00, 233.08, 293.66];
          break;
        case "calm": // F Major 7 (F, A, C, E)
          freqs = [174.61, 220.00, 261.63, 329.63];
          break;
        case "lonely": // A minor 7 (A, C, E, G)
          freqs = [110.00, 130.81, 164.81, 196.00];
          break;
        case "happy": // Golden sunset warm progression C Maj 9 (C, E, G, B, D)
          freqs = [130.81, 164.81, 196.00, 246.94, 293.66];
          break;
        case "nostalgic": // Vintage vibes G7 / C6
          freqs = [146.83, 196.00, 246.94, 349.23, 261.63];
          break;
        case "rainy_night": // Darker deep space minor 11ths
          freqs = [110.00, 146.83, 174.61, 233.08, 293.66];
          break;
      }

      // Arpeggiate beautifully and slowly
      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.synthGain) return;
        
        const noteDelay = idx * 0.45;
        const oInput = this.ctx.createOscillator();
        const oGlow = this.ctx.createGain();

        // Warm blend of Sine (flute vibe) and Triangle (warm epiano vibe)
        oInput.type = "triangle";
        oInput.frequency.setValueAtTime(freq, now + noteDelay);

        // Slow cinematic envelope and reverb shadow
        oGlow.gain.setValueAtTime(0, now + noteDelay);
        oGlow.gain.linearRampToValueAtTime(0.08, now + noteDelay + 0.5); // Warm fade-in
        oGlow.gain.exponentialRampToValueAtTime(0.00001, now + noteDelay + 6.0); // Ultra slow fade-out

        // Soft analog-style highpass filter
        const warmFilter = this.ctx.createBiquadFilter();
        warmFilter.type = "lowpass";
        warmFilter.frequency.setValueAtTime(this.activeMood === "rainy_night" ? 500 : 850, now + noteDelay);

        oInput.connect(warmFilter);
        warmFilter.connect(oGlow);
        oGlow.connect(this.synthGain);

        oInput.start(now + noteDelay);
        oInput.stop(now + noteDelay + 6.5);
      });

      // Repeat loop every 12 seconds for relaxing space
      this.sequencerTimer = setTimeout(playChordSequence, 12000);
    };

    playChordSequence();
  }

  // 4. Keyboard click sounds (triggered on user writes)
  public triggerTypeKeyclick() {
    if (!this.ctx || !this.typingGain) {
      this.init();
      return;
    }
    
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Mechanical wooden click: brief high-pass transient + sine bass thud
      osc.type = "sine";
      
      // Add slight randomized pitch for physical keyboards analog quality
      const randomPitchHz = 110 + Math.random() * 90;
      osc.frequency.setValueAtTime(randomPitchHz, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.08);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      const clickFilter = this.ctx.createBiquadFilter();
      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(1400, now);
      clickFilter.Q.setValueAtTime(3, now);

      osc.connect(clickFilter);
      clickFilter.connect(gain);
      gain.connect(this.typingGain);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (_) {}
  }

  // Interactive controls
  public setMood(mood: MoodType) {
    this.activeMood = mood;
    if (this.ctx) {
      console.log(`Auditory mood transitioned to: ${mood}`);
    }
  }

  public toggleRain(isMuted: boolean) {
    if (!this.rainGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    const targetVolume = isMuted ? 0 : (this.activeMood === "rainy_night" ? 0.35 : 0.18);
    
    if (this.ctx) {
      this.rainGain.gain.linearRampToValueAtTime(targetVolume, now + 1.5); // Smooth fade
    } else {
      this.rainGain.gain.setValueAtTime(targetVolume, 0);
    }
  }

  public toggleVinyl(isActive: boolean) {
    if (!this.vinylGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    const targetVolume = isActive ? 0.08 : 0;
    
    if (this.ctx) {
      this.vinylGain.gain.linearRampToValueAtTime(targetVolume, now + 1.2);
    } else {
      this.vinylGain.gain.setValueAtTime(targetVolume, 0);
    }
  }

  public toggleLamp(isOn: boolean) {
    if (!this.synthGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    // Ambient sound swells up slightly when lamp goes off (cinematic feel)
    const targetVolume = isOn ? 0.35 : 0.5;
    
    if (this.ctx) {
      this.synthGain.gain.linearRampToValueAtTime(targetVolume, now + 2.0);
    }
  }

  public setVolume(pct: number) {
    if (!this.primaryGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.primaryGain.gain.linearRampToValueAtTime(pct / 100, now + 0.4);
    }
  }

  public setRainVolume(pct: number) {
    if (!this.rainGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.rainGain.gain.linearRampToValueAtTime((pct / 100) * 0.35, now + 0.2);
    }
  }

  public setSynthVolume(pct: number) {
    if (!this.synthGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.synthGain.gain.linearRampToValueAtTime((pct / 100) * 0.45, now + 0.2);
    }
  }

  public setAmbientVolume(pct: number) {
    if (!this.vinylGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.vinylGain.gain.linearRampToValueAtTime((pct / 100) * 0.12, now + 0.2);
    }
  }

  public setFireplaceVolume(pct: number) {
    if (!this.fireplaceGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.fireplaceGain.gain.linearRampToValueAtTime((pct / 100) * 0.35, now + 0.2);
    }
  }

  public setWavesVolume(pct: number) {
    if (!this.wavesGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.wavesGain.gain.linearRampToValueAtTime((pct / 100) * 0.35, now + 0.2);
    }
  }

  public setCricketsVolume(pct: number) {
    if (!this.cricketsGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this.ctx) {
      this.cricketsGain.gain.linearRampToValueAtTime((pct / 100) * 0.25, now + 0.2);
    }
  }

  // 5. Procedural Cozy Fireplace Crackles
  private startFireplaceEmulation() {
    if (!this.ctx || !this.fireplaceGain) return;

    try {
      // Background thermal warm glow (brown noise approximation)
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }

      const glowNode = this.ctx.createBufferSource();
      glowNode.buffer = noiseBuffer;
      glowNode.loop = true;

      const lpFilter = this.ctx.createBiquadFilter();
      lpFilter.type = "lowpass";
      lpFilter.frequency.setValueAtTime(140, this.ctx.currentTime);

      glowNode.connect(lpFilter);
      lpFilter.connect(this.fireplaceGain);
      glowNode.start(0);

      // Recursive fire cracks / popping wood snaps
      const triggerWoodCrack = () => {
        if (!this.ctx || !this.fireplaceGain || !this.isPlaying) return;

        try {
          const clickNode = this.ctx.createBufferSource();
          const clickBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.015, this.ctx.sampleRate);
          const data = clickBuffer.getChannelData(0);

          for (let i = 0; i < clickBuffer.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 100);
          }
          clickNode.buffer = clickBuffer;

          const bandpass = this.ctx.createBiquadFilter();
          bandpass.type = "bandpass";
          bandpass.frequency.setValueAtTime(900 + Math.random() * 700, this.ctx.currentTime);
          bandpass.Q.setValueAtTime(2.2, this.ctx.currentTime);

          clickNode.connect(bandpass);
          bandpass.connect(this.fireplaceGain);
          clickNode.start(0);

          // Deep occasional coal explosion thud
          if (Math.random() < 0.2) {
            const lowOsc = this.ctx.createOscillator();
            const lowGain = this.ctx.createGain();
            lowOsc.frequency.setValueAtTime(75 + Math.random() * 45, this.ctx.currentTime);
            lowGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            lowGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
            lowOsc.connect(lowGain);
            lowGain.connect(this.fireplaceGain);
            lowOsc.start(0);
            lowOsc.stop(this.ctx.currentTime + 0.2);
          }
        } catch (_) {}

        const nextCrackMs = Math.random() * 1500 + 1500;
        setTimeout(triggerWoodCrack, nextCrackMs);
      };

      triggerWoodCrack();
    } catch (_) {}
  }

  // 6. Procedural Lofi Ocean Wave Swells
  private startLofiWavesEmulation() {
    if (!this.ctx || !this.wavesGain) return;

    try {
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = b0 + b1 + b2 + white * 0.11;
        output[i] *= 0.15;
      }

      const waveSource = this.ctx.createBufferSource();
      waveSource.buffer = noiseBuffer;
      waveSource.loop = true;

      const lpFilter = this.ctx.createBiquadFilter();
      lpFilter.type = "lowpass";
      lpFilter.frequency.setValueAtTime(260, this.ctx.currentTime);

      const modGain = this.ctx.createGain();
      modGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

      // Low Frequency Oscillator for rolling waves
      const lfo = this.ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // ~12.5 seconds per wave

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(modGain.gain);

      waveSource.connect(lpFilter);
      lpFilter.connect(modGain);
      modGain.connect(this.wavesGain);

      waveSource.start(0);
      lfo.start(0);
    } catch (_) {}
  }

  // 7. Procedural Midnight Crickets
  private startCricketsEmulation() {
    if (!this.ctx || !this.cricketsGain) return;

    const triggerCricketGroup = () => {
      if (!this.ctx || !this.cricketsGain || !this.isPlaying) return;

      try {
        const now = this.ctx.currentTime;
        const cricketFreq = 3900 + Math.random() * 300;

        const osc = this.ctx.createOscillator();
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        const mainGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(cricketFreq, now);

        // Amplitude modulation for rattle
        mod.frequency.setValueAtTime(36, now);
        modGain.gain.setValueAtTime(0.44, now);
        mod.connect(modGain);

        mainGain.gain.setValueAtTime(0, now);

        let chirpStart = now;
        const clicks = 3 + Math.floor(Math.random() * 3);
        for (let j = 0; j < clicks; j++) {
          mainGain.gain.setValueAtTime(0, chirpStart);
          mainGain.gain.linearRampToValueAtTime(0.1, chirpStart + 0.02);
          mainGain.gain.setValueAtTime(0.1, chirpStart + 0.12);
          mainGain.gain.exponentialRampToValueAtTime(0.0001, chirpStart + 0.15);
          chirpStart += 0.22;
        }

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(cricketFreq, now);
        bandpass.Q.setValueAtTime(4.5, now);

        osc.connect(bandpass);
        modGain.connect(mainGain.gain);
        bandpass.connect(mainGain);
        mainGain.connect(this.cricketsGain);

        osc.start(now);
        mod.start(now);

        osc.stop(now + clicks * 0.25);
        mod.stop(now + clicks * 0.25);
      } catch (_) {}

      const nextGroupMs = 4000 + Math.random() * 4000;
      setTimeout(triggerCricketGroup, nextGroupMs);
    };

    triggerCricketGroup();
  }

  public stopAll() {
    this.isPlaying = false;
    clearTimeout(this.sequencerTimer);
  }
}

export const ambientSynth = new AmbientSynthEngine();
