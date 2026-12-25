export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.rainGain = null;
    this.rainFilter = null;
    this.engineGain = null;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.muted = false;
    this.initialized = false;
    this.ambientTimer = 0.25;
    this.chordIndex = 0;
    this.homecomingMode = false;

    // Real music playback (local MP3/M4A custom track & YouTube widget coordination)
    this.customAudio = null;
    this.customTrackUrl = null;
    this.customTrackName = null;
    this.customVolume = 0;
    this.targetCustomVolume = 0.48;
    this.musicMixMode = 'riding'; // 'riding' | 'ducked' | 'serenade' | 'homecoming'
    this.youtubeActive = false;
  }

  loadCustomTrack(file) {
    if (!file) return null;
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customTrackUrl) {
      URL.revokeObjectURL(this.customTrackUrl);
      this.customTrackUrl = null;
    }

    const url = URL.createObjectURL(file);
    const el = new Audio(url);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;

    this.customTrackUrl = url;
    this.customAudio = el;
    this.customTrackName = file.name;
    this.customVolume = 0;
    this.setMusicMix(this.musicMixMode);
    return this.customTrackName;
  }

  clearCustomTrack() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customTrackUrl) {
      URL.revokeObjectURL(this.customTrackUrl);
      this.customTrackUrl = null;
    }
    this.customTrackName = null;
  }

  startCustomTrackPlayback() {
    if (!this.customAudio || this.youtubeActive) return;
    this.customAudio.play().catch(() => {});
  }

  setYoutubeActive(active) {
    this.youtubeActive = Boolean(active);
    if (this.customAudio) {
      if (this.youtubeActive) {
        this.customAudio.pause();
      } else if (!this.muted) {
        this.customAudio.play().catch(() => {});
      }
    }
  }

  setMusicMix(mode) {
    this.musicMixMode = mode;
    if (mode === 'homecoming') {
      this.targetCustomVolume = 0.78;
    } else if (mode === 'serenade') {
      this.targetCustomVolume = 0.1;
    } else if (mode === 'ducked') {
      this.targetCustomVolume = 0.18;
    } else {
      this.targetCustomVolume = 0.46;
    }
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.78;
    this.masterGain.connect(this.ctx.destination);

    this._setupRain();
    this._setupScooterEngine();
    this.initialized = true;
  }

  unlock() {
    // Reliable mobile Safari & Chrome AudioContext unlock on first user tap
    this.init();
    if (!this.ctx) return Promise.resolve();
    let resumePromise = Promise.resolve();
    if (this.ctx.state === 'suspended') {
      resumePromise = this.ctx.resume().catch(() => {});
    }
    try {
      const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const src = this.ctx.createBufferSource();
      src.buffer = silent;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore if already unlocked
    }
    // Also resume custom local song if loaded, unmuted, and not paused by YouTube
    if (this.customAudio && !this.youtubeActive && !this.muted && this.customAudio.paused) {
      this.customAudio.play().catch(() => {});
    }
    return resumePromise;
  }

  _whenReady(fn) {
    this.unlock();
    if (!this.initialized || !this.ctx) return;
    if (this.ctx.state === 'running') {
      fn();
    } else {
      this.ctx.resume().then(() => {
        if (this.ctx && this.ctx.state === 'running') {
          fn();
        }
      }).catch(() => {});
    }
  }

  _setupRain() {
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm pink-ish noise for cozy midnight rain
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.value = 1150;
    this.rainFilter.Q.value = 0.5;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.24;

    noise.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    noise.start();
  }

  _setupScooterEngine() {
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc1.type = 'triangle';
    this.engineOsc2.type = 'sawtooth';
    this.engineOsc1.frequency.value = 54;
    this.engineOsc2.frequency.value = 108;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 210;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc1.connect(filter);
    this.engineOsc2.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this.muted) {
      this.unlock();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.05);
    }
    if (this.customAudio) {
      this.customAudio.muted = this.muted;
      if (!this.muted && !this.youtubeActive) {
        this.customAudio.play().catch(() => {});
      }
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setRainIntensity(level, indoor = false) {
    if (!this.initialized || !this.rainGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    const targetGain = indoor ? 0.11 * level : 0.24 * level;
    const targetFreq = indoor ? 520 : 950 + level * 420;
    this.rainGain.gain.setTargetAtTime(targetGain, now, 0.25);
    this.rainFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
  }

  update(dt, speedRatio, isRiding, homecoming = false) {
    // Smoothly ramp custom local song volume (ducking during dialogues, swelling at homecoming!)
    if (this.customAudio && !this.youtubeActive) {
      const desired = this.muted ? 0 : this.targetCustomVolume;
      this.customVolume += (desired - this.customVolume) * Math.min(1, dt * 3.2);
      this.customAudio.volume = Math.max(0, Math.min(1, this.customVolume));
    }

    if (!this.initialized || !this.ctx || this.ctx.state !== 'running') return;
    this.homecomingMode = homecoming;
    const now = this.ctx.currentTime;

    // Scooter purr
    const targetVol = isRiding ? 0.025 + speedRatio * 0.048 : 0.0;
    const baseFreq = 52 + speedRatio * 48;
    this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.07);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.01, now, 0.07);

    // Gentle acoustic midnight bolero background chords (paused when real song or YouTube audio is active)
    const externalMusicPlaying = Boolean(this.customAudio) || this.youtubeActive;
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0 && !this.muted && !externalMusicPlaying) {
      this.ambientTimer = homecoming ? 3.8 : 4.8;
      this._playAmbientGuitarChord(homecoming);
    }
  }

  _playAmbientGuitarChord(warmMajor = false) {
    if (!this.initialized) return;
    const nightChords = [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [146.83, 220.0, 261.63, 369.99], // D7
    ];
    const homeChords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];
    const pool = warmMajor ? homeChords : nightChords;
    const chord = pool[this.chordIndex % pool.length];
    this.chordIndex += 1;

    const now = this.ctx.currentTime;
    chord.forEach((freq, idx) => {
      this._pluck(freq, now + idx * 0.14, 1.9, 0.042);
    });
  }

  _pluck(freq, startTime, duration = 1.1, peakGain = 0.12) {
    if (!this.initialized) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  playHorn() {
    this._whenReady(() => {
      if (this.muted) return;
      const now = this.ctx.currentTime + 0.005;
      // Clear, warm two-tone vintage Vespa/scooter horn (double "BEEP-BEEP!")
      [0, 0.145].forEach((offset, i) => {
        const base = i === 0 ? 466.16 : 554.37; // Warm Bb4 -> C#5 cozy scooter interval
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(base, now + offset);
        osc1.frequency.exponentialRampToValueAtTime(base * 0.97, now + offset + 0.11);
        osc2.frequency.setValueAtTime(base * 1.5, now + offset);
        osc2.frequency.exponentialRampToValueAtTime(base * 1.46, now + offset + 0.11);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1650, now + offset);
        filter.Q.value = 1.2;

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.17, now + offset + 0.014);
        gain.gain.setValueAtTime(0.15, now + offset + 0.085);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.125);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc1.start(now + offset);
        osc2.start(now + offset);
        osc1.stop(now + offset + 0.135);
        osc2.stop(now + offset + 0.135);
      });
    });
  }

  playHop() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playSplash() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.28);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  playBump() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playOrderBell() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.05 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.05 + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.7);
    });
  }

  playHeartChime(count = 3) {
    this.init();
    if (!this.initialized) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    const now = this.ctx.currentTime;
    const steps = Math.min(Math.max(count, 2), notes.length);
    for (let i = 0; i < steps; i++) {
      this._pluck(notes[i], now + i * 0.085, 0.9, 0.1);
    }
  }

  playSerenadeNote(freq, isHit = true) {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    if (isHit) {
      this._pluck(freq, now, 1.35, 0.14);
      this._pluck(freq * 1.25, now + 0.04, 1.15, 0.075);
      // Warm gentle hum overtone
      const hum = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      hum.type = 'sine';
      hum.frequency.setValueAtTime(freq * 0.5, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.75);
      hum.connect(gain);
      gain.connect(this.masterGain);
      hum.start(now);
      hum.stop(now + 0.78);
    } else {
      this._pluck(freq * 0.94, now, 0.45, 0.045);
    }
  }

  playGuitarPassby() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [293.66, 369.99, 440.0, 587.33].forEach((f, i) => {
      this._pluck(f, now + i * 0.09, 1.2, 0.06);
    });
  }

  playHomecomingChord() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [261.63, 329.63, 392.0, 493.88, 523.25, 659.25].forEach((f, i) => {
      this._pluck(f, now + i * 0.11, 2.5, 0.11);
    });
  }

  playChurchBell() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Warm resonant bronze Parroquia bell (fundamental + shimmering overtones)
    const partials = [
      { freq: 293.66, gain: 0.085, dur: 3.2 },
      { freq: 587.33, gain: 0.042, dur: 2.4 },
      { freq: 880.0, gain: 0.02, dur: 1.6 },
    ];
    [0, 1.05].forEach((strikeOffset) => {
      partials.forEach((p) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now + strikeOffset);
        gain.gain.setValueAtTime(0.0005, now + strikeOffset);
        gain.gain.linearRampToValueAtTime(p.gain, now + strikeOffset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0004, now + strikeOffset + p.dur);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + strikeOffset);
        osc.stop(now + strikeOffset + p.dur + 0.05);
      });
    });
  }

  playCoachGreeting() {
    this._whenReady(() => {
      if (this.muted) return;
      const now = this.ctx.currentTime + 0.005;
      // Cheerful warm rising greeting chime for "¡Hola, Coach!" past Gym Coach Noé
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        this._pluck(freq, now + idx * 0.075, 0.75, 0.11);
      });
    });
  }

  playPatrolChirp() {
    this._whenReady(() => {
      if (this.muted) return;
      const now = this.ctx.currentTime + 0.005;
      // Friendly soft municipal patrol greeting chirp for Officer Carolina's van
      [0, 0.16].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 520 : 660, now + offset);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 760, now + offset + 0.11);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.07, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.12);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.14);
      });
    });
  }

  playPuppyBark() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Playful tiny Barto yip-yip!
    [0, 0.15].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const f0 = i === 0 ? 520 : 600;
      osc.frequency.setValueAtTime(f0, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.38, now + offset + 0.05);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.85, now + offset + 0.11);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.09, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
  }

  playShadowWhisper() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Mysterious yet tender minor-to-major shimmering chime for the hiding devil easter egg
    [329.63, 392.0, 493.88, 659.25].forEach((freq, i) => {
      this._pluck(freq, now + i * 0.14, 1.8, 0.075);
    });
  }

  playTrafficHorn(vehicleType = 'taxi') {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime + 0.14; // Brief cozy call-and-response beat after scooter honk
    if (vehicleType === 'truck') {
      // Warm gentle low twin-tone truck tap
      [185, 233].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 540;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.048, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.26);
      });
    } else {
      // Friendly double-tap compact car / taxi beep
      const base = vehicleType === 'taxi' ? 415 : vehicleType === 'suv' ? 370 : 440;
      [0, 0.12].forEach((off) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(base, now + off);
        gain.gain.setValueAtTime(0.001, now + off);
        gain.gain.linearRampToValueAtTime(0.055, now + off + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.09);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + off);
        osc.stop(now + off + 0.1);
      });
    }
  }
}
