/* =========================================================================
   Web Audio API - ශබ්ද ප්‍රයෝග සහ පසුබිම් සංගීතය
   ========================================================================= */
const AudioEngine = {
    ctx: null,
    sfxEnabled: true,
    musicEnabled: localStorage.getItem('sankhya_music') !== '0',
    musicInterval: null,
    noteIndex: 0,

    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
    },

    playTone(freq, type = 'sine', duration = 0.25, volume = 0.2, delay = 0) {
        if (!this.sfxEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    },

    click() { this.playTone(520, 'sine', 0.09, 0.15); },

    correct() {
        this.playTone(523.25, 'triangle', 0.22, 0.22, 0.00);
        this.playTone(659.25, 'triangle', 0.22, 0.22, 0.08);
        this.playTone(783.99, 'triangle', 0.22, 0.22, 0.16);
        this.playTone(1046.50, 'sine', 0.45, 0.25, 0.24);
    },

    wrong() {
        this.playTone(220, 'sawtooth', 0.18, 0.12, 0.00);
        this.playTone(185, 'sawtooth', 0.28, 0.12, 0.14);
    },

    error() {
        this.playTone(200, 'square', 0.12, 0.08, 0);
    },

    levelUp() {
        [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((n, i) =>
            this.playTone(n, 'triangle', 0.25, 0.2, i * 0.09));
    },

    victory() {
        const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
        const times = [0, 0.12, 0.24, 0.36, 0.52, 0.66];
        notes.forEach((n, i) => this.playTone(n, 'triangle', 0.35, 0.22, times[i]));
    },

    /* පසුබිම් සංගීතය: සෙමින් වැයෙන pentatonic kalimba තනුවක් */
    startBgMusic() {
        if (this.musicInterval) return;
        this.init();
        const melody = [
            261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 392.00,
            440.00, 523.25, 440.00, 392.00, 329.63, 293.66, 329.63, 261.63
        ];
        const bass = { 0: 130.81, 4: 146.83, 8: 174.61, 12: 130.81 };

        const note = (freq, vol, len) => {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + len);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + len + 0.05);
        };

        this.musicInterval = setInterval(() => {
            if (!this.musicEnabled || document.hidden) return;
            if (!this.ctx || this.ctx.state !== 'running') return;
            const i = this.noteIndex % melody.length;
            this.noteIndex++;
            note(melody[i], 0.05, 0.7);
            if (bass[i]) note(bass[i], 0.045, 1.6);
        }, 520);
    }
};

/* සංගීත බොත්තම (අයිකනය පමණි) */
function renderMusicIcon() {
    const on = AudioEngine.musicEnabled;
    document.getElementById('music-on-icon').classList.toggle('hidden', !on);
    document.getElementById('music-off-icon').classList.toggle('hidden', on);
    const btn = document.getElementById('music-btn');
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'පසුබිම් සංගීතය නවත්වන්න' : 'පසුබිම් සංගීතය ධාවනය කරන්න';
}

function toggleMusic() {
    AudioEngine.init();
    AudioEngine.musicEnabled = !AudioEngine.musicEnabled;
    localStorage.setItem('sankhya_music', AudioEngine.musicEnabled ? '1' : '0');
    renderMusicIcon();
    if (AudioEngine.musicEnabled) AudioEngine.startBgMusic();
}

function toggleSFX() {
    AudioEngine.sfxEnabled = !AudioEngine.sfxEnabled;
    document.getElementById('sfx-icon').textContent = AudioEngine.sfxEnabled ? '🔊' : '🔈';
    if (AudioEngine.sfxEnabled) AudioEngine.click();
}

/* බ්‍රවුසර නීති නිසා ශබ්දය ආරම්භ කළ හැක්කේ පළමු ස්පර්ශයෙන් පසුවයි */
document.addEventListener('pointerdown', function firstTouch() {
    if (AudioEngine.musicEnabled) AudioEngine.startBgMusic();
    document.removeEventListener('pointerdown', firstTouch, true);
}, true);
