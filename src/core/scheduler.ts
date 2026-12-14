export type TickHandler = (dtSec: number, elapsedSec: number) => void;

export class FrameScheduler {
  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private paused = false;
  private speed = 1;
  private handlers = new Set<TickHandler>();
  private visBound: () => void;

  constructor() {
    this.visBound = () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (!this.paused && this.handlers.size > 0) {
        this.lastTs = performance.now();
        this.startLoop();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.visBound);
    }
  }

  subscribe(fn: TickHandler): () => void {
    this.handlers.add(fn);
    if (!this.paused && this.rafId === null && (typeof document === 'undefined' || !document.hidden)) {
      this.lastTs = performance.now();
      this.startLoop();
    }
    return () => {
      this.handlers.delete(fn);
      if (this.handlers.size === 0) this.stopLoop();
    };
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopLoop();
    } else if (this.handlers.size > 0) {
      this.lastTs = performance.now();
      this.startLoop();
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.25, Math.min(4, speed));
  }

  getSpeed(): number {
    return this.speed;
  }

  resetElapsed(): void {
    this.elapsed = 0;
  }

  destroy(): void {
    this.stopLoop();
    this.handlers.clear();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visBound);
    }
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    const step = (ts: number) => {
      const rawDt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      const dt = rawDt * this.speed;
      this.elapsed += dt;
      this.handlers.forEach((h) => h(dt, this.elapsed));
      if (!this.paused && this.handlers.size > 0) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
