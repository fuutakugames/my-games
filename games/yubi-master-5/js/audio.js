/**
 * ゆびマスター！5（ファイブ）道場
 * Web Audio API プロシージャル BGM & 効果音シンセサイザー（外部音声ゼロ）
 */

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0, C7: 2093.0,
};

const BGM_TRACKS = {
  wa_pop: {
    tempo: 134,
    leadWave: 'triangle',
    bassWave: 'sine',
    melody: [
      'C5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
      'D5', null, 'E5', 'G5', 'E5', null, 'C5', null,
      'A5', null, 'G5', 'E5', 'G5', null, 'A5', 'C6',
      'A5', 'G5', 'E5', 'D5', 'C5', null, null, null,
    ],
    bass: [
      'C3', null, 'G3', null, 'A3', null, 'E3', null,
      'D3', null, 'G3', null, 'C3', null, 'G3', null,
      'F3', null, 'C4', null, 'G3', null, 'E3', null,
      'D3', null, 'G3', null, 'C3', null, 'G3', null,
    ],
    perc: [1, 0, 2, 0, 1, 0, 2, 2],
  },
  cafe_chill: {
    tempo: 102,
    leadWave: 'sine',
    bassWave: 'triangle',
    melody: [
      'E5', null, 'G5', null, 'B5', null, 'A5', 'G5',
      'F5', null, 'A5', null, 'G5', null, 'E5', null,
      'D5', null, 'F5', 'A5', 'G5', null, 'E5', 'C5',
      'D5', null, 'E5', null, 'C5', null, null, null,
    ],
    bass: [
      'C3', null, null, 'G3', 'A3', null, null, 'E3',
      'F3', null, null, 'C4', 'G3', null, null, 'D3',
      'D3', null, null, 'A3', 'G3', null, null, 'D3',
      'F3', null, 'G3', null, 'C3', null, null, null,
    ],
    perc: [0, 0, 2, 0, 0, 0, 2, 0],
  },
  dokidoki_battle: {
    tempo: 154,
    leadWave: 'square',
    bassWave: 'triangle',
    melody: [
      'A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'D5', 'C5',
      'D5', 'E5', 'G5', 'E5', 'A5', null, 'E5', null,
      'F5', 'E5', 'D5', 'C5', 'E5', 'G5', 'A5', 'C6',
      'B5', 'A5', 'G5', 'E5', 'A5', null, null, null,
    ],
    bass: [
      'A3', 'A3', 'E3', 'A3', 'G3', 'G3', 'D3', 'G3',
      'F3', 'F3', 'C3', 'F3', 'E3', 'E3', 'G3', 'E3',
      'F3', 'F3', 'C3', 'F3', 'G3', 'G3', 'D3', 'G3',
      'E3', 'G3', 'B3', 'E3', 'A3', null, 'E3', null,
    ],
    perc: [1, 2, 1, 2, 1, 2, 1, 2],
  },
  legend_champ: {
    tempo: 142,
    leadWave: 'triangle',
    bassWave: 'sawtooth',
    melody: [
      'D5', null, 'A5', 'G5', 'F5', 'E5', 'D5', 'A4',
      'C5', null, 'G5', 'F5', 'E5', null, 'A5', null,
      'A5', 'C6', 'D6', 'C6', 'A5', 'G5', 'F5', 'E5',
      'F5', 'G5', 'A5', 'C6', 'D6', null, null, null,
    ],
    bass: [
      'D3', null, 'A3', null, 'D3', null, 'A3', null,
      'C3', null, 'G3', null, 'A3', null, 'E3', null,
      'F3', null, 'C4', null, 'G3', null, 'D3', null,
      'A3', null, 'E3', null, 'D3', null, 'A3', null,
    ],
    perc: [1, 0, 1, 2, 1, 2, 1, 2],
  },
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.seGain = null;
    this.muted = false;
    this.bgmId = 'wa_pop';
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmPlaying = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.seGain = this.ctx.createGain();
      this.seGain.gain.value = 0.58;
      this.seGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  setBgmTrack(trackId) {
    if (!BGM_TRACKS[trackId]) trackId = 'wa_pop';
    const changed = this.bgmId !== trackId;
    this.bgmId = trackId;
    if (changed && this.bgmPlaying) {
      this.stopBgm();
      this.startBgm();
    }
  }

  startBgm() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.bgmStep = 0;

    const track = BGM_TRACKS[this.bgmId] || BGM_TRACKS.wa_pop;
    const stepMs = Math.round((60 / track.tempo / 2) * 1000);

    const tick = () => {
      if (!this.bgmPlaying || !this.ctx || this.ctx.state !== 'running') return;
      if (!this.muted) {
        this._playBgmStep(track, this.bgmStep);
      }
      this.bgmStep = (this.bgmStep + 1) % track.melody.length;
    };

    tick();
    this.bgmTimer = window.setInterval(tick, stepMs);
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _playBgmStep(track, step) {
    const now = this.ctx.currentTime;
    const stepSec = 60 / track.tempo / 2;

    const mNote = track.melody[step];
    if (mNote && NOTE_FREQ[mNote]) {
      this._tone({
        freq: NOTE_FREQ[mNote],
        type: track.leadWave,
        start: now,
        duration: stepSec * 0.85,
        gain: track.leadWave === 'square' ? 0.14 : 0.28,
        dest: this.bgmGain,
        lowpass: 2400,
      });
    }

    const bNote = track.bass[step];
    if (bNote && NOTE_FREQ[bNote]) {
      this._tone({
        freq: NOTE_FREQ[bNote],
        type: track.bassWave,
        start: now,
        duration: stepSec * 0.9,
        gain: track.bassWave === 'sawtooth' ? 0.12 : 0.26,
        dest: this.bgmGain,
        lowpass: 800,
      });
    }

    const p = track.perc[step % track.perc.length];
    if (p === 1) {
      // やさしい和太鼓・キック
      this._tone({
        freq: 140,
        endFreq: 55,
        type: 'sine',
        start: now,
        duration: 0.09,
        gain: 0.22,
        dest: this.bgmGain,
      });
    } else if (p === 2) {
      // かるい木魚・ハイハット
      this._tone({
        freq: 920,
        endFreq: 680,
        type: 'triangle',
        start: now,
        duration: 0.035,
        gain: 0.09,
        dest: this.bgmGain,
      });
    }
  }

  _tone({
    freq,
    endFreq = null,
    type = 'sine',
    start = 0,
    duration = 0.12,
    gain = 0.25,
    dest = null,
    lowpass = null,
  }) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(gain, start + Math.min(0.015, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    let lastNode = osc;
    if (lowpass) {
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(lowpass, start);
      lastNode.connect(flt);
      lastNode = flt;
    }
    lastNode.connect(g);
    g.connect(dest || this.seGain);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playTap() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 520, endFreq: 740, type: 'sine', start: t, duration: 0.065, gain: 0.24 });
  }

  playSelect() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 440, endFreq: 660, type: 'triangle', start: t, duration: 0.085, gain: 0.3 });
    this._tone({ freq: 660, endFreq: 880, type: 'sine', start: t + 0.045, duration: 0.075, gain: 0.2 });
  }

  playCancel() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 480, endFreq: 310, type: 'sine', start: t, duration: 0.08, gain: 0.22 });
  }

  playAttackHit() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 340, endFreq: 580, type: 'triangle', start: t, duration: 0.09, gain: 0.34 });
    this._tone({ freq: 190, endFreq: 95, type: 'sine', start: t, duration: 0.1, gain: 0.32 });
  }

  playRollover() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone({
        freq: f,
        type: 'triangle',
        start: t + i * 0.055,
        duration: 0.12,
        gain: 0.26,
      });
    });
  }

  playExact5() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    // シャキーン＋キラキラ和音
    this._tone({ freq: 240, endFreq: 90, type: 'sine', start: t, duration: 0.15, gain: 0.36 });
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((f, i) => {
      this._tone({
        freq: f,
        type: i % 2 === 0 ? 'triangle' : 'sine',
        start: t + 0.03 + i * 0.04,
        duration: 0.28,
        gain: 0.25,
      });
    });
  }

  playSplit(isRevive = false) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const arp = isRevive
      ? [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66]
      : [440.0, 554.37, 659.25, 880.0];
    arp.forEach((f, i) => {
      this._tone({
        freq: f,
        type: 'triangle',
        start: t + i * 0.05,
        duration: isRevive ? 0.24 : 0.14,
        gain: 0.26,
      });
    });
  }

  playSuddenDeath() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 180, endFreq: 70, type: 'sine', start: t, duration: 0.18, gain: 0.42 });
    this._tone({ freq: 180, endFreq: 65, type: 'sine', start: t + 0.2, duration: 0.24, gain: 0.44 });
    this._tone({ freq: 783.99, type: 'triangle', start: t + 0.22, duration: 0.35, gain: 0.28 });
    this._tone({ freq: 1046.5, type: 'triangle', start: t + 0.34, duration: 0.42, gain: 0.3 });
  }

  playRoundWin() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const seq = [
      [523.25, 0.0, 0.12],
      [659.25, 0.1, 0.12],
      [783.99, 0.2, 0.14],
      [1046.5, 0.32, 0.38],
    ];
    for (const [f, offset, dur] of seq) {
      this._tone({ freq: f, type: 'triangle', start: t + offset, duration: dur, gain: 0.3 });
    }
  }

  playRoundLose() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const seq = [
      [440.0, 0.0, 0.15],
      [392.0, 0.14, 0.15],
      [349.23, 0.28, 0.28],
    ];
    for (const [f, offset, dur] of seq) {
      this._tone({ freq: f, type: 'sine', start: t + offset, duration: dur, gain: 0.24 });
    }
  }

  playMatchWin() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const seq = [
      [523.25, 0.0, 0.12],
      [659.25, 0.11, 0.12],
      [783.99, 0.22, 0.12],
      [1046.5, 0.34, 0.2],
      [783.99, 0.52, 0.12],
      [1046.5, 0.64, 0.52],
    ];
    for (const [f, offset, dur] of seq) {
      this._tone({ freq: f, type: 'triangle', start: t + offset, duration: dur, gain: 0.32 });
      this._tone({ freq: f * 1.5, type: 'sine', start: t + offset, duration: dur * 0.8, gain: 0.12 });
    }
  }

  playMatchLose() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const seq = [
      [392.0, 0.0, 0.16],
      [349.23, 0.16, 0.16],
      [329.63, 0.32, 0.16],
      [293.66, 0.48, 0.35],
    ];
    for (const [f, offset, dur] of seq) {
      this._tone({ freq: f, type: 'sine', start: t + offset, duration: dur, gain: 0.24 });
    }
  }

  playCoin() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    this._tone({ freq: 1318.51, type: 'sine', start: t, duration: 0.08, gain: 0.22 });
    this._tone({ freq: 1760.0, type: 'sine', start: t + 0.055, duration: 0.16, gain: 0.24 });
  }

  playBuy() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', start: t + i * 0.05, duration: 0.18, gain: 0.26 });
    });
  }

  playTrophy() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', start: t + i * 0.06, duration: 0.24, gain: 0.28 });
    });
  }
}
