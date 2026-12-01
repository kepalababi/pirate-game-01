// The chart: rocky islets, palm isles, treasure marks and drifting loot.
// Everything the sea holds is placed once per game from the seeded RNG,
// so a chart is fair and a screenshot is repeatable.
import { CHART, VIEW } from './config.js';
import { clamp, distance, range } from './random.js';

export function buildChart(rng) {
  const rocks = [];
  const placed = [{ x: VIEW.width / 2, y: VIEW.height - 120, r: 90 }];
  function clearOf(x, y, r) {
    return placed.every((p) => distance(x, y, p.x, p.y) > p.r + r + 70);
  }
  for (let i = 0; i < CHART.rocks; i += 1) {
    let x = 0;
    let y = 0;
    let r = 0;
    for (let tries = 0; tries < 40; tries += 1) {
      x = range(rng, 90, VIEW.width - 90);
      y = range(rng, 90, VIEW.height - 90);
      r = range(rng, CHART.rockRadiusMin, CHART.rockRadiusMax);
      if (clearOf(x, y, r)) break;
    }
    rocks.push({ x, y, r, kind: 'rock' });
    placed.push({ x, y, r });
  }
  for (let i = 0; i < CHART.isles; i += 1) {
    let x = 0;
    let y = 0;
    let r = 0;
    for (let tries = 0; tries < 40; tries += 1) {
      x = range(rng, 130, VIEW.width - 130);
      y = range(rng, 130, VIEW.height - 130);
      r = range(rng, CHART.isleRadiusMin, CHART.isleRadiusMax);
      if (clearOf(x, y, r)) break;
    }
    rocks.push({ x, y, r, kind: 'isle' });
    placed.push({ x, y, r });
  }
  return rocks;
}

export function placeTreasure(rng, rocks, avoid) {
  for (let tries = 0; tries < 60; tries += 1) {
    const x = range(rng, 90, VIEW.width - 90);
    const y = range(rng, 90, VIEW.height - 90);
    const onRock = rocks.some((rock) => distance(x, y, rock.x, rock.y) < rock.r + CHART.treasureRadius);
    const nearAvoid = avoid.some((p) => distance(x, y, p.x, p.y) < 220);
    if (!onRock && !nearAvoid) return { x, y, bob: range(rng, 0, Math.PI * 2) };
  }
  return { x: VIEW.width / 2, y: 120, bob: 0 };
}

export function dropLoot(state, x, y, rng, spec) {
  const gold = spec ? spec.loot : 30;
  state.crates.push({ x: x + range(rng, -14, 14), y: y + range(rng, -14, 14), kind: 'gold', amount: gold, bob: rng() * 6 });
  if (rng() < 0.7) state.crates.push({ x: x + range(rng, -20, 20), y: y + range(rng, -20, 20), kind: 'balls', amount: 4 + Math.floor(rng() * 5), bob: rng() * 6 });
  if (rng() < 0.6) state.crates.push({ x: x + range(rng, -20, 20), y: y + range(rng, -20, 20), kind: pickCargo(rng), amount: 1 + Math.floor(rng() * 3), bob: rng() * 6 });
}

function pickCargo(rng) {
  return rng() < 0.5 ? 'rum' : 'spice';
}

export function stepCrates(state, dt) {
  for (const crate of state.crates) crate.bob += dt * 2;
}

export function rockCollision(ship, rocks) {
  for (const rock of rocks) {
    const d = distance(ship.x, ship.y, rock.x, rock.y);
    const min = rock.r + 22;
    if (d < min && d > 0.01) {
      const push = (min - d) / d;
      ship.x += (ship.x - rock.x) * push;
      ship.y += (ship.y - rock.y) * push;
      ship.x = clamp(ship.x, 26, VIEW.width - 26);
      ship.y = clamp(ship.y, 26, VIEW.height - 26);
      return rock;
    }
  }
  return null;
}
