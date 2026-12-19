export class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;

        this.masterVol = 0.75;
        this.musicVol = 0.65;
        this.sfxVol = 0.85;
        this.muted = false;

        this.currentTrack = null;
        this.musicTimer = null;
        this.stepIndex = 0;
    }

    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this._applyVolumes();
    }

    setVolumes({ master, music, sfx, muted }) {
        if (master !== undefined) this.masterVol = master;
        if (music !== undefined) this.musicVol = music;
        if (sfx !== undefined) this.sfxVol = sfx;
        if (muted !== undefined) this.muted = muted;
        this._applyVolumes();
    }

    _applyVolumes() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVol, now, 0.04);
        this.musicGain.gain.setTargetAtTime(this.musicVol * 0.35, now, 0.08);
        this.sfxGain.gain.setTargetAtTime(this.sfxVol, now, 0.04);
    }

    playMusic(trackId) {
        if (this.currentTrack === trackId) return;
        this.currentTrack = trackId;
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
        if (!this.ctx) return;

        const scales = {
            menu: [220, 261.63, 293.66, 329.63, 392, 440],
            world1: [196, 233.08, 261.63, 293.66, 349.23, 392],
            world2: [174.61, 207.65, 233.08, 261.63, 311.13, 349.23],
            world3: [261.63, 311.13, 392, 466.16, 523.25, 622.25],
            world4: [164.81, 196, 220, 246.94, 293.66, 329.63],
            world5: [146.83, 174.61, 220, 261.63, 293.66, 349.23],
            boss: [130.81, 155.56, 185.0, 196.0, 233.08, 261.63]
        };

        const scale = scales[trackId] || scales.world1;
        const tempoMs = trackId === 'boss' ? 320 : 640;

        this.musicTimer = setInterval(() => {
            if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
            const note = scale[(this.stepIndex * 3 + (this.stepIndex % 2)) % scale.length];
            const bass = scale[0] * 0.5;
            this._playPadNote(note, trackId === 'boss' ? 'sawtooth' : 'triangle', tempoMs / 1000 * 1.4, 0.14);
            if (this.stepIndex % 4 === 0) {
                this._playPadNote(bass, 'sine', tempoMs / 1000 * 3.5, 0.22);
            }
            this.stepIndex++;
        }, tempoMs);
    }

    _playPadNote(freq, type, duration, vol) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + duration + 0.05);
    }

    playSfx(name) {
        if (!this.ctx || this.muted) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const now = this.ctx.currentTime;

        switch (name) {
            case 'slash':
                this._sweep(520, 150, 0.12, 'sawtooth', 0.22);
                break;
            case 'hit':
                this._sweep(220, 65, 0.14, 'square', 0.28);
                break;
            case 'jump':
                this._sweep(190, 420, 0.14, 'sine', 0.18);
                break;
            case 'land':
                this._sweep(120, 50, 0.09, 'triangle', 0.16);
                break;
            case 'step':
                this._sweep(110, 75, 0.05, 'triangle', 0.06);
                break;
            case 'lantern':
                this._sweep(380, 760, 0.22, 'sine', 0.18);
                break;
            case 'pulse':
                this._sweep(260, 880, 0.35, 'sine', 0.28);
                this._sweep(520, 1040, 0.35, 'triangle', 0.14);
                break;
            case 'shard':
                this._sweep(660, 1320, 0.18, 'sine', 0.2);
                break;
            case 'damage':
                this._sweep(180, 55, 0.22, 'sawtooth', 0.3);
                break;
            case 'door':
                this._sweep(95, 210, 0.45, 'triangle', 0.22);
                break;
            case 'boss_attack':
                this._sweep(150, 45, 0.3, 'sawtooth', 0.28);
                break;
            case 'victory':
                [440, 554.37, 659.25, 880].forEach((f, i) => {
                    setTimeout(() => this._playTone(f, 0.35, 'triangle', 0.2), i * 110);
                });
                break;
            default:
                this._playTone(440, 0.1, 'sine', 0.1, now);
        }
    }

    _sweep(startFreq, endFreq, dur, type, vol) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }

    _playTone(freq, dur, type, vol) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }
}
