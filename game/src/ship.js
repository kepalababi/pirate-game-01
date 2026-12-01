// The player's sloop, the Gilded Tide: helm, sails, cargo and guns.
// Cargo is the game's central trade: every crate of rum and spice aboard
// drags the hull slower, and every hand aboard reloads the guns faster.
import { CANNON, SHIP, VIEW } from './config.js';
import { angleDifference, clamp } from './random.js';
import { windFactor, windSpeed } from './wind.js';

export function createPlayer() {
  return {
    x: VIEW.width / 2,
    y: VIEW.height - 120,
    heading: -Math.PI / 2,
    speed: 0,
    sailLevel: 2,
    hull: SHIP.hull,
    maxHull: SHIP.hull,
    crew: SHIP.crew,
    balls: SHIP.balls,
    gold: 0,
    rum: 0,
    spice: 0,
    reload: 0,
    fireFlash: 0,
    invulnerable: 0,
  };
}

export function cargoUnits(player) {
  return player.rum + player.spice;
}

export function cargoFactor(player) {
  return Math.max(SHIP.cargoSlowMin, 1 - cargoUnits(player) * SHIP.cargoSlowdown);
}

export function reloadTime(player) {
  return Math.max(SHIP.reloadMin, SHIP.reloadBase - player.crew * SHIP.reloadPerCrew);
}

export function playerTargetSpeed(player, wind) {
  const sailShare = player.sailLevel / SHIP.sailLevels;
  return sailShare * SHIP.maxSpeed * windFactor(player.heading, wind) * cargoFactor(player) * (0.75 + 0.25 * windSpeed(wind));
}

export function stepPlayer(player, input, wind, dt) {
  if (input.wasPressed('KeyW', 'ArrowUp')) player.sailLevel = Math.min(SHIP.sailLevels, player.sailLevel + 1);
  if (input.wasPressed('KeyS', 'ArrowDown')) player.sailLevel = Math.max(0, player.sailLevel - 1);

  const turning = (input.down('KeyA', 'ArrowLeft') ? -1 : 0) + (input.down('KeyD', 'ArrowRight') ? 1 : 0);
  const steer = SHIP.turnRate * (0.35 + 0.65 * (player.speed / SHIP.maxSpeed));
  player.heading += turning * steer * dt;

  const target = playerTargetSpeed(player, wind);
  const accel = target > player.speed ? 55 : 90;
  player.speed += clamp(target - player.speed, -accel * dt, accel * dt);

  player.x += Math.cos(player.heading) * player.speed * dt;
  player.y += Math.sin(player.heading) * player.speed * dt;
  player.x = clamp(player.x, SHIP.radius, VIEW.width - SHIP.radius);
  player.y = clamp(player.y, SHIP.radius, VIEW.height - SHIP.radius);

  player.reload = Math.max(0, player.reload - dt);
  player.fireFlash = Math.max(0, player.fireFlash - dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
}

// Can this ship fire at the point? It must lie inside the cannon arc.
export function inFiringArc(ship, tx, ty) {
  const dx = tx - ship.x;
  const dy = ty - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist > CANNON.range || dist < 20) return false;
  const aim = Math.atan2(dy, dx);
  return Math.abs(angleDifference(ship.heading, aim)) <= CANNON.halfArc;
}
