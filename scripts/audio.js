import { TRACKS } from './config.js';

const DEFAULTS = { master: 0.75, music: 0.13, sfx: 0.54, muted: false };

class AudioDirector {
  constructor() {
    this.settings = this.load();
    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = 'metadata';
    this.audio.volume = 0;
    this.currentScene = 'entry';
    this.audio.src = TRACKS.entry;
    this.ctx = null;
    this.fadeFrame = 0;
    this.unlocked = false;
    document.addEventListener('visibilitychange', () => this.handleVisibility());
    const startAudio = async () => {
      if (this.unlocked) return;
      await this.unlock();
      if (this.settings.muted) return;
      try { await this.audio.play(); await this.fadeTo(this.effectiveMusic(), 420); }
      catch { this.renderStatus(); }
    };
    document.addEventListener('pointerdown', startAudio, { once: true, capture: true });
    document.addEventListener('keydown', startAudio, { once: true, capture: true });
  }

  load() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('stranger-talk-audio-v2') || '{}') }; }
    catch { return { ...DEFAULTS }; }
  }

  save() { localStorage.setItem('stranger-talk-audio-v2', JSON.stringify(this.settings)); }
  effectiveMusic() { return this.settings.muted ? 0 : this.settings.master * this.settings.music * 0.42; }
  effectiveSfx() { return this.settings.muted ? 0 : this.settings.master * this.settings.sfx; }

  async unlock() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.unlocked = true;
  }

  async setScene(scene) {
    if (!TRACKS[scene] || this.currentScene === scene) return;
    this.currentScene = scene;
    const shouldPlay = this.unlocked && !this.settings.muted;
    await this.fadeTo(0, 280);
    this.audio.src = TRACKS[scene];
    this.audio.currentTime = 0;
    if (shouldPlay) {
      try { await this.audio.play(); await this.fadeTo(this.effectiveMusic(), 700); }
      catch { this.renderStatus(); }
    }
  }

  async toggle() {
    await this.unlock();
    this.settings.muted = !this.settings.muted;
    this.save();
    if (this.settings.muted) await this.fadeTo(0, 220);
    else {
      try { await this.audio.play(); await this.fadeTo(this.effectiveMusic(), 420); }
      catch { /* user can retry */ }
    }
    this.renderStatus();
  }

  openSettings() {
    this.renderStatus();
    document.getElementById('audioDialog')?.showModal();
  }

  setLevel(key, value) {
    if (!['master', 'music', 'sfx'].includes(key)) return;
    this.settings[key] = Number(value);
    this.save();
    this.audio.volume = this.effectiveMusic();
  }

  fadeTo(target, duration = 400) {
    cancelAnimationFrame(this.fadeFrame);
    const from = this.audio.volume;
    const started = performance.now();
    return new Promise(resolve => {
      const tick = now => {
        const t = Math.min(1, (now - started) / duration);
        this.audio.volume = Math.max(0, Math.min(1, from + (target - from) * (1 - Math.pow(1 - t, 3))));
        if (t < 1) this.fadeFrame = requestAnimationFrame(tick);
        else resolve();
      };
      this.fadeFrame = requestAnimationFrame(tick);
    });
  }

  tone({ frequency = 220, endFrequency = frequency, duration = 0.12, type = 'sine', volume = 0.16 } = {}) {
    if (!this.unlocked || !this.ctx || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(Math.max(0.0001, volume * this.effectiveSfx()), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now); osc.stop(now + duration + 0.02);
  }

  cue(name) {
    const cues = {
      tap: [{ frequency: 320, endFrequency: 360, duration: 0.045, type: 'sine', volume: 0.06 }],
      step: [{ frequency: 260, endFrequency: 330, duration: 0.06, type: 'triangle', volume: 0.075 }],
      back: [{ frequency: 330, endFrequency: 250, duration: 0.07, type: 'triangle', volume: 0.07 }],
      confirm: [
        { frequency: 392, endFrequency: 440, duration: 0.07, type: 'sine', volume: 0.085 },
        { frequency: 523, endFrequency: 587, duration: 0.09, type: 'sine', volume: 0.07 }
      ],
      enter: [{ frequency: 92, endFrequency: 184, duration: 0.7, type: 'sine', volume: 0.22 }],
      door: [{ frequency: 140, endFrequency: 70, duration: 0.35, type: 'triangle', volume: 0.16 }],
      select: [{ frequency: 540, endFrequency: 620, duration: 0.07, type: 'sine', volume: 0.12 }],
      reveal: [{ frequency: 110, endFrequency: 460, duration: 0.24, type: 'triangle', volume: 0.18 }],
      consequence: [{ frequency: 82, endFrequency: 42, duration: 0.8, type: 'sawtooth', volume: 0.16 }],
      timer: [{ frequency: 880, endFrequency: 880, duration: 0.18, type: 'square', volume: 0.12 }],
      report: [{ frequency: 220, endFrequency: 440, duration: 0.8, type: 'sine', volume: 0.18 }]
    };
    (cues[name] || []).forEach((cue, index) => setTimeout(() => this.tone(cue), index * 90));
  }

  handleVisibility() {
    if (document.hidden) this.fadeTo(0, 250);
    else if (!this.settings.muted && this.unlocked) this.fadeTo(this.effectiveMusic(), 450);
  }

  renderStatus() {
    const label = document.getElementById('signalLabel');
    const state = this.settings.muted ? 'SIGNAL MUTED' : 'SIGNAL ONLINE';
    if (label) label.textContent = state;
    const stateLabel = document.getElementById('audioState');
    const toggle = document.getElementById('audioToggle');
    const music = document.getElementById('musicLevel');
    const sfx = document.getElementById('sfxLevel');
    if (stateLabel) stateLabel.textContent = state;
    if (toggle) toggle.setAttribute('aria-pressed', String(!this.settings.muted));
    if (music) music.value = String(Math.round(this.settings.music * 100));
    if (sfx) sfx.value = String(Math.round(this.settings.sfx * 100));
    const musicValue = document.getElementById('musicValue');
    const sfxValue = document.getElementById('sfxValue');
    if (musicValue) musicValue.textContent = String(Math.round(this.settings.music * 100));
    if (sfxValue) sfxValue.textContent = String(Math.round(this.settings.sfx * 100));
  }
}

export const audioDirector = new AudioDirector();
