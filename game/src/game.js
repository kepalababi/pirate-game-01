// The game itself: the state, the rules, and the step that moves them.
// Screens: title → play → victory (600 gold) or over (hull gone).
import { CANNON, CHART, ENEMY_KINDS, ENEMY_ORDER, GOLD_TARGET, MAX_ENEMIES, SHIP, TREASURE_GOLD, VIEW, WAVE_GAP_SECONDS } from './config.js';
import { makeRng, clamp, distance, pick, range } from './random.js';
import { createWind, stepWind } from './wind.js';
import { createPlayer, inFiringArc, reloadTime, stepPlayer } from './ship.js';
import { createEnemy, enemyWantsToFire, spawnEdge, stepEnemy } from './enemy.js';
import { burst, fireVolley, splash, stepParticles, stepShots } from './cannon.js';
import { buildChart, dropLoot, placeTreasure, rockCollision, stepCrates } from './sea.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const rocks = buildChart(rng);
  const world = {
    seed,
    rng,
    time: 0,
    screen: 'title',
    wind: createWind(rng),
    player: createPlayer(),
    enemies: [],
    shots: [],
    crates: [],
    treasures: [],
    rocks,
    particles: [],
    wave: 0,
    spawnTimer: 7,
    sunk: 0,
    shake: 0,
    message: '',
    messageTimer: 0,
  };
  world.treasures.push(placeTreasure(rng, rocks, [world.player]));
  world.treasures.push(placeTreasure(rng, rocks, [world.player, world.treasures[0]]));
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
}

function spawnWaveEnemy(world) {
  const kind = ENEMY_ORDER[world.wave % ENEMY_ORDER.length];
  const at = spawnEdge(world.rng);
  if (distance(at.x, at.y, world.player.x, world.player.y) < 320) return;
  world.enemies.push(createEnemy(world.rng, kind, at.x, at.y));
  world.wave += 1;
}

function nearestEnemyInArc(world) {
  const p = world.player;
  let best = null;
  let bestDist = Infinity;
  for (const enemy of world.enemies) {
    const d = distance(p.x, p.y, enemy.x, enemy.y);
    if (d < bestDist && inFiringArc(p, enemy.x, enemy.y)) {
      best = enemy;
      bestDist = d;
    }
  }
  return best;
}

function firePlayer(world, audio, tx, ty) {
  const p = world.player;
  if (p.reload > 0 || p.balls <= 0) return;
  if (!inFiringArc(p, tx, ty)) return;
  fireVolley(world, p, tx, ty, true);
  audio.cannon();
}

function stepPlay(world, input, audio, dt) {
  const p = world.player;
  stepWind(world.wind, world.rng, dt);
  stepPlayer(p, input, world.wind, dt);

  // Fire: Space at the nearest foe in the arc, or a mouse click at a point.
  if (input.wasPressed('Space')) {
    const foe = nearestEnemyInArc(world);
    if (foe) firePlayer(world, audio, foe.x, foe.y);
    else firePlayer(world, audio, p.x + Math.cos(p.heading) * CANNON.range, p.y + Math.sin(p.heading) * CANNON.range);
  }
  if (input.mouse.clicked) firePlayer(world, audio, input.mouse.clickX, input.mouse.clickY);

  // Foes close in and shoot back.
  for (const enemy of world.enemies) {
    stepEnemy(enemy, p, dt, world.time);
    if (enemyWantsToFire(enemy, p)) {
      fireVolley(world, enemy, p.x, p.y, false);
      audio.cannon();
    }
  }
  stepShots(world, dt);
  stepParticles(world, dt);
  stepCrates(world, dt);

  // Rocks bite.
  const hit = rockCollision(p, world.rocks);
  if (hit && p.invulnerable <= 0) {
    p.hull -= SHIP.rockDamage;
    p.speed *= 0.4;
    p.invulnerable = 0.8;
    world.shake = 0.3;
    burst(world, p.x, p.y, '#c9c2b4', 10);
    audio.hit();
  }
  for (const enemy of world.enemies) rockCollision(enemy, world.rocks);

  // Pick up what the sea offers.
  for (let i = world.crates.length - 1; i >= 0; i -= 1) {
    const crate = world.crates[i];
    if (distance(p.x, p.y, crate.x, crate.y) < CHART.crateRadius + 14) {
      if (crate.kind === 'gold') p.gold += crate.amount;
      else if (crate.kind === 'balls') p.balls += crate.amount;
      else if (crate.kind === 'rum') p.rum += crate.amount;
      else if (crate.kind === 'spice') p.spice += crate.amount;
      burst(world, crate.x, crate.y, '#ffd94d', 8);
      audio.coin();
      world.crates.splice(i, 1);
    }
  }
  for (let i = 0; i < world.treasures.length; i += 1) {
    const t = world.treasures[i];
    if (distance(p.x, p.y, t.x, t.y) < CHART.treasureRadius) {
      p.gold += TREASURE_GOLD;
      burst(world, t.x, t.y, '#ffd94d', 22);
      audio.treasure();
      world.treasures[i] = placeTreasure(world.rng, world.rocks, [p, ...world.treasures.filter((o) => o !== t)]);
    }
  }

  // The dead leave loot behind.
  for (let i = world.enemies.length - 1; i >= 0; i -= 1) {
    const enemy = world.enemies[i];
    if (enemy.hull <= 0) {
      burst(world, enemy.x, enemy.y, '#ff9a3d', 26);
      splash(world, enemy.x, enemy.y);
      dropLoot(world, enemy.x, enemy.y, world.rng, ENEMY_KINDS[enemy.kind]);
      p.gold += ENEMY_KINDS[enemy.kind].loot;
      world.sunk += 1;
      world.shake = 0.35;
      audio.hit();
      world.enemies.splice(i, 1);
    }
  }

  // Fresh sails on the horizon, on a timer, never more than three.
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.enemies.length < MAX_ENEMIES) {
    spawnWaveEnemy(world);
    world.spawnTimer = WAVE_GAP_SECONDS;
  }

  if (p.gold >= GOLD_TARGET) {
    world.screen = 'victory';
    audio.victory();
  } else if (p.hull <= 0) {
    p.hull = 0;
    world.screen = 'over';
    audio.defeat();
  }
}

export function stepWorld(world, input, audio, dt) {
  world.time += dt;
  world.shake = Math.max(0, world.shake - dt);
  world.messageTimer = Math.max(0, world.messageTimer - dt);

  if (world.screen === 'title') {
    stepWind(world.wind, world.rng, dt);
    stepParticles(world, dt);
    if (input.wasPressed('Enter', 'Space') || input.mouse.clicked) {
      world.screen = 'play';
      audio.unlock();
    }
    return;
  }

  if (world.screen === 'play') {
    stepPlay(world, input, audio, dt);
    return;
  }

  // Victory and defeat: a key or a click sails again.
  stepWind(world.wind, world.rng, dt);
  stepParticles(world, dt);
  if (input.wasPressed('KeyR', 'Enter', 'Space') || input.mouse.clicked) {
    resetWorld(world);
    world.screen = 'play';
    audio.unlock();
  }
}
