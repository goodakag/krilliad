export type SfxName =
  | 'submit'
  | 'submit_soft'
  | 'reject'
  | 'tierline'
  | 'sink'
  | 'land_small'
  | 'land_big'
  | 'spare'
  | 'category'
  | 'krillion'
  | 'miss'
  | 'tick'
  | 'surface'
  | 'blub'
  | 'descend'
  | 'begin'
  | 'streak'
  | 'unlock'
  | 'sonar_scan';

interface ToneOpts {
  type?: OscillatorType;
  f0: number;
  f1?: number;
  dur?: number;
  a?: number;
  peak?: number;
  lp?: number;
  delay?: number;
}

interface NoiseOpts {
  dur?: number;
  lp?: number;
  hp?: number;
  peak?: number;
  a?: number;
  delay?: number;
  sweepTo?: number;
}

class DescentAudio {
  private ac: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private mutedState = false;
  private refs = 0;
  private lifecycle = 0;
  private resumePromise: Promise<boolean> | null = null;
  private clockSample: { audio: number; wall: number } | null = null;
  private resumeStartedAt: number | null = null;
  private gestureWired = false;
  private listeners: Set<(muted: boolean) => void> = new Set();

  private onGesture = () => {
    void this.unlock();
  };

  private onVisibility = () => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      void this.suspend();
    } else if (this.refs > 0 && !this.mutedState && this.ac) {
      void this.resume();
    }
  };

  acquire(): () => void {
    if (this.refs === 0) {
      this.lifecycle += 1;
    }
    this.refs += 1;
    if (this.refs === 1) {
      this.armGestures();
    }
    if (this.ac && !(typeof document !== 'undefined' && document.hidden) && !this.mutedState) {
      void this.resume();
    }
    return () => {
      this.refs = Math.max(0, this.refs - 1);
      if (this.refs === 0) {
        this.disarmGestures();
        void this.suspend();
      }
    };
  }

  isMuted(): boolean {
    return this.mutedState;
  }

  setMuted(muted: boolean): void {
    const changed = this.mutedState !== muted;
    this.mutedState = muted;
    if (this.sfxGain) {
      this.sfxGain.gain.value = muted ? 0 : 0.75;
    }
    if (
      changed &&
      !muted &&
      this.refs > 0 &&
      !(typeof document !== 'undefined' && document.hidden)
    ) {
      // Match Krillion's unmute recovery: reset stalled contexts cleanly
      this.resetContext();
      void this.unlock();
    }
    this.listeners.forEach((fn) => fn(muted));
  }

  subscribeMute(fn: (muted: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private armGestures(): void {
    if (this.gestureWired || typeof document === 'undefined') return;
    this.gestureWired = true;
    document.addEventListener('pointerdown', this.onGesture, { capture: true, passive: true });
    document.addEventListener('pointerup', this.onGesture, { capture: true, passive: true });
    document.addEventListener('keydown', this.onGesture, { capture: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private disarmGestures(): void {
    if (!this.gestureWired || typeof document === 'undefined') return;
    this.gestureWired = false;
    document.removeEventListener('pointerdown', this.onGesture, { capture: true });
    document.removeEventListener('pointerup', this.onGesture, { capture: true });
    document.removeEventListener('keydown', this.onGesture, { capture: true });
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private resetContext(): void {
    const old = this.ac;
    this.ac = null;
    this.resumePromise = null;
    this.resumeStartedAt = null;
    this.clockSample = null;
    if (this.sfxGain) {
      this.sfxGain.gain.value = 0;
    }
    this.sfxGain = null;
    if (old) {
      old.onstatechange = null;
      try {
        void old.close().catch(() => {});
      } catch {
        // ignore close errors
      }
    }
  }

  private sampleClock(ac: AudioContext): void {
    if (!this.clockSample || this.clockSample.audio !== ac.currentTime) {
      this.clockSample = { audio: ac.currentTime, wall: performance.now() };
    }
    this.resumeStartedAt = null;
  }

  async unlock(): Promise<boolean> {
    if (
      this.refs <= 0 ||
      typeof window === 'undefined' ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      return false;
    }

    const now = performance.now();
    if (this.ac) {
      const st = this.ac.state;
      const sample = this.clockSample;
      const clockStuck = st === 'running' && sample !== null && this.ac.currentTime === sample.audio && now - sample.wall >= 1000;
      const resumeStuck = st !== 'running' && this.resumeStartedAt !== null && now - this.resumeStartedAt >= 1000;
      if (st === 'closed' || clockStuck || resumeStuck) {
        this.resetContext();
      }
    }

    if (!this.ac) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ac = new AudioCtx();
        this.sfxGain = this.ac.createGain();
        this.sfxGain.gain.value = this.mutedState ? 0 : 0.75;
        this.sfxGain.connect(this.ac.destination);
        this.ac.onstatechange = () => {
          this.clockSample = null;
        };
      } catch {
        this.ac = null;
        this.sfxGain = null;
        return false;
      }
    }
    return this.resume(true);
  }

  private async resume(force = false): Promise<boolean> {
    const ac = this.ac;
    if (!ac) return false;
    if (ac.state === 'running') {
      this.sampleClock(ac);
      return true;
    }
    if (ac.state === 'closed') return false;
    this.clockSample = null;
    if (this.resumePromise && !force) return this.resumePromise;

    this.resumeStartedAt ??= performance.now();
    let rawPromise: Promise<void>;
    try {
      rawPromise = ac.resume();
    } catch {
      return false;
    }

    const p = rawPromise
      .then(() => {
        const running = this.ac === ac && ac.state === 'running';
        if (running) {
          this.sampleClock(ac);
          if (typeof document !== 'undefined' && document.hidden) {
            void this.suspend();
            return false;
          }
        }
        return running;
      })
      .catch(() => false);

    this.resumePromise = p;
    void p.finally(() => {
      if (this.resumePromise === p) this.resumePromise = null;
    });
    return p;
  }

  private async suspend(): Promise<void> {
    const ac = this.ac;
    if (ac && ac.state === 'running') {
      try {
        await ac.suspend();
      } catch {
        // ignore suspend error
      }
    }
  }

  async eventFromGesture(name: SfxName): Promise<void> {
    const lc = this.lifecycle;
    const t0 = performance.now();
    const ok = await this.unlock();
    if (!ok || !this.canEmit(lc) || performance.now() - t0 > 300) return;
    this.emit(name);
  }

  event(name: SfxName): void {
    const lc = this.lifecycle;
    if (this.mutedState || (typeof document !== 'undefined' && document.hidden)) return;
    const ac = this.ac;
    if (!ac) {
      // Auto-recover if a keyboard-triggered event fired before a pointer gesture created AudioContext
      void this.eventFromGesture(name);
      return;
    }
    if (!this.isActive(lc)) return;
    if (ac.state !== 'running') {
      const t0 = performance.now();
      void this.resume().then((ok) => {
        if (ok && this.ac === ac && this.canEmit(lc) && performance.now() - t0 <= 250) {
          this.emit(name);
        }
      });
      return;
    }
    this.sampleClock(ac);
    this.emit(name);
  }

  private isActive(lc: number): boolean {
    return (
      this.refs > 0 &&
      this.lifecycle === lc &&
      !(typeof document !== 'undefined' && document.hidden) &&
      !this.mutedState &&
      !!this.ac
    );
  }

  private canEmit(lc: number): boolean {
    return this.isActive(lc) && !!this.ac && this.ac.state === 'running';
  }

  private env(gain: GainNode, t: number, a: number, peak: number, dur: number): void {
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + a);
    gain.gain.exponentialRampToValueAtTime(1e-4, t + a + dur);
  }

  private tone(opts: ToneOpts): void {
    if (!this.ac || !this.sfxGain) return;
    const {
      type = 'sine',
      f0,
      f1,
      dur = 0.2,
      a = 0.005,
      peak = 0.3,
      lp,
      delay = 0,
    } = opts;
    const t = this.ac.currentTime + delay;
    const osc = this.ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
    }
    const g = this.ac.createGain();
    this.env(g, t, a, peak, dur);

    let head: AudioNode = osc;
    if (lp) {
      const filter = this.ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lp;
      osc.connect(filter);
      head = filter;
    }
    head.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + a + 0.05);
  }

  private noise(opts: NoiseOpts): void {
    if (!this.ac || !this.sfxGain) return;
    const {
      dur = 0.3,
      lp = 1200,
      hp,
      peak = 0.25,
      a = 0.003,
      delay = 0,
      sweepTo,
    } = opts;
    const t = this.ac.currentTime + delay;
    const sampleLen = Math.ceil(this.ac.sampleRate * (dur + 0.1));
    const buf = this.ac.createBuffer(1, sampleLen, this.ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleLen; i++) {
      ch[i] = 2 * Math.random() - 1;
    }
    const src = this.ac.createBufferSource();
    src.buffer = buf;

    const lpFilter = this.ac.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.setValueAtTime(lp, t);
    if (sweepTo) {
      lpFilter.frequency.exponentialRampToValueAtTime(Math.max(sweepTo, 20), t + dur);
    }
    src.connect(lpFilter);

    let head: AudioNode = lpFilter;
    if (hp) {
      const hpFilter = this.ac.createBiquadFilter();
      hpFilter.type = 'highpass';
      hpFilter.frequency.value = hp;
      lpFilter.connect(hpFilter);
      head = hpFilter;
    }

    const g = this.ac.createGain();
    this.env(g, t, a, peak, dur);
    head.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.1);
  }

  private arp(
    freqs: number[],
    opts: { type?: OscillatorType; step?: number; dur?: number; peak?: number; lp?: number } = {},
  ): void {
    const { type = 'triangle', step = 0.12, dur = 0.5, peak = 0.16, lp } = opts;
    freqs.forEach((f0, idx) => {
      this.tone({ type, f0, dur, peak, lp, delay: idx * step });
    });
  }

  private emit(name: SfxName): void {
    switch (name) {
      case 'submit':
      case 'submit_soft':
        this.tone({ f0: 1150, dur: 0.16, a: 0.003, peak: name === 'submit_soft' ? 0.04 : 0.16 });
        break;
      case 'reject':
        this.noise({ dur: 0.22, lp: 420, peak: 0.2 });
        this.tone({ f0: 150, f1: 62, dur: 0.36, peak: 0.22, lp: 700 });
        break;
      case 'tierline':
        this.tone({ type: 'triangle', f0: 780, f1: 1560, dur: 0.07, peak: 0.13, lp: 2500 });
        break;
      case 'sink':
        this.tone({ f0: 1150, dur: 0.7, a: 0.01, peak: 0.1 });
        this.noise({ dur: 1.3, lp: 1400, sweepTo: 180, peak: 0.16 });
        this.tone({ f0: 300, f1: 60, dur: 1.3, peak: 0.1 });
        break;
      case 'land_small':
        this.tone({ f0: 140, f1: 70, dur: 0.25, peak: 0.28, lp: 600 });
        this.noise({ dur: 0.14, lp: 500, peak: 0.1 });
        break;
      case 'land_big':
        this.tone({ f0: 80, f1: 45, dur: 0.6, peak: 0.38 });
        this.noise({ dur: 0.7, lp: 900, sweepTo: 200, peak: 0.18, delay: 0.02 });
        this.tone({ type: 'triangle', f0: 523, dur: 0.4, peak: 0.09, delay: 0.15 });
        break;
      case 'spare':
        this.arp([523.25, 783.99], { type: 'sine', step: 0.09, dur: 0.22, peak: 0.1 });
        break;
      case 'category':
        this.noise({ dur: 0.35, lp: 900, sweepTo: 4200, hp: 400, peak: 0.07 });
        this.tone({ type: 'triangle', f0: 988, dur: 0.32, a: 0.004, peak: 0.13, lp: 4000, delay: 0.12 });
        this.tone({ type: 'triangle', f0: 1319, dur: 0.55, a: 0.004, peak: 0.13, lp: 4000, delay: 0.24 });
        break;
      case 'krillion': {
        // Jackpot: sub-boom impact, a fast rising major run, a held bright chord and sparkle pings.
        this.tone({ f0: 72, f1: 36, dur: 1.4, peak: 0.34 });
        this.noise({ dur: 0.35, lp: 1800, peak: 0.12 });
        this.arp([523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98], {
          step: 0.075,
          dur: 0.42,
          peak: 0.11,
          lp: 3600,
        });
        for (const f of [1046.5, 1318.51, 1567.98]) {
          this.tone({ type: 'triangle', f0: f, dur: 1.7, peak: 0.055, lp: 3200, delay: 0.5 });
        }
        const pings = [2093, 2637, 3136, 2349, 2794, 3520];
        pings.forEach((f, i) => this.tone({ type: 'sine', f0: f, dur: 0.22, peak: 0.035, delay: 0.62 + i * 0.16 }));
        this.noise({ dur: 1.6, hp: 3000, lp: 9000, peak: 0.035, delay: 0.45 });
        break;
      }
      case 'miss':
        this.tone({ f0: 220, f1: 52, dur: 0.7, peak: 0.24 });
        this.noise({ dur: 0.5, lp: 400, peak: 0.14, delay: 0.05 });
        break;
      case 'tick':
        this.tone({ f0: 880, dur: 0.07, peak: 0.16 });
        this.tone({ f0: 880, dur: 0.05, peak: 0.06, delay: 0.12 });
        break;
      case 'surface':
        this.noise({ dur: 1.6, lp: 300, sweepTo: 3000, peak: 0.16 });
        this.tone({ f0: 80, f1: 600, dur: 1.5, peak: 0.08 });
        break;
      case 'blub': {
        const r = 0.85 + 0.45 * Math.random();
        this.tone({ f0: 260 * r, f1: 720 * r, dur: 0.13, peak: 0.22, lp: 2200 });
        this.noise({ dur: 0.05, lp: 1800, hp: 700, peak: 0.05 });
        break;
      }
      case 'descend':
      case 'begin':
        this.noise({ dur: 1.1, lp: 2000, sweepTo: 240, peak: 0.15 });
        this.tone({ f0: 110, f1: 48, dur: 1.2, peak: 0.32 });
        this.tone({ type: 'triangle', f0: 784, dur: 0.5, peak: 0.12, lp: 3000 });
        this.tone({ type: 'triangle', f0: 523, dur: 0.75, peak: 0.12, lp: 3000, delay: 0.22 });
        break;
      case 'streak':
        this.arp([659.25, 880, 1174.66, 1318.51], {
          type: 'triangle',
          step: 0.065,
          dur: 0.28,
          peak: 0.12,
          lp: 3400,
        });
        break;
      case 'unlock':
        this.arp([523.25, 659.25, 783.99, 1046.5, 1318.51], {
          type: 'triangle',
          step: 0.08,
          dur: 0.42,
          peak: 0.16,
          lp: 3800,
        });
        break;
      case 'sonar_scan':
        this.tone({ type: 'sine', f0: 1480, f1: 1620, dur: 0.11, a: 0.004, peak: 0.09, lp: 3200 });
        break;
    }
  }
}

let singleton: DescentAudio | null = null;

export function getDescentAudio(): DescentAudio {
  if (!singleton) singleton = new DescentAudio();
  return singleton;
}

export function playSfx(name: SfxName): void {
  void getDescentAudio().eventFromGesture(name);
}
