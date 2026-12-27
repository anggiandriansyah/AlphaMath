/**
 * ALPHAMATH PROCEDURAL WEB AUDIO SYNTHESIZER
 * Zero external audio file dependencies. Works 100% offline and in all modern browsers.
 * Features:
 * - Ambient Study Background Music (polyphonic warm synth pad & arpeggios)
 * - Dynamic Countdown Timer Ticking SFX (escalates pitch & urgency under 15s)
 * - Interactive SFX: Correct chime, Incorrect tone, Level Up fanfare, UI Click
 */

class AlphaAudioEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.masterGain = null;

    this.isMusicPlaying = false;
    this.isMuted = false;
    this.musicVolume = 0.25;
    this.sfxVolume = 0.5;

    this.musicInterval = null;
    this.musicStep = 0;

    // Peaceful Lo-Fi Study Chords (frequencies in Hz)
    // Cmaj9 -> Am9 -> Dm9 -> G13
    this.chordProgressions = [
      [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9 (C4, E4, G4, B4, D5)
      [220.00, 261.63, 329.63, 392.00, 493.88], // Am9 (A3, C4, E4, G4, B4)
      [293.66, 349.23, 440.00, 523.25, 659.25], // Dm9 (D4, F4, A4, C5, E5)
      [196.00, 246.94, 293.66, 349.23, 440.00]  // G9/13 (G3, B3, D4, F4, A4)
    ];

    this.currentChordIndex = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a soft synth tone with envelope
  playTone(freq, duration = 0.5, type = 'sine', destination = null, detune = 0) {
    this.init();
    if (!this.ctx) return;
    const dest = destination || this.sfxGain;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (detune !== 0) {
      osc.detune.setValueAtTime(detune, this.ctx.currentTime);
    }

    // Soft attack & exponential decay
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  // --- BACKGROUND STUDY MUSIC ---
  startMusic() {
    this.init();
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.currentChordIndex = 0;
    this.musicStep = 0;

    const playBeat = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      
      const chord = this.chordProgressions[this.currentChordIndex];
      const now = this.ctx.currentTime;

      // Every 4 beats, play warm pad chord
      if (this.musicStep % 4 === 0) {
        chord.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq / (idx === 0 ? 2 : 1), now); // bass on root

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + 0.8);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.musicGain);

          osc.start(now);
          osc.stop(now + 3.0);
        });
      }

      // Gentle melodic arpeggio note
      const noteFreq = chord[(this.musicStep * 2) % chord.length];
      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();
      const arpFilter = this.ctx.createBiquadFilter();

      arpOsc.type = 'sine';
      arpOsc.frequency.setValueAtTime(noteFreq, now);

      arpFilter.type = 'lowpass';
      arpFilter.frequency.setValueAtTime(1200, now);

      arpGain.gain.setValueAtTime(0.001, now);
      arpGain.gain.linearRampToValueAtTime(0.04, now + 0.04);
      arpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      arpOsc.connect(arpFilter);
      arpFilter.connect(arpGain);
      arpGain.connect(this.musicGain);

      arpOsc.start(now);
      arpOsc.stop(now + 0.7);

      this.musicStep++;
      if (this.musicStep % 8 === 0) {
        this.currentChordIndex = (this.currentChordIndex + 1) % this.chordProgressions.length;
      }
    };

    // Play at 85 BPM (~705ms per beat)
    playBeat();
    this.musicInterval = setInterval(playBeat, 705);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  toggleMusic() {
    if (this.isMusicPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isMusicPlaying;
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1.0, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // --- SOUND EFFECTS ---

  // Countdown timer tick (regular or urgent ticking)
  playTimerTick(isUrgent = false) {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (isUrgent) {
      // High-pitched urgent double-click
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.08);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else {
      // Gentle wooden clock tick
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    }

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Correct answer chime (bright harmonious arpeggio)
  playCorrect() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.45);
      }, idx * 75);
    });
  }

  // Incorrect answer sound (subtle low thud)
  playIncorrect() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.3);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.38);
  }

  // Level Up / Exam Victory Fanfare
  playLevelUp() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const melody = [
      { f: 392.00, d: 0.12 }, // G4
      { f: 523.25, d: 0.12 }, // C5
      { f: 659.25, d: 0.12 }, // E5
      { f: 783.99, d: 0.25 }, // G5
      { f: 659.25, d: 0.12 }, // E5
      { f: 1046.50, d: 0.60 } // C6
    ];

    let delay = 0;
    melody.forEach((note) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.f, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note.d);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + note.d + 0.05);
      }, delay);
      delay += note.d * 1000 + 40;
    });
  }

  // Gentle tactile UI click
  playClick() {
    this.init();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.03);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }
}

// Global audio singleton
window.alphaAudio = new AlphaAudioEngine();

/* --- UPBEAT NO-COPYRIGHT DUEL MUSIC & LOSE SFX (Procedural Web Audio) --- */
AlphaAudioEngine.prototype.startDuelMusic = function() {
  this.init();
  this.stopMusic();
  this.stopDuelMusic();
  this.isDuelMusicPlaying = true;
  this.duelStep = 0;

  // Cheerful C-major bouncy synth progression (100% original / no copyright)
  const bassNotes = [130.81, 130.81, 164.81, 196.00, 146.83, 146.83, 196.00, 164.81];
  const leadNotes = [
    523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 880.00, 783.99,
    659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.50, 783.99
  ];

  const playStep = () => {
    if (!this.isDuelMusicPlaying || !this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Bouncy bass
    const bassFreq = bassNotes[this.duelStep % bassNotes.length];
    const bOsc = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    bOsc.type = 'triangle';
    bOsc.frequency.setValueAtTime(bassFreq, now);
    bGain.gain.setValueAtTime(0.001, now);
    bGain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    bOsc.connect(bGain);
    bGain.connect(this.musicGain);
    bOsc.start(now);
    bOsc.stop(now + 0.24);

    // Playful marimba-like lead
    const leadFreq = leadNotes[this.duelStep % leadNotes.length];
    const lOsc = this.ctx.createOscillator();
    const lGain = this.ctx.createGain();
    lOsc.type = 'sine';
    lOsc.frequency.setValueAtTime(leadFreq, now);
    lGain.gain.setValueAtTime(0.001, now);
    lGain.gain.linearRampToValueAtTime(0.06, now + 0.015);
    lGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    lOsc.connect(lGain);
    lGain.connect(this.musicGain);
    lOsc.start(now);
    lOsc.stop(now + 0.21);

    this.duelStep++;
  };

  playStep();
  this.duelMusicInterval = setInterval(playStep, 235); // ~128 BPM eighth-note feel
};

AlphaAudioEngine.prototype.stopDuelMusic = function() {
  this.isDuelMusicPlaying = false;
  if (this.duelMusicInterval) {
    clearInterval(this.duelMusicInterval);
    this.duelMusicInterval = null;
  }
};

AlphaAudioEngine.prototype.playLoseTone = function() {
  this.init();
  if (!this.ctx || this.isMuted) return;
  const notes = [392.00, 349.23, 329.63, 261.63]; // G4 -> F4 -> E4 -> C4 gentle droop
  notes.forEach((f, idx) => {
    setTimeout(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }, idx * 140);
  });
};
