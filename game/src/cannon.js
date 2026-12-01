// Cannonballs: the volley, its flight, its splash, and what it hits.
// A ball that finds no hull ends in the sea, and the sea answers.
import { CANNON, ENEMY_KINDS, SHIP } from './config.js';
import { distance } from './random.js';
import { reloadTime } from './ship.js';

export function fireVolley(state, ship, tx, ty, fromPlayer) {
  const spec = fromPlayer ? null : ENEMY_KINDS[ship.kind];
  const count = CANNON.volley;
  const aim = Math.atan2(ty - ship.y, tx - ship.x);
  for (let i = 0; i < count; i += 1) {
    const spread = (i - (count - 1) / 2) * CANNON.spread;
    const angle = aim + spread;
    state.shots.push({
      x: ship.x + Math.cos(angle) * 30,
      y: ship.y + Math.sin(angle) * 30,
      vx: Math.cos(angle) * CANNON.ballSpeed,
      vy: Math.sin(angle) * CANNON.ballSpeed,
      life: CANNON.ballLife,
      damage: fromPlayer ? CANNON.damage : (spec ? spec.damage : 6),
      fromPlayer,
    });
  }
  ship.fireFlash = 0.18;
  if (fromPlayer) {
    ship.balls -= 1;
    ship.reload = reloadTime(ship);
  } else {
    ship.reload = ENEMY_KINDS[ship.kind].reload;
  }
}

export function stepShots(state, dt) {
  const player = state.player;
  for (let i = state.shots.length - 1; i >= 0; i -= 1) {
    const ball = state.shots[i];
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.life -= dt;
    let spent = ball.life <= 0;
    if (!spent) {
      if (ball.fromPlayer) {
        for (const enemy of state.enemies) {
          if (distance(ball.x, ball.y, enemy.x, enemy.y) < ENEMY_KINDS[enemy.kind].radius + 6) {
            enemy.hull -= ball.damage;
            burst(state, ball.x, ball.y, '#ffb347', 10);
            spent = true;
            break;
          }
        }
      } else if (player.invulnerable <= 0 && distance(ball.x, ball.y, player.x, player.y) < SHIP.radius + 6) {
        player.hull -= ball.damage;
        player.invulnerable = 0.4;
        burst(state, ball.x, ball.y, '#ff7a5c', 12);
        state.shake = 0.25;
        spent = true;
      }
      if (!spent) {
        for (const rock of state.rocks) {
          if (distance(ball.x, ball.y, rock.x, rock.y) < rock.r) {
            burst(state, ball.x, ball.y, '#c9c2b4', 8);
            spent = true;
            break;
          }
        }
      }
    }
    if (spent && ball.life > 0) {
      // A hit spends the ball at once; a spent ball that lived out its
      // range dies in a splash instead.
    } else if (ball.life <= 0) {
      splash(state, ball.x, ball.y);
    }
    if (spent || ball.life <= 0) state.shots.splice(i, 1);
  }
}

export function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65,
      size: 2 + Math.random() * 3.5,
      color,
      kind: 'spark',
    });
  }
}

export function splash(state, x, y) {
  for (let i = 0; i < 7; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * 60;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.3 + Math.random() * 0.25,
      maxLife: 0.55,
      size: 2 + Math.random() * 3,
      color: '#bfe6ef',
      kind: 'splash',
    });
  }
}

export function stepParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}
