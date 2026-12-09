/**
 * Procedural Web Audio synthesizer for Mini Slingshot Challenge.
 * Zero external audio assets; respects mute, independent SFX/music volumes, and autoplay rules.
 */
(function (global) {
  'use strict';

  const initialSettings = global.Settings ? global.Settings.load() : {
    soundEnabled: true,
    musicEnabled: true,
    sfxVolume: 0.85,
    musicVolume: 0.65
  };

  const GameAudio = {
    context: null,
    sfxGain: null,
    musicGain: null,
    musicTimer: null,
    musicStep: 0,
    victoryPlayed: false,
    enabled: initialSettings.soundEnabled !== false,
    musicEnabled: initialSettings.musicEnabled !== false,
    sfxVolume: typeof initialSettings.sfxVolume === 'number' ? initialSettings.sfxVolume : 0.85,
    musicVolume: typeof initialSettings.musicVolume === 'number' ? initialSettings.musicVolume : 0.65,
    lastStretchSoundAt: 0,

    // Upbeat 16-step arcade melody & bassline (C major / A minor progression)
    melody: [
      523.25, 659.25, 783.99, 659.25,
      587.33, 698.46, 880.00, 698.46,
      523.25, 659.25, 783.99, 1046.5,
      880.00, 783.99, 659.25, 587.33
    ],
    bass: [
      130.81, 130.81, 196.00, 130.81,
      146.83, 146.83, 220.00, 146.83,
      174.61, 174.61, 261.63, 174.61,
      196.00, 196.00, 246.94, 196.00
    ],

    syncFromSettings() {
      if (!global.Settings) return;
      const s = global.Settings.load();
      this.enabled = s.soundEnabled !== false;
      this.musicEnabled = s.musicEnabled !== false;
      this.sfxVolume = typeof s.sfxVolume === 'number' ? s.sfxVolume : 0.85;
      this.musicVolume = typeof s.musicVolume === 'number' ? s.musicVolume : 0.65;
      this.applyVolumes();
      if (!this.musicEnabled) {
        this.stopMusic();
      }
    },

    applyVolumes() {
      if (!this.context) return;
      const now = this.context.currentTime;
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(this.enabled ? this.sfxVolume : 0, now, 0.02);
      }
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(this.musicEnabled ? this.musicVolume : 0, now, 0.03);
      }
    },

    ensure(unlock) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.context) {
          this.context = new AudioCtx();
          this.sfxGain = this.context.createGain();
          this.musicGain = this.context.createGain();
          this.sfxGain.connect(this.context.destination);
          this.musicGain.connect(this.context.destination);
          this.applyVolumes();
        }
        if (unlock && this.context.state === 'suspended') {
          this.context.resume().catch(function () {});
        }
        return this.context.state === 'running' ? this.context : null;
      } catch (e) {
        return null;
      }
    },

    tone(when, frequency, seconds, type, volume, bus, endFreq) {
      const ctx = this.ensure(false);
      if (!ctx) return;
      const isMusic = bus === 'music';
      if (isMusic && (!this.musicEnabled || this.musicVolume <= 0.001)) return;
      if (!isMusic && (!this.enabled || this.sfxVolume <= 0.001)) return;

      const targetBus = isMusic ? this.musicGain : this.sfxGain;
      if (!targetBus) return;

      const startAt = ctx.currentTime + Math.max(when || 0, 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(Math.max(40, frequency), startAt);
      if (endFreq && endFreq > 20) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + seconds);
      }
      const peak = Math.max(0.002, volume || 0.08);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(peak, startAt + Math.min(0.025, seconds * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + seconds);

      osc.connect(gain);
      gain.connect(targetBus);
      osc.start(startAt);
      osc.stop(startAt + seconds + 0.04);
    },

    noiseBurst(seconds, filterFreq, volume) {
      const ctx = this.ensure(false);
      if (!ctx || !this.enabled || this.sfxVolume <= 0.001 || !this.sfxGain) return;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq || 900, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      source.start();
    },

    startMusic() {
      this.syncFromSettings();
      if (!this.musicEnabled || this.musicTimer) return;
      if (!this.ensure(true)) return;
      this.musicStep = 0;
      this.musicTimer = setInterval(() => {
        if (!this.musicEnabled) {
          this.stopMusic();
          return;
        }
        if (typeof document !== 'undefined' && document.hidden) {
          return;
        }
        if (!this.ensure(false)) return;
        const idx = this.musicStep % this.melody.length;
        const lead = this.melody[idx];
        const bassNote = this.bass[idx];
        this.tone(0, lead, 0.24, 'triangle', 0.055, 'music');
        this.tone(0, bassNote, 0.28, 'sine', 0.05, 'music');
        if (idx % 4 === 0) {
          this.tone(0.11, lead * 1.25, 0.14, 'sine', 0.025, 'music');
        }
        this.musicStep += 1;
      }, 280);
    },

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    setSoundEnabled(val) {
      this.enabled = !!val;
      if (global.Settings) global.Settings.set('soundEnabled', this.enabled);
      this.applyVolumes();
    },

    setMusicEnabled(val) {
      this.musicEnabled = !!val;
      if (global.Settings) global.Settings.set('musicEnabled', this.musicEnabled);
      this.applyVolumes();
      if (this.musicEnabled) {
        this.ensure(true);
        this.startMusic();
      } else {
        this.stopMusic();
      }
    },

    setSfxVolume(val) {
      this.sfxVolume = Math.min(1, Math.max(0, Number(val) || 0));
      if (global.Settings) global.Settings.set('sfxVolume', this.sfxVolume);
      this.applyVolumes();
    },

    setMusicVolume(val) {
      this.musicVolume = Math.min(1, Math.max(0, Number(val) || 0));
      if (global.Settings) global.Settings.set('musicVolume', this.musicVolume);
      this.applyVolumes();
    },

    playButtonClick() {
      this.ensure(true);
      this.tone(0, 660, 0.07, 'triangle', 0.08, 'sfx', 880);
    },

    playButtonHover() {
      this.tone(0, 520, 0.04, 'sine', 0.025, 'sfx', 600);
    },

    playSlingStretch(ratio) {
      const now = performance.now();
      if (now - this.lastStretchSoundAt < 135) return;
      this.lastStretchSoundAt = now;
      const base = 170 + Math.min(1, Math.max(0, ratio)) * 150;
      this.tone(0, base, 0.06, 'triangle', 0.035, 'sfx', base + 25);
    },

    playLaunch(powerRatio) {
      this.ensure(true);
      const pitch = 240 + (powerRatio || 0.5) * 180;
      this.tone(0, pitch, 0.16, 'triangle', 0.11, 'sfx', pitch * 1.9);
      this.tone(0.03, 160, 0.14, 'sine', 0.09, 'sfx', 95);
      this.noiseBurst(0.11, 1400, 0.06);
    },

    playHitWood(speed) {
      const intensity = Math.min(1, Math.max(0.2, (speed || 300) / 900));
      this.tone(0, 210 + intensity * 60, 0.09, 'triangle', 0.09 * intensity, 'sfx', 110);
      this.noiseBurst(0.07, 900, 0.06 * intensity);
    },

    playHitStone(speed) {
      const intensity = Math.min(1, Math.max(0.2, (speed || 300) / 900));
      this.tone(0, 145, 0.11, 'square', 0.065 * intensity, 'sfx', 80);
      this.noiseBurst(0.08, 600, 0.07 * intensity);
    },

    playBounce(speed) {
      const intensity = Math.min(1, Math.max(0.2, (speed || 220) / 700));
      this.tone(0, 180, 0.08, 'sine', 0.055 * intensity, 'sfx', 120);
    },

    playBreak(isStone) {
      this.noiseBurst(0.16, isStone ? 750 : 1250, 0.11);
      this.tone(0, isStone ? 160 : 280, 0.13, 'sawtooth', 0.07, 'sfx', 70);
    },

    playFall() {
      if (!this.enabled) return;
      if (!this.ensure(false)) return;
      this.tone(0, 620, 0.1, 'square', 0.07, 'sfx', 480);
      this.tone(0.08, 430, 0.13, 'square', 0.065, 'sfx', 300);
      this.tone(0.18, 280, 0.18, 'triangle', 0.06, 'sfx', 160);
    },

    playStar(index) {
      const notes = [659.25, 783.99, 1046.5];
      const freq = notes[Math.min(2, Math.max(0, index || 0))];
      this.tone(0, freq, 0.22, 'triangle', 0.09, 'sfx', freq * 1.03);
      this.tone(0.03, freq * 1.5, 0.18, 'sine', 0.045, 'sfx');
    },

    playVictory() {
      if (this.victoryPlayed) return;
      this.victoryPlayed = true;
      this.stopMusic();
      if (!this.enabled || !this.ensure(true)) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
        this.tone(index * 0.12, note, 0.34, 'triangle', 0.09, 'sfx');
        this.tone(index * 0.12, note * 0.5, 0.3, 'sine', 0.05, 'sfx');
      });
    },

    playDefeat() {
      this.stopMusic();
      if (!this.enabled || !this.ensure(true)) return;
      [392.0, 349.23, 311.13, 261.63].forEach((note, index) => {
        this.tone(index * 0.16, note, 0.28, 'sawtooth', 0.055, 'sfx', note * 0.96);
      });
    },

    resetRound() {
      this.victoryPlayed = false;
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        GameAudio.stopMusic();
      }
    });
  }

  global.GameAudio = GameAudio;
})(window);
