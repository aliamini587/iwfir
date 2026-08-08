// ============================================================================
// Deterministic PRNG for the canonical mock dataset.
// Every generator in src/lib/mock/ derives its randomness from a seeded
// stream so numbers never change between refreshes. Nothing here uses
// Math.random() — see rule in the build spec (§11: "no raw Math.random
// outside src/lib/sim/").
// ============================================================================

/** mulberry32 — small, fast, deterministic PRNG. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Derive a stable 32-bit seed from a string key so each generator stream is independent but reproducible. */
export function seedFromKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rngFor(key: string): () => number {
  return mulberry32(seedFromKey(key));
}

export class Rng {
  private next: () => number;
  constructor(key: string) {
    this.next = rngFor(key);
  }
  float(min = 0, max = 1): number {
    return min + this.next() * (max - min);
  }
  int(min: number, max: number): number {
    return Math.floor(this.float(min, max + 1));
  }
  bool(pTrue = 0.5): boolean {
    return this.next() < pTrue;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  /** Approximate normal distribution via Box-Muller, clamped. */
  gaussian(mean: number, stdDev: number): number {
    const u1 = Math.max(this.next(), 1e-9);
    const u2 = this.next();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z * stdDev;
  }
}

export function isoDaysAgo(days: number, from = FIXED_TODAY): string {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

export function isoDaysFromNow(days: number, from = FIXED_TODAY): string {
  return isoDaysAgo(-days, from);
}

export function dateOnly(iso: string): string {
  return iso.slice(0, 10);
}

// Fixed reference "today" for the demo so every derived number (days to
// weigh-in, ACWR windows, "last workout: N days ago") stays consistent
// across every view and every refresh, instead of drifting with the
// real clock.
export const FIXED_TODAY = "2026-08-08T09:00:00.000Z";
