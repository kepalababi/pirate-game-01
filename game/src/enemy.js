// Enemy sails: raiders, brigs and frigates that hunt the player, close to
// broadside range, and fire back. Each one keeps its own helm, so a fight
// against two of them never plays like a fight against one.
import { CANNON, ENEMY_KINDS, VIEW } from './config.js';
import { angleDifference, clamp, pick, range } from './random.js';

export function createEnemy(rng, kind, x, y) {
  const spec = ENEMY_KINDS[kind];
  return {
    kind,
    x,
    y,
    heading: range(rng, 0, Math.PI * 2),
    speed: 0,
    hull: spec.hull,
    maxHull: spec.hull,
    reload: range(rng, 1, 2),
    fireFlash: 0,
    wobble: range(rng, 0, Math.PI * 2),
  };
}

export function spawnEdge(rng) {
  const side = Math.floor(rng() * 4);
  const margin = 50;
  if (side === 0) return { x: range(rng, margin, VIEW.width - margin), y: margin };
  if (side === 1) return { x: range(rng, margin, VIEW.width - margin), y: VIEW.height - margin };
  if (side === 2) return { x: margin, y: range(rng, margin, VIEW.height - margin) };
  return { x: VIEW.width - margin, y: range(rng, margin, VIEW.height - margin) };
}

export function stepEnemy(enemy, player, dt, time) {
  const spec = ENEMY_KINDS[enemy.kind];
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  const toPlayer = Math.atan2(dy, dx);

  // Close in, then hold a broadside: turn across the player's bow.
  let want;
  if (dist > 250) want = toPlayer;
  else want = toPlayer + Math.PI / 2 + Math.sin(time * 0.6 + enemy.wobble) * 0.35;
  const turn = clamp(angleDifference(enemy.heading, want), -1.4 * dt, 1.4 * dt);
  enemy.heading += turn;

  const target = dist > 250 ? spec.speed : spec.speed * 0.55;
  enemy.speed += clamp(target - enemy.speed, -40 * dt, 40 * dt);
  enemy.x += Math.cos(enemy.heading) * enemy.speed * dt;
  enemy.y += Math.sin(enemy.heading) * enemy.speed * dt;
  enemy.x = clamp(enemy.x, spec.radius, VIEW.width - spec.radius);
  enemy.y = clamp(enemy.y, spec.radius, VIEW.height - spec.radius);

  enemy.reload = Math.max(0, enemy.reload - dt);
  enemy.fireFlash = Math.max(0, enemy.fireFlash - dt);
}

// An enemy fires when the player sits inside its own broadside arc.
export function enemyWantsToFire(enemy, player) {
  if (enemy.reload > 0) return false;
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  if (dist > CANNON.range) return false;
  const aim = Math.atan2(dy, dx);
  return Math.abs(angleDifference(enemy.heading, aim)) <= CANNON.halfArc + 0.25;
}
