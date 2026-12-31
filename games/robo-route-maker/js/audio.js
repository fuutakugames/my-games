/**
 * Web Audio API synthesizer + toy-pop BGM + gentle Japanese Web Speech API guide.
 * Designed so rapid taps, retries, and mute toggles never duplicate BGM loops or throw errors.
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.unlocked = false;

    this.bgmTimerId = null;
    this.bgmStep = 0;
    this.bgmWanted = false;

    this.jaVoice = null;
    this.initVoiceList();
    this.bindVisibilityHandler();
  }

  initVoiceList() {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const pickVoice = () => {
        try {
          const voices = window.speechSynthesis.getVoices() || [];
          this.jaVoice =
            voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja') && v.localService) ||
            voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja')) ||
            null;
        } catch {
          this.jaVoice = null;
        }
      };
      pickVoice();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = pickVoice;
      }
    } catch {
      // Speech synthesis unavailable
    }
  }

  bindVisibilityHandler() {
    try {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopBgmTimerOnly();
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
          this.cancelSpeech();
        } else if (!this.muted && this.unlocked) {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          if (this.bgmWanted) {
            this.startBgm();
          }
        }
      });
    } catch {
      // Ignore in non-DOM contexts
    }
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    this.unlocked = true;
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore resume error
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.9, now, 0.02);
    }
    if (this.muted) {
      this.stopBgmTimerOnly();
      this.cancelSpeech();
    } else if (this.unlocked && this.bgmWanted) {
      this.unlock();
      this.startBgm();
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  startBgm() {
    this.bgmWanted = true;
    if (this.muted || !this.unlocked || document.hidden) return;
    if (this.bgmTimerId !== null) return; // Prevent duplicate schedulers

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Playful toy-pop 16-step melody in C major (frequencies in Hz)
    const melody = [
      523.25, 0, 659.25, 783.99,
      659.25, 0, 587.33, 659.25,
      523.25, 0, 440.0, 523.25,
      587.33, 659.25, 587.33, 0,
      523.25, 0, 659.25, 783.99,
      880.0, 0, 783.99, 659.25,
      587.33, 659.25, 783.99, 659.25,
      523.25, 0, 523.25, 0,
    ];
    const bass = [
      261.63, 0, 0, 0,
      196.0, 0, 0, 0,
      220.0, 0, 0, 0,
      196.0, 0, 246.94, 0,
      261.63, 0, 0, 0,
      174.61, 0, 0, 0,
      196.0, 0, 246.94, 0,
      261.63, 0, 196.0, 0,
    ];

    const stepMs = 240;
    const playStep = () => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.bgmStep % melody.length;
      const mFreq = melody[idx];
      const bFreq = bass[idx];

      if (mFreq > 0) {
        this.playTone(mFreq, now, 0.17, 'triangle', 0.16, this.bgmGain);
      }
      if (bFreq > 0) {
        this.playTone(bFreq, now, 0.24, 'sine', 0.18, this.bgmGain);
      }
      this.bgmStep = (this.bgmStep + 1) % melody.length;
    };

    this.bgmTimerId = window.setInterval(playStep, stepMs);
  }

  stopBgmTimerOnly() {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  stopBgm() {
    this.bgmWanted = false;
    this.stopBgmTimerOnly();
  }

  playTone(freq, startTime, duration, type = 'sine', peak = 0.25, dest = null) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      const attack = Math.min(0.015, duration * 0.2);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(dest || this.sfxGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  playButton() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(540, t, 0.07, 'triangle', 0.24);
    this.playTone(720, t + 0.035, 0.08, 'sine', 0.18);
  }

  playSelect() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(620, t, 0.06, 'sine', 0.2);
    this.playTone(840, t + 0.03, 0.07, 'triangle', 0.2);
  }

  playPlace() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(523.25, t, 0.08, 'triangle', 0.3);
    this.playTone(783.99, t + 0.045, 0.11, 'sine', 0.28);
  }

  playRemove() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(290, t + 0.12);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.26, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.14);
    } catch {
      // Ignore
    }
  }

  playGo() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, t + i * 0.055, 0.14, 'triangle', 0.26);
    });
  }

  playStep(stepIndex = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base = stepIndex % 2 === 0 ? 310 : 355;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    } catch {
      // Ignore
    }
  }

  playJump() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(250, t);
      osc.frequency.exponentialRampToValueAtTime(760, t + 0.22);
      osc.frequency.exponentialRampToValueAtTime(580, t + 0.34);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.32, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.38);
    } catch {
      // Ignore
    }
  }

  playLand() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(170, t, 0.09, 'triangle', 0.26);
    this.playTone(240, t + 0.02, 0.07, 'sine', 0.16);
  }

  playStar() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, t + i * 0.055, 0.24, 'sine', 0.24);
    });
  }

  playBump() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.13);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.24);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.42);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.32, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.46);
    } catch {
      // Ignore
    }
  }

  playChargeBeep(progress) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const freq = 420 + progress * 520;
    this.playTone(freq, t, 0.08, 'sine', 0.18);
  }

  playClear() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const seq = [
      { f: 523.25, at: 0.0, d: 0.14 },
      { f: 659.25, at: 0.1, d: 0.14 },
      { f: 783.99, at: 0.2, d: 0.14 },
      { f: 1046.5, at: 0.32, d: 0.45 },
      { f: 783.99, at: 0.32, d: 0.45 },
      { f: 659.25, at: 0.32, d: 0.45 },
    ];
    seq.forEach((n) => {
      this.playTone(n.f, t + n.at, n.d, 'triangle', 0.24);
    });
  }

  playUnlock() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1318.5, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, t + i * 0.075, 0.28, 'sine', 0.22);
    });
  }

  cancelSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore
    }
  }

  speak(text) {
    if (this.muted || !text) return;
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      if (this.jaVoice) {
        utter.voice = this.jaVoice;
      }
      utter.rate = 1.02;
      utter.pitch = 1.18;
      utter.volume = 0.9;
      window.speechSynthesis.speak(utter);
    } catch {
      // Speech synthesis not supported or blocked
    }
  }
}

export const sound = new SoundManager();
