const NOTE_FREQ = {
    C3: 130.81,
    D3: 146.83,
    E3: 164.81,
    F3: 174.61,
    G3: 196.0,
    A3: 220.0,
    B3: 246.94,
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.0,
    B5: 987.77,
    C6: 1046.5
};
const PATTERNS = {
    explore: {
        bpm: 138,
        leadWave: 'triangle',
        lead: [
            'C5',
            null,
            'E5',
            'G5',
            'A5',
            null,
            'G5',
            null,
            'F5',
            'E5',
            'D5',
            'E5',
            'C5',
            null,
            'G4',
            null,
            'A4',
            'C5',
            'D5',
            'E5',
            'G5',
            null,
            'E5',
            'D5',
            'C5',
            'D5',
            'E5',
            'G5',
            'A5',
            null,
            'G5',
            null,
            'C6',
            null,
            'A5',
            'G5',
            'E5',
            null,
            'G5',
            'A5',
            'G5',
            'F5',
            'E5',
            'D5',
            'C5',
            null,
            'E5',
            null,
            'D5',
            'E5',
            'F5',
            'A5',
            'G5',
            'E5',
            'D5',
            'B4',
            'C5',
            null,
            'G5',
            null,
            'C6',
            null,
            null,
            null
        ],
        bass: [
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'F3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'A3',
            null,
            'E3',
            null,
            'G3',
            null,
            'D3',
            null,
            'C3',
            null,
            'E3',
            null,
            'G3',
            null,
            'G3',
            null,
            'F3',
            null,
            'C4',
            null,
            'C3',
            null,
            'G3',
            null,
            'G3',
            null,
            'D3',
            null,
            'A3',
            null,
            'E3',
            null,
            'D3',
            null,
            'F3',
            null,
            'G3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            null,
            null
        ]
    },
    boss: {
        bpm: 146,
        leadWave: 'square',
        lead: [
            'A4',
            'C5',
            'E5',
            'A5',
            'G5',
            null,
            'E5',
            'D5',
            'C5',
            'D5',
            'E5',
            'G5',
            'A5',
            null,
            null,
            null,
            'F5',
            'E5',
            'D5',
            'C5',
            'D5',
            'E5',
            'G5',
            null,
            'E5',
            'D5',
            'C5',
            'B4',
            'A4',
            null,
            'E5',
            null,
            'A4',
            'C5',
            'E5',
            'A5',
            'B5',
            'A5',
            'G5',
            'E5',
            'F5',
            'G5',
            'A5',
            'G5',
            'E5',
            null,
            'C5',
            null,
            'D5',
            'F5',
            'A5',
            'G5',
            'E5',
            'C5',
            'D5',
            'E5',
            'A5',
            null,
            'E5',
            null,
            'A5',
            null,
            null,
            null
        ],
        bass: [
            'A3',
            null,
            'E3',
            'A3',
            'G3',
            null,
            'D3',
            'G3',
            'F3',
            null,
            'C3',
            'F3',
            'E3',
            null,
            'E3',
            null,
            'D3',
            null,
            'A3',
            'D3',
            'G3',
            null,
            'D3',
            'G3',
            'C3',
            null,
            'E3',
            'G3',
            'A3',
            null,
            'E3',
            null,
            'A3',
            null,
            'E3',
            'A3',
            'G3',
            null,
            'D3',
            'G3',
            'F3',
            null,
            'C3',
            'F3',
            'C3',
            null,
            'G3',
            null,
            'D3',
            null,
            'F3',
            'A3',
            'E3',
            null,
            'E3',
            null,
            'A3',
            null,
            'E3',
            null,
            'A3',
            null,
            null,
            null
        ]
    },
    nakayoshi: {
        bpm: 132,
        leadWave: 'sine',
        lead: [
            'E5',
            'G5',
            'C6',
            null,
            'A5',
            'G5',
            'E5',
            null,
            'F5',
            'A5',
            'G5',
            'E5',
            'D5',
            null,
            null,
            null,
            'D5',
            'F5',
            'B5',
            null,
            'A5',
            'G5',
            'F5',
            null,
            'E5',
            'G5',
            'A5',
            'G5',
            'E5',
            null,
            null,
            null,
            'C5',
            'E5',
            'G5',
            'C6',
            'B5',
            'A5',
            'G5',
            null,
            'A5',
            'G5',
            'F5',
            'E5',
            'D5',
            null,
            'G5',
            null,
            'E5',
            'G5',
            'A5',
            'C6',
            'B5',
            'G5',
            'A5',
            'B5',
            'C6',
            null,
            'G5',
            null,
            'C6',
            null,
            null,
            null
        ],
        bass: [
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'F3',
            null,
            'C4',
            null,
            'G3',
            null,
            'D3',
            null,
            'G3',
            null,
            'D3',
            null,
            'G3',
            null,
            'D3',
            null,
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            'E3',
            null,
            'G3',
            null,
            'C3',
            null,
            'F3',
            null,
            'A3',
            null,
            'G3',
            null,
            'D3',
            null,
            'C3',
            null,
            'F3',
            null,
            'G3',
            null,
            'G3',
            null,
            'C3',
            null,
            'G3',
            null,
            'C3',
            null,
            null,
            null
        ]
    }
};
export class SoundEngine {
    ctx = null;
    masterGain = null;
    bgmGain = null;
    sfxGain = null;
    muted = false;
    currentTrack = 'none';
    stepIndex = 0;
    timerId = null;
    stepCooldown = 0;
    constructor(initialMuted = false){
        this.muted = initialMuted;
    }
    ensureContext() {
        if (typeof window === 'undefined') return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.72;
            this.masterGain.connect(this.ctx.destination);
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.24;
            this.bgmGain.connect(this.masterGain);
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.55;
            this.sfxGain.connect(this.masterGain);
        }
        return this.ctx;
    }
    unlock() {
        const ctx = this.ensureContext();
        if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(()=>{});
        }
    }
    isMuted() {
        return this.muted;
    }
    setMuted(m) {
        this.muted = m;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.02);
        }
    }
    toggleMute() {
        this.setMuted(!this.muted);
        return this.muted;
    }
    setBgm(track) {
        if (this.currentTrack === track && this.timerId !== null) return;
        this.currentTrack = track;
        if (this.timerId !== null) {
            window.clearInterval(this.timerId);
            this.timerId = null;
        }
        if (track === 'none') return;
        this.stepIndex = 0;
        const pat = PATTERNS[track];
        const eighthMs = 60 / pat.bpm / 2 * 1000;
        this.timerId = window.setInterval(()=>{
            if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
            this.playBgmStep(pat, this.stepIndex);
            this.stepIndex = (this.stepIndex + 1) % pat.lead.length;
        }, eighthMs);
    }
    playBgmStep(pat, step) {
        const ctx = this.ctx;
        const out = this.bgmGain;
        if (!ctx || !out) return;
        const now = ctx.currentTime;
        const leadNote = pat.lead[step];
        const bassNote = pat.bass[step];
        if (leadNote && NOTE_FREQ[leadNote]) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = pat.leadWave;
            osc.frequency.setValueAtTime(NOTE_FREQ[leadNote], now);
            const peak = pat.leadWave === 'square' ? 0.14 : 0.28;
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(peak, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain).connect(out);
            osc.start(now);
            osc.stop(now + 0.24);
        }
        if (bassNote && NOTE_FREQ[bassNote]) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(NOTE_FREQ[bassNote], now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.32, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain).connect(out);
            osc.start(now);
            osc.stop(now + 0.2);
        }
        if (step % 4 === 0) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.connect(gain).connect(out);
            osc.start(now);
            osc.stop(now + 0.1);
        }
        if (step % 2 === 1) {
            const bufSize = Math.floor(ctx.sampleRate * 0.03);
            const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for(let i = 0; i < bufSize; i++){
                data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buf;
            const hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 6500;
            const gain = ctx.createGain();
            gain.gain.value = 0.09;
            noise.connect(hp).connect(gain).connect(out);
            noise.start(now);
        }
    }
    playTone(freq, duration, type, volume = 0.3, delay = 0, slideTo) {
        const ctx = this.ensureContext();
        const out = this.sfxGain;
        if (!ctx || !out || this.muted) return;
        if (ctx.state === 'suspended') {
            ctx.resume().catch(()=>{});
        }
        const start = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        if (slideTo !== undefined) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
        }
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain).connect(out);
        osc.start(start);
        osc.stop(start + duration + 0.02);
    }
    playTap() {
        this.playTone(540, 0.08, 'sine', 0.25, 0, 780);
    }
    playStep() {
        const now = performance.now();
        if (now - this.stepCooldown < 240) return;
        this.stepCooldown = now;
        this.playTone(170 + Math.random() * 40, 0.045, 'triangle', 0.12, 0, 95);
    }
    playCorrect() {
        this.playTone(523.25, 0.12, 'triangle', 0.35, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.35, 0.08);
        this.playTone(783.99, 0.14, 'triangle', 0.38, 0.16);
        this.playTone(1046.5, 0.32, 'sine', 0.42, 0.24);
    }
    playWrong() {
        this.playTone(349.23, 0.15, 'sine', 0.26, 0, 310);
        this.playTone(293.66, 0.22, 'sine', 0.24, 0.14, 265);
    }
    playClueGet() {
        const notes = [
            523.25,
            587.33,
            659.25,
            783.99,
            1046.5,
            1318.5
        ];
        notes.forEach((n, idx)=>{
            this.playTone(n, 0.18, 'triangle', 0.34, idx * 0.065);
        });
    }
    playVictory() {
        const seq = [
            [
                523.25,
                0.12,
                0.0
            ],
            [
                659.25,
                0.12,
                0.11
            ],
            [
                783.99,
                0.12,
                0.22
            ],
            [
                1046.5,
                0.22,
                0.34
            ],
            [
                783.99,
                0.12,
                0.56
            ],
            [
                1046.5,
                0.45,
                0.68
            ]
        ];
        for (const [f, d, t] of seq){
            this.playTone(f, d, 'triangle', 0.4, t);
            this.playTone(f * 0.5, d, 'sine', 0.22, t);
        }
    }
    playMoruPui() {
        this.playTone(980, 0.13, 'sine', 0.3, 0, 1520);
        this.playTone(1040, 0.16, 'sine', 0.32, 0.15, 1680);
    }
    playMogu() {
        for(let i = 0; i < 3; i++){
            this.playTone(320 + i * 35, 0.07, 'triangle', 0.26, i * 0.12, 460);
        }
    }
}
