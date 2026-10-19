// Seeded Pseudo-Random Number Generator for Academic Simulation Reproducibility
// Algorithm: Mulberry32 PRNG + Box-Muller transform for stochastic distributions

export class SeededRNG {
  private state: number;

  constructor(seed: number = 20261020) {
    this.state = seed >>> 0;
  }

  public setSeed(seed: number): void {
    this.state = seed >>> 0;
  }

  // Returns pseudo-random float in [0, 1)
  public next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Returns float in [min, max)
  public range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  // Returns integer in [min, max] inclusive
  public int(min: number, max: number): number {
    return Math.floor(min + this.next() * (max - min + 1));
  }

  // Bernoulli trial with probability p
  public bool(probability: number = 0.5): boolean {
    return this.next() < probability;
  }

  // Standard Normal (Gaussian) distribution via Box-Muller transform
  public gaussian(mean: number = 0, stdDev: number = 1): number {
    let u1 = this.next();
    let u2 = this.next();
    while (u1 === 0) u1 = this.next();
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return mean + z0 * stdDev;
  }

  // Poisson random variate generator for vehicle arrival processes
  public poisson(lambda: number): number {
    if (lambda <= 0) return 0;
    if (lambda < 30) {
      // Knuth's algorithm
      const L = Math.exp(-lambda);
      let k = 0;
      let p = 1;
      do {
        k++;
        p *= this.next();
      } while (p > L);
      return k - 1;
    } else {
      // Gaussian approximation for large lambda
      const val = Math.round(this.gaussian(lambda, Math.sqrt(lambda)));
      return Math.max(0, val);
    }
  }

  // Exponential random variate for inter-arrival times or holding duration
  public exponential(rate: number): number {
    if (rate <= 0) return 0;
    let u = this.next();
    while (u === 0) u = this.next();
    return -Math.log(u) / rate;
  }
}

export const defaultRNG = new SeededRNG(20261020);
