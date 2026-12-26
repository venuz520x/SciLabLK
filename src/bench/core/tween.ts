/** Tiny frame-driven timeline so each practical can script its own animations. */
type Job = { t: number; dur: number; step: (k: number) => void; done: () => void };

export const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

export class Timeline {
  private jobs = new Set<Job>();
  run(dur: number, step: (k: number) => void): Promise<void> {
    return new Promise((done) => this.jobs.add({ t: 0, dur, step, done }));
  }
  update(dt: number) {
    for (const j of [...this.jobs]) {
      j.t += dt;
      const k = Math.min(1, j.t / j.dur);
      j.step(k);
      if (k >= 1) { this.jobs.delete(j); j.done(); }
    }
  }
  clear() { this.jobs.clear(); }
}
