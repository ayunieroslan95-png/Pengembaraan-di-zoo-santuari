import { AnimalId, ANIMAL_MAP } from '../data/animals';

const PLAYER_NAME_STORAGE_KEY = 'zoo_player_name';

export function cleanPlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 18);
}

/**
 * Personalizes zookeeper dialog & voice lines in warm, natural Bahasa Melayu
 * so the zookeeper calls the child by their chosen name every single time.
 */
export function personalizeZookeeperText(text: string, rawName?: string): string {
  const name = cleanPlayerName(rawName ?? '');
  if (!name || !text) return text;

  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) {
    return text;
  }

  let updated = text
    .replace(/\bkamu semua\b/gi, name)
    .replace(/\bawak\b/gi, (m) => (m[0] === 'A' ? name : name))
    .replace(/\bsayang\b/gi, name)
    .replace(/\bkamu\b/gi, name);

  if (new RegExp(`\\b${escaped}\\b`, 'i').test(updated)) {
    return updated;
  }

  const trimmed = updated.trim();
  const punctMatch = trimmed.match(/^(.*?)([!?.]+)$/);
  if (punctMatch) {
    const [, body, punct] = punctMatch;
    if (body.endsWith(',')) {
      return `${body} ${name}${punct}`;
    }
    return `${body}, ${name}${punct}`;
  }
  return `${trimmed}, ${name}!`;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmDuckFactor = 1.0;
  private isSpeaking = false;
  private musicMood: 'story' | 'play' = 'story';
  private speechToken = 0;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeAbort: AbortController | null = null;
  private ttsCache = new Map<string, string>();
  private prefetchQueue: string[] = [];
  private prefetchInFlight = new Set<string>();
  private prefetchRunning = false;
  private playerName = '';
  private pendingSpeech: {
    token: number;
    base64: string;
    onEnd?: () => void;
  } | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY);
        if (saved) this.playerName = cleanPlayerName(saved);
      } catch {
        // ignore storage errors
      }
    }
  }

  public setPlayerName(name: string) {
    const cleaned = cleanPlayerName(name);
    this.playerName = cleaned;
    if (typeof window !== 'undefined') {
      try {
        if (cleaned) {
          window.localStorage.setItem(PLAYER_NAME_STORAGE_KEY, cleaned);
        } else {
          window.localStorage.removeItem(PLAYER_NAME_STORAGE_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  public getPlayerName(): string {
    return this.playerName;
  }

  public setMusicMood(mood: 'story' | 'play') {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
  }

  private getBgmTargetGain(): number {
    return this.isSpeaking ? 0.11 : 0.72;
  }

  private updateBgmGainSmooth(immediate = false) {
    if (!this.ctx || !this.bgmGain) return;
    const target = this.muted ? 0 : this.getBgmTargetGain();
    const now = this.ctx.currentTime;
    try {
      this.bgmGain.gain.cancelScheduledValues(now);
      if (immediate) {
        this.bgmGain.gain.setValueAtTime(target, now);
      } else {
        this.bgmGain.gain.setTargetAtTime(target, now, this.isSpeaking ? 0.06 : 0.28);
      }
    } catch {
      // ignore scheduling errors
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && !this.bgmGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.getBgmTargetGain(), this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Called on first user gesture anywhere so music & queued AI speech run seamlessly */
  public unlockAudio() {
    if (this.muted) return;
    const ctx = this.getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume()
        .then(() => {
          this.flushPendingSpeech();
        })
        .catch(() => {});
    } else {
      this.flushPendingSpeech();
    }
    this.startAmbientMusic();
  }

  private flushPendingSpeech() {
    if (!this.pendingSpeech || this.muted) return;
    const pending = this.pendingSpeech;
    if (pending.token !== this.speechToken) {
      this.pendingSpeech = null;
      return;
    }
    this.pendingSpeech = null;
    this.isSpeaking = true;
    this.bgmDuckFactor = 0.22;
    this.updateBgmGainSmooth(false);
    void this.playWavBase64(pending.base64, pending.token, pending.onEnd);
  }

  private stopActiveSpeech() {
    this.speechToken++;
    this.pendingSpeech = null;
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
      } catch {
        // ignore if already stopped
      }
      this.activeSource = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopAmbientMusic();
      this.stopActiveSpeech();
      this.isSpeaking = false;
      this.bgmDuckFactor = 1.0;
      this.updateBgmGainSmooth(true);
    } else {
      this.startAmbientMusic();
      this.updateBgmGainSmooth(false);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private voicesLoaded = false;

  private ensureVoicesReady() {
    if (this.voicesLoaded || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voicesLoaded = true;
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    } catch {
      // ignore if unsupported
    }
  }

  private playMarimbaOrBell(
    ctx: AudioContext,
    out: AudioNode,
    now: number,
    freq: number,
    gainVal: number,
    brightBell = false
  ) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const og = ctx.createGain();
    const g = ctx.createGain();

    osc.type = brightBell ? 'sine' : 'triangle';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(brightBell ? freq * 2 : freq * 3, now);

    og.gain.setValueAtTime(brightBell ? 0.24 : 0.14, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (brightBell ? 0.28 : 0.22));

    osc.connect(g);
    overtone.connect(og);
    og.connect(g);
    g.connect(out);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.3);
    overtone.stop(now + 0.3);
  }

  private playSoftClap(ctx: AudioContext, out: AudioNode, now: number, volume: number) {
    this.synthBreathNoise(ctx, now, 0.065, 2200, 1400, 1.4, volume, 0.003, out);
  }

  /**
   * Dual-Mood Interactive Kids Music Engine:
   * - 'story': Lagu Tema "Pada Zaman Dahulu" in G Major with warm seruling, gambus, marimba sparkles & kompang
   * - 'play': Bouncy, upbeat kids' adventure Xylophone/Marimba + Glockenspiel + Walking Bass + Hand-Clap groove
   *           so children stay excited and never bored while answering Levels 1-3!
   * Routed through `this.bgmGain` so idle volume is lively (0.72) and ducks smoothly to 0.11 when speaking.
   */
  public startAmbientMusic() {
    if (this.muted || typeof window === 'undefined') return;
    this.ensureVoicesReady();
    const initialCtx = this.getContext();
    if (this.bgmTimer !== null) {
      if (initialCtx && initialCtx.state === 'suspended') {
        initialCtx.resume().catch(() => {});
      }
      return;
    }

    // Note frequencies
    const G3 = 196.0;
    const A3 = 220.0;
    const B3 = 246.94;
    const C4 = 261.63;
    const D4 = 293.66;
    const E4 = 329.63;
    const F4 = 349.23;
    const Fs4 = 369.99;
    const G4 = 392.0;
    const A4 = 440.0;
    const B4 = 493.88;
    const C5 = 523.25;
    const D5 = 587.33;
    const E5 = 659.25;
    const F5 = 698.46;
    const G5 = 783.99;
    const A5 = 880.0;

    // Track 1: "Pada Zaman Dahulu" cheerful Malay folk storytelling theme (96 steps)
    const storyLead: number[] = [
      D4, G4, A4, B4, C5, B4, A4, G4,
      A4, 0, Fs4, D4, G4, 0, D4, 0,
      G4, G4, A4, B4, B4, A4, G4, E4,
      E4, G4, A4, B4, A4, G4, Fs4, G4,
      D4, G4, A4, B4, D5, C5, B4, A4,
      B4, A4, G4, E4, G4, A4, G4, 0,
      G4, A4, B4, D5, C5, 0, B4, A4,
      B4, A4, G4, Fs4, G4, 0, D4, 0,
      C5, B4, C5, D5, E5, D5, C5, B4,
      A4, B4, C5, B4, A4, Fs4, G4, 0,
      C5, B4, A4, G4, A4, 0, Fs4, A4,
      G4, 0, B4, D5, G4, 0, 0, 0,
    ];

    // Track 2: Upbeat Bouncy Kids' Zoo Adventure Theme in C Major (96 steps — xylophone & marimba!)
    const playLead: number[] = [
      // Bar 1-2: Catchy hopping xylophone hook (C - G - F - G)
      C5, 0, E5, G5, E5, 0, C5, D5,
      E5, D5, C5, A4, G4, 0, A4, B4,
      // Bar 3-4: Playful rising skip (C - F - G - C)
      C5, E5, G5, E5, F5, E5, D5, C5,
      D5, G5, F5, D5, C5, 0, G4, 0,
      // Bar 5-6: Happy zoo parade bounce (F - C - D7 - G)
      F5, F5, E5, D5, E5, C5, A4, C5,
      D5, E5, F5, E5, D5, 0, G5, 0,
      // Bar 7-8: Sparkling question-time groove (C - F - G - C)
      E5, G5, A5, G5, F5, D5, B4, D5,
      C5, E5, G5, E5, C5, 0, 0, 0,
      // Bar 9-10: Joyful bridge (Am - F - G - C)
      A5, G5, E5, C5, F5, E5, D5, C5,
      B4, D5, G5, F5, E5, 0, C5, 0,
      // Bar 11-12: Exciting finale turnaround (F - G - C)
      F5, E5, D5, C5, D5, E5, F5, G5,
      E5, C5, G5, E5, C5, 0, G4, 0,
    ];

    const G2 = 98.0;
    const A2 = 110.0;
    const C3 = 130.81;
    const D3 = 146.83;
    const E3 = 164.81;
    const F2 = 87.31;
    const F3 = 174.61;

    const storyChords: { bass1: number; bass2: number; arp: number[] }[] = [
      { bass1: G2, bass2: D3, arp: [G3, B3, D4, G4] },
      { bass1: D3, bass2: A2, arp: [A3, D4, Fs4, A4] },
      { bass1: G2, bass2: D3, arp: [G3, B3, D4, G4] },
      { bass1: C3, bass2: G2, arp: [G3, C4, E4, G4] },
      { bass1: C3, bass2: G2, arp: [G3, C4, E4, G4] },
      { bass1: A2, bass2: D3, arp: [A3, D4, Fs4, A4] },
      { bass1: G2, bass2: C3, arp: [G3, B3, D4, G4] },
      { bass1: D3, bass2: G2, arp: [A3, D4, Fs4, G4] },
      { bass1: C3, bass2: G2, arp: [C4, E4, G4, B3] },
      { bass1: D3, bass2: G2, arp: [D4, Fs4, A4, G4] },
      { bass1: C3, bass2: A2, arp: [C4, E4, G4, A4] },
      { bass1: D3, bass2: G2, arp: [D4, Fs4, G4, B4] },
    ];

    const playChords: { bass1: number; bass2: number; arp: number[] }[] = [
      { bass1: C3, bass2: G2, arp: [C4, E4, G4, C5] },
      { bass1: G2, bass2: D3, arp: [B3, D4, G4, B4] },
      { bass1: C3, bass2: F2, arp: [C4, E4, F4, A4] },
      { bass1: G2, bass2: C3, arp: [D4, G4, C4, E4] },
      { bass1: F2, bass2: C3, arp: [F4, A4, C5, E4] },
      { bass1: D3, bass2: G2, arp: [D4, F4, A4, G4] },
      { bass1: C3, bass2: G2, arp: [E4, G4, D4, B3] },
      { bass1: C3, bass2: G2, arp: [C4, E4, G4, C5] },
      { bass1: A2, bass2: F2, arp: [A3, C4, E4, F4] },
      { bass1: G2, bass2: C3, arp: [B3, D4, G4, E4] },
      { bass1: F2, bass2: G2, arp: [F4, A4, D4, G4] },
      { bass1: C3, bass2: G2, arp: [C4, E4, G4, C5] },
    ];
    void E3;
    void F3;

    // Lively 242ms eighth-note groove (~124 BPM bouncy feel for kids!)
    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.getContext();
      if (!ctx || !this.bgmGain || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const out = this.bgmGain;
      const isPlayMood = this.musicMood === 'play';
      const lead = isPlayMood ? playLead : storyLead;
      const chords = isPlayMood ? playChords : storyChords;

      const idx = this.bgmStep % lead.length;
      const barIdx = Math.floor(idx / 8);
      const stepInBar = idx % 8;
      const bar = chords[barIdx];
      const duck = this.bgmDuckFactor;

      // 1. Melody Lead: Bright Xylophone/Glockenspiel in 'play' mood, Seruling + Marimba in 'story' mood
      const note = lead[idx];
      if (note > 0) {
        if (isPlayMood) {
          this.playMarimbaOrBell(ctx, out, now, note, 0.056 * duck, stepInBar % 2 === 0);
        } else {
          // Warm seruling + subtle cheerful marimba double on main beats
          const flute = ctx.createOscillator();
          const harmonic = ctx.createOscillator();
          const vib = ctx.createOscillator();
          const vibG = ctx.createGain();
          const g = ctx.createGain();
          const hg = ctx.createGain();

          flute.type = 'sine';
          harmonic.type = 'triangle';
          flute.frequency.setValueAtTime(note, now);
          harmonic.frequency.setValueAtTime(note * 2, now);

          vib.type = 'sine';
          vib.frequency.setValueAtTime(5.2, now);
          vibG.gain.setValueAtTime(2.8, now);
          vib.connect(vibG);
          vibG.connect(flute.frequency);

          hg.gain.setValueAtTime(0.14, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.048 * duck, now + 0.028);
          g.gain.exponentialRampToValueAtTime(0.0009, now + 0.23);

          flute.connect(g);
          harmonic.connect(hg);
          hg.connect(g);
          g.connect(out);

          vib.start(now);
          flute.start(now);
          harmonic.start(now);
          vib.stop(now + 0.25);
          flute.stop(now + 0.25);
          harmonic.stop(now + 0.25);

          if (stepInBar === 0 || stepInBar === 4) {
            this.playMarimbaOrBell(ctx, out, now, note, 0.025 * duck, true);
          }
        }
      }

      // 2. Bouncy Kalimba / Gambus Pluck Arpeggio on every step in play mode, offbeats in story mode
      if (isPlayMood || stepInBar % 2 === 1 || stepInBar === 0) {
        const arpFreq = bar.arp[stepInBar % bar.arp.length];
        this.playMarimbaOrBell(ctx, out, now, arpFreq, (isPlayMood ? 0.024 : 0.02) * duck, false);
      }

      // 3. Bouncy Bass Foundation (Root - Octave - Fifth bounce in play mood!)
      if (stepInBar === 0 || stepInBar === 4 || (isPlayMood && (stepInBar === 2 || stepInBar === 6))) {
        const bFreq =
          stepInBar === 0
            ? bar.bass1
            : stepInBar === 4
              ? bar.bass2
              : stepInBar === 2
                ? bar.bass1 * 2
                : bar.bass2 * 2;
        const bassOsc = ctx.createOscillator();
        const bg = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bFreq, now);
        bg.gain.setValueAtTime(0.001, now);
        bg.gain.linearRampToValueAtTime((stepInBar % 4 === 0 ? 0.052 : 0.03) * duck, now + 0.014);
        bg.gain.exponentialRampToValueAtTime(0.0009, now + 0.22);
        bassOsc.connect(bg);
        bg.connect(out);
        bassOsc.start(now);
        bassOsc.stop(now + 0.23);
      }

      // 4. Joyful Kompang + Playful Hand-Clap Rhythm ("dung - clap - tak - clap")
      if (stepInBar === 0 || stepInBar === 4) {
        const dung = ctx.createOscillator();
        const dg = ctx.createGain();
        dung.type = 'sine';
        dung.frequency.setValueAtTime(150, now);
        dung.frequency.exponentialRampToValueAtTime(68, now + 0.09);
        dg.gain.setValueAtTime((isPlayMood ? 0.034 : 0.028) * duck, now);
        dg.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
        dung.connect(dg);
        dg.connect(out);
        dung.start(now);
        dung.stop(now + 0.12);
      } else if (stepInBar === 2 || stepInBar === 6) {
        this.playSoftClap(ctx, out, now, (isPlayMood ? 0.026 : 0.017) * duck);
      } else if (stepInBar === 5 || (isPlayMood && stepInBar === 3)) {
        const tak = ctx.createOscillator();
        const tg = ctx.createGain();
        tak.type = 'triangle';
        tak.frequency.setValueAtTime(720, now);
        tak.frequency.exponentialRampToValueAtTime(360, now + 0.035);
        tg.gain.setValueAtTime(0.016 * duck, now);
        tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);
        tak.connect(tg);
        tg.connect(out);
        tak.start(now);
        tak.stop(now + 0.055);
      }

      // Soft shaker sparkle on offbeats
      if (stepInBar % 2 === 1) {
        this.synthBreathNoise(ctx, now, 0.04, 4800, 3200, 1.8, 0.01 * duck, 0.003, out);
      }

      this.bgmStep++;
    }, 242);
  }

  public stopAmbientMusic() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  /**
   * Converts stiff bookish Malay phrasing into relaxed, friendly everyday Malaysian speech ("santai, tak baku")
   * and avoids spelling uppercase words letter-by-letter.
   */
  private cleanTextForSpeech(text: string): string {
    return text
      .replace(/[–—]/g, ', ')
      .replace(/…|\.\.\./g, ', ')
      .replace(/(^|\s)1\.\s*/g, '$1Satu, ')
      .replace(/(^|\s)2\.\s*/g, '$1Dua, ')
      .replace(/(^|\s)3\.\s*/g, '$1Tiga, ')
      .replace(/\b1\b/g, 'satu')
      .replace(/\b2\b/g, 'dua')
      .replace(/\b3\b/g, 'tiga')
      .replace(/\b4\b/g, 'empat')
      .replace(/\b5\b/g, 'lima')
      .replace(/\btersebut\b/gi, 'tu')
      .replace(/\bhendaklah\b/gi, 'kena')
      .replace(/\bhendak\b/gi, 'nak')
      .replace(/\btelah\b/gi, 'dah')
      .replace(/\bagar\b/gi, 'supaya')
      .replace(/\bkesemua\b/gi, 'semua')
      .replace(/\btidak\b/gi, 'tak')
      .replace(/\badakah\b/gi, 'boleh tak')
      .replace(/\bapakah\b/gi, 'apa')
      .replace(/\bbagaimanakah\b/gi, 'macam mana')
      .replace(/\bmengapakah\b/gi, 'kenapa')
      .replace(/\bsahaja\b/gi, 'je')
      .replace(/\bkerana\b/gi, 'sebab')
      .replace(/\bjika\b/gi, 'kalau')
      .replace(/\bmari kita\b/gi, 'jom kita')
      .replace(/\bayuh\b/gi, 'jom')
      .replace(/\banda\b/gi, 'adik')
      .replace(/\b([A-Z]{2,})\b/g, (word) => word.toLowerCase())
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Strictly prioritizes Bahasa Melayu Standard (ms-MY / ms) male voices first
   * (never accidentally selecting Indonesian id-ID when any Bahasa Melayu voice exists).
   */
  private selectMaleZookeeperVoice(voices: SpeechSynthesisVoice[]): {
    voice: SpeechSynthesisVoice | null;
    isNativeMale: boolean;
  } {
    const maleHints = [
      'osman',
      'rizal',
      'azman',
      'razak',
      'danial',
      'daniel',
      'amir',
      'faris',
      'hakim',
      'faiz',
      'hafiz',
      'syafiq',
      'arif',
      'male',
      'lelaki',
      'laki',
      'man',
      'david',
      'mark',
      'george',
      'alex',
    ];
    const femaleHints = [
      'yasmin',
      'gadis',
      'siti',
      'amira',
      'aisyah',
      'nur',
      'female',
      'woman',
      'wanita',
      'perempuan',
      'samantha',
      'zira',
      'karen',
      'mei',
      'damayanti',
    ];

    const isMalayLang = (v: SpeechSynthesisVoice) => {
      const lang = v.lang.toLowerCase().replace('_', '-');
      const name = v.name.toLowerCase();
      return lang === 'ms-my' || lang.startsWith('ms') || name.includes('malay') || name.includes('melayu');
    };

    const isIndonesianLang = (v: SpeechSynthesisVoice) => {
      const lang = v.lang.toLowerCase().replace('_', '-');
      return lang === 'id-id' || lang.startsWith('id');
    };

    const isMaleName = (name: string) => {
      const lower = name.toLowerCase();
      if (femaleHints.some((f) => lower.includes(f))) return false;
      return maleHints.some((m) => lower.includes(m));
    };

    const isFemaleName = (name: string) => {
      const lower = name.toLowerCase();
      return femaleHints.some((f) => lower.includes(f));
    };

    // 1. Native Bahasa Melayu Standard male voice (e.g. Microsoft Osman Online ms-MY)
    const nativeMalayMale = voices.find((v) => isMalayLang(v) && isMaleName(v.name));
    if (nativeMalayMale) return { voice: nativeMalayMale, isNativeMale: true };

    // 2. Neutral Bahasa Melayu Standard voice
    const neutralMalay = voices.find((v) => isMalayLang(v) && !isFemaleName(v.name));
    if (neutralMalay) return { voice: neutralMalay, isNativeMale: false };

    // 3. Any Bahasa Melayu Standard (ms-MY / ms) voice (always prefer genuine Malay over id-ID!)
    const anyMalay =
      voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'ms-my') ||
      voices.find((v) => isMalayLang(v));
    if (anyMalay) return { voice: anyMalay, isNativeMale: false };

    // 4. Last-resort fallback only if browser has zero ms-MY voices
    const nativeIdMale = voices.find((v) => isIndonesianLang(v) && isMaleName(v.name));
    if (nativeIdMale) return { voice: nativeIdMale, isNativeMale: true };

    const anyId = voices.find((v) => isIndonesianLang(v));
    if (anyId) return { voice: anyId, isNativeMale: false };

    return { voice: null, isNativeMale: false };
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = window.atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private async playWavBase64(base64: string, token: number, onEnd?: () => void): Promise<boolean> {
    const ctx = this.getContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 250)),
        ]);
      }

      if (this.muted || token !== this.speechToken) {
        return true;
      }

      // If browser hasn't unlocked AudioContext via a user tap yet, queue the AI voice
      // so it plays immediately on the user's first tap instead of silently failing.
      if (ctx.state === 'suspended') {
        this.pendingSpeech = { token, base64, onEnd };
        this.isSpeaking = false;
        this.bgmDuckFactor = 1.0;
        this.updateBgmGainSmooth(false);
        return true;
      }

      const buffer = await ctx.decodeAudioData(this.base64ToArrayBuffer(base64));
      if (this.muted || token !== this.speechToken) {
        return true;
      }

      const source = ctx.createBufferSource();
      const voiceGain = ctx.createGain();
      source.buffer = buffer;
      voiceGain.gain.setValueAtTime(1.18, ctx.currentTime);
      source.connect(voiceGain);
      voiceGain.connect(ctx.destination);

      this.activeSource = source;
      source.onended = () => {
        if (this.activeSource === source) {
          this.activeSource = null;
        }
        if (token === this.speechToken) {
          this.isSpeaking = false;
          this.bgmDuckFactor = 1.0;
          this.updateBgmGainSmooth(false);
          if (onEnd) onEnd();
        }
      };

      source.start(0);
      return true;
    } catch {
      return false;
    }
  }

  private speakWithWebSpeechFallback(cleanText: string, token: number, onEnd?: () => void) {
    if (this.muted || token !== this.speechToken || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isSpeaking = false;
      this.bgmDuckFactor = 1.0;
      this.updateBgmGainSmooth(false);
      if (onEnd) window.setTimeout(onEnd, 300);
      return;
    }
    this.ensureVoicesReady();
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      const { voice, isNativeMale } = this.selectMaleZookeeperVoice(voices);

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'ms-MY';
      } else {
        utterance.lang = 'ms-MY';
      }

      utterance.rate = 0.96;
      utterance.pitch = isNativeMale ? 1.0 : 0.9;
      utterance.volume = 1.0;

      let finished = false;
      let safetyTimer: number | null = null;
      const done = () => {
        if (finished) return;
        finished = true;
        if (safetyTimer !== null) {
          window.clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        if (token === this.speechToken) {
          this.isSpeaking = false;
          this.bgmDuckFactor = 1.0;
          this.updateBgmGainSmooth(false);
          if (onEnd) onEnd();
        }
      };
      utterance.onend = done;
      utterance.onerror = done;

      const safetyMs = Math.min(24000, Math.max(1800, cleanText.length * 95));
      safetyTimer = window.setTimeout(done, safetyMs);
      window.speechSynthesis.speak(utterance);
    } catch {
      if (token === this.speechToken) {
        this.isSpeaking = false;
        this.bgmDuckFactor = 1.0;
        this.updateBgmGainSmooth(false);
      }
      if (onEnd) window.setTimeout(onEnd, 350);
    }
  }

  private speakAsZookeeper(text: string, onEnd?: () => void) {
    if (this.muted || typeof window === 'undefined') {
      if (onEnd) window.setTimeout(onEnd, 400);
      return;
    }

    this.stopActiveSpeech();
    const token = this.speechToken;
    const cleanText = this.cleanTextForSpeech(text);
    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    // Smoothly duck background music to a whisper so the natural voice is crystal clear
    this.isSpeaking = true;
    this.bgmDuckFactor = 0.22;
    this.updateBgmGainSmooth(false);

    const cachedAudio = this.ttsCache.get(cleanText);
    if (cachedAudio) {
      void this.playWavBase64(cachedAudio, token, onEnd).then((ok) => {
        if (!ok && token === this.speechToken) {
          this.speakWithWebSpeechFallback(cleanText, token, onEnd);
        }
      });
      return;
    }

    const controller = new AbortController();
    this.activeAbort = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 26000);

    void fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText }),
      signal: controller.signal,
    })
      .then(async (res) => {
        window.clearTimeout(timeoutId);
        if (this.activeAbort === controller) this.activeAbort = null;
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        const data = (await res.json()) as { audio?: string };
        if (!data.audio) throw new Error('Missing audio payload');
        if (this.ttsCache.size >= 300) {
          const firstKey = this.ttsCache.keys().next().value;
          if (firstKey !== undefined) this.ttsCache.delete(firstKey);
        }
        this.ttsCache.set(cleanText, data.audio);
        if (token !== this.speechToken || this.muted) return;
        const played = await this.playWavBase64(data.audio, token, onEnd);
        if (!played && token === this.speechToken) {
          this.speakWithWebSpeechFallback(cleanText, token, onEnd);
        }
      })
      .catch((err: unknown) => {
        window.clearTimeout(timeoutId);
        if (this.activeAbort === controller) this.activeAbort = null;
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (token === this.speechToken && !this.muted) {
            this.speakWithWebSpeechFallback(cleanText, token, onEnd);
          }
          return;
        }
        if (token !== this.speechToken || this.muted) return;
        this.speakWithWebSpeechFallback(cleanText, token, onEnd);
      });
  }

  /**
   * Silently preloads upcoming speech phrases into browser & server caches one at a time
   * without interfering with live spoken audio.
   */
  public prefetch(texts: string[], personalize = true) {
    if (this.muted || typeof window === 'undefined') return;
    for (const raw of texts) {
      if (!raw) continue;
      const wordCount = raw.trim().split(/\s+/).filter(Boolean).length;
      const shouldPersonalize =
        personalize && (wordCount >= 3 || /\b(awak|sayang|kamu|tahniah|syabas|selamat)\b/i.test(raw));
      const formatted = shouldPersonalize ? personalizeZookeeperText(raw, this.playerName) : raw;
      const clean = this.cleanTextForSpeech(formatted);
      if (
        !clean ||
        this.ttsCache.has(clean) ||
        this.prefetchInFlight.has(clean) ||
        this.prefetchQueue.includes(clean)
      ) {
        continue;
      }
      if (this.prefetchQueue.length < 28) {
        this.prefetchQueue.push(clean);
      }
    }
    void this.pumpPrefetchQueue();
  }

  private async pumpPrefetchQueue() {
    if (this.prefetchRunning || this.muted || typeof window === 'undefined') return;
    this.prefetchRunning = true;
    try {
      while (this.prefetchQueue.length > 0 && !this.muted) {
        // Yield to live voice synthesis/playback so foreground narration is always fastest
        if (this.activeAbort !== null || this.isSpeaking) {
          await new Promise<void>((r) => window.setTimeout(r, 450));
          continue;
        }

        const next = this.prefetchQueue.shift();
        if (!next || this.ttsCache.has(next) || this.prefetchInFlight.has(next)) {
          continue;
        }

        this.prefetchInFlight.add(next);
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: next }),
          });
          if (res.ok) {
            const data = (await res.json()) as { audio?: string };
            if (data.audio) {
              if (this.ttsCache.size >= 300) {
                const firstKey = this.ttsCache.keys().next().value;
                if (firstKey !== undefined) this.ttsCache.delete(firstKey);
              }
              this.ttsCache.set(next, data.audio);
            }
          }
        } catch {
          // ignore silent background prefetch errors
        } finally {
          this.prefetchInFlight.delete(next);
        }

        await new Promise<void>((r) => window.setTimeout(r, 220));
      }
    } finally {
      this.prefetchRunning = false;
    }
  }

  /**
   * Unified clear male zookeeper voice used by every word, instruction, and button.
   * Full sentences and friendly pronouns automatically greet the player by name.
   */
  public speakWord(text: string, onEnd?: () => void) {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const shouldPersonalize =
      wordCount >= 3 || /\b(awak|sayang|kamu|tahniah|syabas|selamat)\b/i.test(text);
    const spoken = shouldPersonalize ? personalizeZookeeperText(text, this.playerName) : text;
    this.speakAsZookeeper(spoken, onEnd);
  }

  /**
   * Speaks zookeeper lines with the exact same clear, warm, friendly male voice,
   * always calling the child by their chosen name when set.
   */
  public speakZookeeper(text: string, onEnd?: () => void) {
    const spoken = personalizeZookeeperText(text, this.playerName);
    this.speakAsZookeeper(spoken, onEnd);
  }

  /**
   * Speaks clear male zookeeper narration FIRST, then immediately plays the animal's real sound.
   */
  public speakThenPlayAnimal(text: string, animalId: string) {
    const spoken = personalizeZookeeperText(text, this.playerName);
    this.speakAsZookeeper(spoken, () => {
      if (!this.muted) {
        window.setTimeout(() => this.play3DAnimalSound(animalId), 120);
      }
    });
  }

  public playTap() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Playful happy munch-crunch sound when feeding animals in Level 1 */
  public playMunch() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.17, 0.34].forEach((off) => {
      this.synthBreathNoise(ctx, now + off, 0.09, 2200, 900, 1.8, 0.2, 0.01);
      const pop = ctx.createOscillator();
      const pg = ctx.createGain();
      pop.type = 'triangle';
      pop.frequency.setValueAtTime(340, now + off);
      pop.frequency.exponentialRampToValueAtTime(170, now + off + 0.07);
      pg.gain.setValueAtTime(0.12, now + off);
      pg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.08);
      pop.connect(pg);
      pg.connect(ctx.destination);
      pop.start(now + off);
      pop.stop(now + off + 0.09);
    });
  }

  public playGateOpen() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.1;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playCorrect() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  public playWrong() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.linearRampToValueAtTime(190, now + 0.22);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.38, d: 0.45 },
    ];
    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.2, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  public play3DAnimalSound(id: string) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    switch (id) {
      case 'gajah':
        this.synthElephantTrumpet(ctx, now);
        break;
      case 'harimau':
        this.synthTigerRoar(ctx, now);
        break;
      case 'singa':
        this.synthLionRoar(ctx, now);
        break;
      case 'monyet':
        this.synthMonkeyChatter(ctx, now);
        break;
      case 'kuda_belang':
        this.synthZebraBark(ctx, now);
        break;
      case 'buaya':
        this.synthCrocSplashAndSnap(ctx, now);
        break;
      case 'kuda':
        this.synthHorseNeigh(ctx, now);
        break;
      case 'rusa':
        this.synthDeerCall(ctx, now);
        break;
      case 'arnab':
        this.synthRabbitCall(ctx, now);
        break;
      case 'kakaktua':
        this.synthMacawCall(ctx, now);
        break;
      case 'itik':
        this.synthDuckQuack(ctx, now);
        break;
      case 'panda':
        this.synthPandaCall(ctx, now);
        break;
      case 'merak':
        this.synthPeacockCall(ctx, now);
        break;
      case 'flamingo':
        this.synthFlamingoCall(ctx, now);
        break;
      case 'zirafah':
      default:
        this.synthGiraffeCall(ctx, now);
        break;
    }
  }

  /** Soft overdrive curve for natural animal vocal cord rasp/grit */
  private createGritCurve(drive = 2.4): Float32Array<ArrayBuffer> {
    const samples = 512;
    const buf = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buf);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  /** Filtered pink-ish breath/vocal noise buffer (avoids harsh static or water-splash sound) */
  private synthBreathNoise(
    ctx: AudioContext,
    start: number,
    dur: number,
    freqStart: number,
    freqEnd: number,
    q: number,
    volume: number,
    attack = 0.06,
    destination?: AudioNode
  ) {
    const bufferSize = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Paul Kellet pink-noise approximation for warm organic texture
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freqStart, start);
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), start + dur);
    bp.Q.setValueAtTime(q, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(volume, start + Math.min(attack, dur * 0.4));
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(destination ?? ctx.destination);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  private synthWaterSplash(ctx: AudioContext, start: number, dur: number, volume: number) {
    this.synthBreathNoise(ctx, start, dur, 1500, 620, 1.2, volume, 0.02);
  }

  private synthElephantTrumpet(ctx: AudioContext, now: number) {
    // Real brassy Asian elephant trumpet: dual harmonic sweep + nasal formants + air rush
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const f1 = ctx.createBiquadFilter();
    const f2 = ctx.createBiquadFilter();
    const f2G = ctx.createGain();
    const master = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.exponentialRampToValueAtTime(640, now + 0.16);
    osc1.frequency.setValueAtTime(620, now + 0.48);
    osc1.frequency.exponentialRampToValueAtTime(310, now + 1.05);

    osc2.frequency.setValueAtTime(442, now);
    osc2.frequency.exponentialRampToValueAtTime(1285, now + 0.16);
    osc2.frequency.exponentialRampToValueAtTime(625, now + 1.05);

    vib.type = 'sine';
    vib.frequency.setValueAtTime(21, now);
    vibG.gain.setValueAtTime(22, now);
    vib.connect(vibG);
    vibG.connect(osc1.frequency);

    shaper.curve = this.createGritCurve(2.2);

    // Parallel brass formants for unmistakable horn-like nasal trunk blast
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(680, now);
    f1.frequency.linearRampToValueAtTime(980, now + 0.25);
    f1.frequency.linearRampToValueAtTime(580, now + 1.05);
    f1.Q.setValueAtTime(2.4, now);

    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1950, now);
    f2.Q.setValueAtTime(3.2, now);
    f2G.gain.setValueAtTime(0.55, now);

    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.28, now + 0.07);
    master.gain.setValueAtTime(0.24, now + 0.5);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.12);

    const osc2G = ctx.createGain();
    osc2G.gain.setValueAtTime(0.38, now);

    osc1.connect(shaper);
    osc2.connect(osc2G);
    osc2G.connect(shaper);
    shaper.connect(f1);
    shaper.connect(f2);
    f1.connect(master);
    f2.connect(f2G);
    f2G.connect(master);
    master.connect(ctx.destination);

    vib.start(now);
    osc1.start(now);
    osc2.start(now);
    vib.stop(now + 1.15);
    osc1.stop(now + 1.15);
    osc2.stop(now + 1.15);

    // Realistic trunk air rush layer
    this.synthBreathNoise(ctx, now + 0.02, 0.95, 1600, 750, 1.4, 0.16, 0.08);
  }

  private synthRabbitCall(ctx: AudioContext, now: number) {
    // Authentic gentle rabbit sniffing puffs + delicate soft squeaks + faint foot thump
    [0, 0.16, 0.34].forEach((off) => {
      this.synthBreathNoise(ctx, now + off, 0.11, 2400, 1400, 2.8, 0.09, 0.02);
    });
    [0.06, 0.24].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const f0 = idx === 0 ? 1180 : 1340;
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(f0 + 420, now + off + 0.06);
      osc.frequency.exponentialRampToValueAtTime(f0 - 90, now + off + 0.13);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.11, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
    // Gentle hind-leg bunny thump
    [0.44].forEach((off) => {
      const th = ctx.createOscillator();
      const tg = ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(125, now + off);
      th.frequency.exponentialRampToValueAtTime(48, now + off + 0.09);
      tg.gain.setValueAtTime(0.18, now + off);
      tg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
      th.connect(tg);
      tg.connect(ctx.destination);
      th.start(now + off);
      th.stop(now + off + 0.12);
    });
  }

  private synthMacawCall(ctx: AudioContext, now: number) {
    // Classic bright two-syllable tropical macaw "KRAAK-KRAAK!"
    [0, 0.28].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const shaper = ctx.createWaveShaper();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const base = idx === 0 ? 920 : 1080;
      osc.frequency.setValueAtTime(base, now + off);
      osc.frequency.exponentialRampToValueAtTime(base + 820, now + off + 0.07);
      osc.frequency.exponentialRampToValueAtTime(base - 190, now + off + 0.22);
      mod.frequency.setValueAtTime(48, now + off);
      modG.gain.setValueAtTime(115, now + off);
      mod.connect(modG);
      modG.connect(osc.frequency);
      shaper.curve = this.createGritCurve(2.0);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850, now + off);
      bp.Q.setValueAtTime(2.6, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.22, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.24);
      osc.connect(shaper);
      shaper.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      mod.start(now + off);
      osc.start(now + off);
      mod.stop(now + off + 0.25);
      osc.stop(now + off + 0.25);
      this.synthBreathNoise(ctx, now + off, 0.2, 2200, 1400, 2.5, 0.1, 0.015);
    });
  }

  private synthDuckQuack(ctx: AudioContext, now: number) {
    // Classic crisp nasal duck "kwek-kwek-kwek!"
    [0, 0.23, 0.46].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const bp2 = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      const base = idx === 2 ? 320 : 355;
      osc.frequency.setValueAtTime(base, now + off);
      osc.frequency.exponentialRampToValueAtTime(base + 185, now + off + 0.035);
      osc.frequency.exponentialRampToValueAtTime(base - 115, now + off + 0.16);
      osc2.frequency.setValueAtTime(base * 2, now + off);
      osc2.frequency.exponentialRampToValueAtTime((base + 185) * 2, now + off + 0.035);
      osc2.frequency.exponentialRampToValueAtTime((base - 115) * 2, now + off + 0.16);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1120, now + off);
      bp.Q.setValueAtTime(3.0, now + off);
      bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(2150, now + off);
      bp2.Q.setValueAtTime(3.5, now + off);

      const o2G = ctx.createGain();
      o2G.gain.setValueAtTime(0.3, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.28, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.18);

      osc.connect(bp);
      osc2.connect(o2G);
      o2G.connect(bp2);
      bp.connect(g);
      bp2.connect(g);
      g.connect(ctx.destination);
      osc.start(now + off);
      osc2.start(now + off);
      osc.stop(now + off + 0.19);
      osc2.stop(now + off + 0.19);
      this.synthBreathNoise(ctx, now + off, 0.14, 1400, 900, 3.0, 0.08, 0.01);
    });
  }

  private synthPandaCall(ctx: AudioContext, now: number) {
    // Authentic gentle giant panda soft vibrating bleat + dry bamboo snap-munch
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vg = ctx.createGain();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(410, now + 0.16);
    osc.frequency.linearRampToValueAtTime(270, now + 0.52);
    vib.frequency.setValueAtTime(24, now);
    vg.gain.setValueAtTime(26, now);
    vib.connect(vg);
    vg.connect(osc.frequency);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(760, now);
    bp.Q.setValueAtTime(1.8, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.2, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    osc.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    vib.start(now);
    osc.start(now);
    vib.stop(now + 0.58);
    osc.stop(now + 0.58);
    // Dry bamboo chewing crunches
    [0.58, 0.74].forEach((t) => {
      this.synthBreathNoise(ctx, now + t, 0.07, 2600, 1100, 2.2, 0.12, 0.005);
    });
  }

  private synthPeacockCall(ctx: AudioContext, now: number) {
    // Authentic resonant peacock "may-AOW!" call
    [0, 0.42].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      const fStart = idx === 0 ? 780 : 860;
      osc.frequency.setValueAtTime(fStart, now + off);
      osc.frequency.exponentialRampToValueAtTime(fStart * 2.0, now + off + 0.12);
      osc.frequency.exponentialRampToValueAtTime(fStart * 1.12, now + off + 0.36);
      osc2.frequency.setValueAtTime(fStart * 1.5, now + off);
      osc2.frequency.exponentialRampToValueAtTime(fStart * 2.9, now + off + 0.12);
      osc2.frequency.exponentialRampToValueAtTime(fStart * 1.6, now + off + 0.36);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now + off);
      bp.Q.setValueAtTime(2.8, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.22, now + off + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.38);
      osc.connect(bp);
      osc2.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(now + off);
      osc2.start(now + off);
      osc.stop(now + off + 0.4);
      osc2.stop(now + off + 0.4);
    });
  }

  private synthFlamingoCall(ctx: AudioContext, now: number) {
    // Classic goose-like nasal flamingo double honk
    [0, 0.25].forEach((off) => {
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(410, now + off);
      osc.frequency.exponentialRampToValueAtTime(610, now + off + 0.06);
      osc.frequency.exponentialRampToValueAtTime(320, now + off + 0.2);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(980, now + off);
      bp.Q.setValueAtTime(2.8, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.22, now + off + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.22);
      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.24);
    });
  }

  private synthGiraffeCall(ctx: AudioContext, now: number) {
    // Authentic giraffe low resonant nocturnal hum + crisp soft leaf crunch
    const hum = ctx.createOscillator();
    const hSub = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    hum.type = 'sawtooth';
    hSub.type = 'sine';
    hum.frequency.setValueAtTime(104, now);
    hum.frequency.linearRampToValueAtTime(144, now + 0.32);
    hum.frequency.linearRampToValueAtTime(96, now + 0.85);
    hSub.frequency.setValueAtTime(72, now);
    hSub.frequency.linearRampToValueAtTime(90, now + 0.38);
    hSub.frequency.linearRampToValueAtTime(68, now + 0.85);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(320, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    hum.connect(lp);
    hSub.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    hum.start(now);
    hSub.start(now);
    hum.stop(now + 0.92);
    hSub.stop(now + 0.92);
    [0.52, 0.72].forEach((t) => {
      this.synthBreathNoise(ctx, now + t, 0.1, 2100, 1200, 2.0, 0.08, 0.02);
    });
  }

  public playWelcomeAnimalSound(
    id: 'zirafah' | 'singa' | 'gajah' | 'buaya' | 'kakaktua',
    greeting?: string
  ) {
    this.play3DAnimalSound(id === 'singa' ? 'harimau' : id);
    if (greeting) {
      setTimeout(() => this.speakWord(greeting), 550);
    }
  }

  public playAnimalSound(animalId: AnimalId, alsoSpeak = false) {
    const ctx = this.getContext();
    if (ctx) {
      const now = ctx.currentTime;
      switch (animalId) {
        case 'harimau':
          this.synthTigerRoar(ctx, now);
          break;
        case 'kuda':
          this.synthHorseNeigh(ctx, now);
          break;
        case 'rusa':
          this.synthDeerCall(ctx, now);
          break;
        case 'badak':
          this.synthRhinoSnort(ctx, now);
          break;
        case 'buaya':
          this.synthCrocSplashAndSnap(ctx, now);
          break;
      }
    }
    if (alsoSpeak) {
      const info = ANIMAL_MAP[animalId];
      if (info) {
        setTimeout(() => this.speakWord(info.name), 850);
      }
    }
  }

  /** Multi-stage authentic Malayan tiger roar: guttural intake -> deep chesty AM growl + rasp -> trailing rumble */
  private synthTigerRoar(ctx: AudioContext, now: number) {
    // 1. Short menacing throat chuff/grunt lead-in
    this.synthBreathNoise(ctx, now, 0.18, 360, 220, 1.4, 0.18, 0.03);

    // 2. Main roaring vocal cords (dual detuned low sawtooth + chest sub)
    const start = now + 0.12;
    const dur = 1.42;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const amLfo = ctx.createOscillator();
    const amDepth = ctx.createGain();
    const fmLfo = ctx.createOscillator();
    const fmDepth = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const lp = ctx.createBiquadFilter();
    const formant = ctx.createBiquadFilter();
    const formantG = ctx.createGain();
    const ampModNode = ctx.createGain();
    const master = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    sub.type = 'triangle';

    // Realistic feline pitch arc: surges up slightly then drops powerfully into chest rumble
    osc1.frequency.setValueAtTime(118, start);
    osc1.frequency.exponentialRampToValueAtTime(162, start + 0.18);
    osc1.frequency.exponentialRampToValueAtTime(92, start + 0.72);
    osc1.frequency.exponentialRampToValueAtTime(58, start + dur);

    osc2.frequency.setValueAtTime(123, start);
    osc2.frequency.exponentialRampToValueAtTime(169, start + 0.18);
    osc2.frequency.exponentialRampToValueAtTime(96, start + 0.72);
    osc2.frequency.exponentialRampToValueAtTime(61, start + dur);

    sub.frequency.setValueAtTime(62, start);
    sub.frequency.exponentialRampToValueAtTime(76, start + 0.18);
    sub.frequency.exponentialRampToValueAtTime(38, start + dur);

    // Signature tiger guttural throat rattle (AM modulation 28Hz -> 17Hz)
    amLfo.type = 'sine';
    amLfo.frequency.setValueAtTime(28, start);
    amLfo.frequency.linearRampToValueAtTime(17, start + dur);
    amDepth.gain.setValueAtTime(0.45, start);
    ampModNode.gain.setValueAtTime(0.65, start);
    amLfo.connect(amDepth);
    amDepth.connect(ampModNode.gain);

    // Subtle pitch tremor for raw feline ferocity
    fmLfo.type = 'triangle';
    fmLfo.frequency.setValueAtTime(31, start);
    fmDepth.gain.setValueAtTime(15, start);
    fmLfo.connect(fmDepth);
    fmDepth.connect(osc1.frequency);

    shaper.curve = this.createGritCurve(3.4);

    // Deep chest resonance + mouth open roar formant
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(540, start);
    lp.frequency.linearRampToValueAtTime(760, start + 0.22);
    lp.frequency.exponentialRampToValueAtTime(210, start + dur);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(420, start);
    formant.frequency.exponentialRampToValueAtTime(230, start + dur);
    formant.Q.setValueAtTime(2.0, start);
    formantG.gain.setValueAtTime(0.65, start);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.32, start + 0.14);
    master.gain.setValueAtTime(0.28, start + 0.65);
    master.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.08);

    osc1.connect(shaper);
    osc2.connect(shaper);
    sub.connect(shaper);
    shaper.connect(lp);
    shaper.connect(formant);
    lp.connect(ampModNode);
    formant.connect(formantG);
    formantG.connect(ampModNode);
    ampModNode.connect(master);
    master.connect(ctx.destination);

    amLfo.start(start);
    fmLfo.start(start);
    osc1.start(start);
    osc2.start(start);
    sub.start(start);

    const stopAt = start + dur + 0.1;
    amLfo.stop(stopAt);
    fmLfo.stop(stopAt);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    sub.stop(stopAt);

    // 3. Hot raspy feline breath exhale (pink noise shaped to low throat cavity — zero water splash!)
    this.synthBreathNoise(ctx, start + 0.04, dur * 0.92, 520, 175, 1.3, 0.24, 0.12);
  }

  /** Authentic horse neigh/whinny: rising squeal -> rapid trembling pulses -> falling whinny + snort */
  private synthHorseNeigh(ctx: AudioContext, now: number) {
    // 1. Classic nasal whinny oscillator pair with rhythmic pitch wobble
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const pulse = ctx.createOscillator();
    const pulseG = ctx.createGain();
    const ampG = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const f1 = ctx.createBiquadFilter();
    const f2 = ctx.createBiquadFilter();
    const f2G = ctx.createGain();
    const master = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    // Pitch sweep: "HIIII-hi-hi-hi-hi-hooo"
    osc1.frequency.setValueAtTime(520, now);
    osc1.frequency.exponentialRampToValueAtTime(1120, now + 0.18);
    osc1.frequency.linearRampToValueAtTime(920, now + 0.42);
    osc1.frequency.exponentialRampToValueAtTime(420, now + 1.05);

    osc2.frequency.setValueAtTime(1040, now);
    osc2.frequency.exponentialRampToValueAtTime(2240, now + 0.18);
    osc2.frequency.exponentialRampToValueAtTime(840, now + 1.05);

    vib.frequency.setValueAtTime(16, now);
    vibGain.gain.setValueAtTime(62, now);
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);

    // Subtle rhythmic whinny pulsation ("hi-hi-hi")
    pulse.frequency.setValueAtTime(12.5, now);
    pulseG.gain.setValueAtTime(0.32, now);
    ampG.gain.setValueAtTime(0.75, now);
    pulse.connect(pulseG);
    pulseG.connect(ampG.gain);

    shaper.curve = this.createGritCurve(2.0);
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(1220, now);
    f1.Q.setValueAtTime(3.0, now);
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(2550, now);
    f2.Q.setValueAtTime(3.4, now);
    f2G.gain.setValueAtTime(0.45, now);

    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.28, now + 0.06);
    master.gain.setValueAtTime(0.24, now + 0.45);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    osc1.connect(shaper);
    osc2.connect(shaper);
    shaper.connect(f1);
    shaper.connect(f2);
    f1.connect(ampG);
    f2.connect(f2G);
    f2G.connect(ampG);
    ampG.connect(master);
    master.connect(ctx.destination);

    vib.start(now);
    pulse.start(now);
    osc1.start(now);
    osc2.start(now);
    vib.stop(now + 1.12);
    pulse.stop(now + 1.12);
    osc1.stop(now + 1.12);
    osc2.stop(now + 1.12);

    // 2. Breath nostril exhale snort at the end
    this.synthBreathNoise(ctx, now + 0.92, 0.28, 950, 420, 1.5, 0.14, 0.03);
  }

  /** Authentic spotted sika deer / stag whistle-bellow call */
  private synthDeerCall(ctx: AudioContext, now: number) {
    [0, 0.46].forEach((offset, idx) => {
      const start = now + offset;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      const fLow = idx === 0 ? 440 : 390;
      osc.frequency.setValueAtTime(fLow, start);
      osc.frequency.exponentialRampToValueAtTime(fLow * 2.1, start + 0.12);
      osc.frequency.exponentialRampToValueAtTime(fLow * 1.18, start + 0.36);
      osc2.frequency.setValueAtTime(fLow * 0.5, start);
      osc2.frequency.linearRampToValueAtTime(fLow * 0.65, start + 0.14);
      osc2.frequency.linearRampToValueAtTime(fLow * 0.45, start + 0.36);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1050, start);
      bp.Q.setValueAtTime(2.6, start);

      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.24, start + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.39);

      osc.connect(bp);
      osc2.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc2.start(start);
      osc.stop(start + 0.41);
      osc2.stop(start + 0.41);

      this.synthBreathNoise(ctx, start, 0.34, 1300, 720, 2.2, 0.11, 0.04);
    });
  }

  private synthRhinoSnort(ctx: AudioContext, now: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.35);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
    this.synthBreathNoise(ctx, now, 0.38, 420, 180, 1.4, 0.18, 0.04);
  }

  private synthCrocSplashAndSnap(ctx: AudioContext, now: number) {
    // Low reptile rumble + crisp water splash & jaw snap
    this.synthBreathNoise(ctx, now, 0.36, 850, 260, 1.3, 0.2, 0.015);
    const th = ctx.createOscillator();
    const tg = ctx.createGain();
    th.type = 'sawtooth';
    th.frequency.setValueAtTime(92, now + 0.06);
    th.frequency.exponentialRampToValueAtTime(42, now + 0.38);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, now + 0.06);
    tg.gain.setValueAtTime(0.001, now + 0.06);
    tg.gain.linearRampToValueAtTime(0.22, now + 0.12);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    th.connect(lp);
    lp.connect(tg);
    tg.connect(ctx.destination);
    th.start(now + 0.06);
    th.stop(now + 0.45);
  }

  /** Majestic deep African lion roar: swelling low bellow -> warm raspy roll -> trailing grunts */
  private synthLionRoar(ctx: AudioContext, now: number) {
    const start = now;
    const dur = 1.35;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const lp = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    const amp = ctx.createGain();

    osc.type = 'sawtooth';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(96, start);
    osc.frequency.exponentialRampToValueAtTime(148, start + 0.28);
    osc.frequency.exponentialRampToValueAtTime(84, start + 0.85);
    osc.frequency.exponentialRampToValueAtTime(52, start + dur);

    sub.frequency.setValueAtTime(48, start);
    sub.frequency.exponentialRampToValueAtTime(68, start + 0.28);
    sub.frequency.exponentialRampToValueAtTime(36, start + dur);

    lfo.frequency.setValueAtTime(22, start);
    lfoG.gain.setValueAtTime(0.32, start);
    const mod = ctx.createGain();
    mod.gain.setValueAtTime(0.7, start);
    lfo.connect(lfoG);
    lfoG.connect(mod.gain);

    shaper.curve = this.createGritCurve(3.0);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(460, start);
    lp.frequency.linearRampToValueAtTime(680, start + 0.26);
    lp.frequency.exponentialRampToValueAtTime(180, start + dur);

    amp.gain.setValueAtTime(0.001, start);
    amp.gain.linearRampToValueAtTime(0.32, start + 0.2);
    amp.gain.setValueAtTime(0.26, start + 0.72);
    amp.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.08);

    osc.connect(shaper);
    sub.connect(shaper);
    shaper.connect(lp);
    lp.connect(mod);
    mod.connect(amp);
    amp.connect(ctx.destination);

    lfo.start(start);
    osc.start(start);
    sub.start(start);
    lfo.stop(start + dur + 0.1);
    osc.stop(start + dur + 0.1);
    sub.stop(start + dur + 0.1);

    this.synthBreathNoise(ctx, start + 0.08, dur * 0.85, 440, 160, 1.2, 0.2, 0.14);
  }

  /** Playful tropical monkey "u-u-a-a!" cheerful rising hoots */
  private synthMonkeyChatter(ctx: AudioContext, now: number) {
    const notes = [
      { off: 0, f1: 680, f2: 1080, d: 0.14 },
      { off: 0.18, f1: 740, f2: 1220, d: 0.14 },
      { off: 0.37, f1: 920, f2: 1520, d: 0.17 },
      { off: 0.58, f1: 860, f2: 1460, d: 0.18 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f1, now + n.off);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.off + n.d * 0.55);
      osc.frequency.exponentialRampToValueAtTime(n.f1 * 0.9, now + n.off + n.d);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now + n.off);
      bp.Q.setValueAtTime(3.2, now + n.off);
      g.gain.setValueAtTime(0.001, now + n.off);
      g.gain.linearRampToValueAtTime(0.24, now + n.off + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.off + n.d);
      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.off);
      osc.stop(now + n.off + n.d + 0.02);
    });
  }

  /** Distinctive zebra two-tone barking bray "kwa-ha!" */
  private synthZebraBark(ctx: AudioContext, now: number) {
    [
      { off: 0, fStart: 620, fEnd: 340 },
      { off: 0.27, fStart: 780, fEnd: 410 },
    ].forEach((b) => {
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(b.fStart, now + b.off);
      osc.frequency.exponentialRampToValueAtTime(b.fEnd, now + b.off + 0.2);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1180, now + b.off);
      bp.Q.setValueAtTime(2.6, now + b.off);
      g.gain.setValueAtTime(0.001, now + b.off);
      g.gain.linearRampToValueAtTime(0.26, now + b.off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.off + 0.22);
      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      osc.start(now + b.off);
      osc.stop(now + b.off + 0.24);
      this.synthBreathNoise(ctx, now + b.off, 0.16, 1300, 620, 2.0, 0.12, 0.02);
    });
  }
}

export const soundEngine = new SoundEngine();
