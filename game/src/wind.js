// The wind: a direction and a strength that wander on their own, so no two
// crossings of the sea play the same. Sailing with it is fast; beating
// straight into it is slow — the helm has to work around it.
import { WIND } from './config.js';
import { clamp, range } from './random.js';

export function createWind(rng) {
  return {
    dir: range(rng, 0, Math.PI * 2),
    strength: range(rng, WIND.strengthMin, WIND.strengthMax),
    gust: 0,
    gustTimer: 0,
  };
}

export function stepWind(wind, rng, dt) {
  wind.dir += range(rng, -WIND.driftPerSecond, WIND.driftPerSecond) * dt * 60 * 0.12;
  wind.strength = clamp(
    wind.strength + range(rng, -WIND.strengthDrift, WIND.strengthDrift) * dt,
    WIND.strengthMin,
    WIND.strengthMax,
  );
  wind.gustTimer -= dt;
  if (wind.gustTimer <= 0) {
    wind.gust = range(rng, -0.25, 0.35);
    wind.gustTimer = range(rng, 4, 9);
  }
}

// How much of the wind a heading catches: 1 downwind, ~0.2 dead into it.
export function windFactor(heading, wind) {
  const diff = Math.abs(((heading - wind.dir) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  const aligned = Math.cos(diff);
  return 0.2 + 0.8 * ((aligned + 1) / 2);
}

export function windSpeed(wind) {
  return wind.strength + wind.gust;
}
