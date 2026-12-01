// The screenshot scenes behind ?shot=start|play|broadside|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (sail for the nearest treasure, then the
// nearest crate, then the nearest foe; fire whenever one sits in the arc),
// so the frame is what a short game really looks like and the same seed
// always gives the same frame.
import { GOLD_TARGET, STEP, VIEW } from './config.js';
import { resetWorld, stepWorld } from './game.js';
import { createEnemy } from './enemy.js';
import { inFiringArc } from './ship.js';
import { angleDifference, distance } from './random.js';

const silentAudio = {
  unlock() {},
  cannon() {},
  splash() {},
  hit() {},
  coin() {},
  treasure() {},
  victory() {},
  defeat() {},
};

function fakeInput() {
  const keys = new Set();
  const pressed = new Set();
  return {
    down(...codes) {
      return codes.some((c) => keys.has(c));
    },
    wasPressed(...codes) {
      return codes.some((c) => pressed.has(c));
    },
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
    setKey(code, on) {
      if (on) keys.add(code);
      else keys.delete(code);
    },
    press(code) {
      pressed.add(code);
    },
    endFrame() {
      pressed.clear();
    },
  };
}

function nearestFoeInArc(world) {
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

// Steer for the nearest prize; fire at any foe that wanders into the arc.
function autopilot(world, input) {
  const p = world.player;
  let target = null;
  let best = Infinity;
  for (const t of world.treasures) {
    const d = distance(p.x, p.y, t.x, t.y);
    if (d < best) {
      best = d;
      target = t;
    }
  }
  if (!target || best > 520) {
    for (const c of world.crates) {
      const d = distance(p.x, p.y, c.x, c.y);
      if (d < best) {
        best = d;
        target = c;
      }
    }
  }
  if (!target && world.enemies.length > 0) target = world.enemies[0];
  if (!target) target = { x: VIEW.width / 2, y: VIEW.height / 2 };

  // Keep clear of rocks dead ahead: turn away before the hull finds them.
  let want = Math.atan2(target.y - p.y, target.x - p.x);
  for (const rock of world.rocks) {
    const d = distance(p.x, p.y, rock.x, rock.y);
    if (d < rock.r + 95) {
      const away = Math.atan2(p.y - rock.y, p.x - rock.x);
      want = away;
      break;
    }
  }
  const diff = angleDifference(p.heading, want);
  input.setKey('KeyA', diff < -0.08);
  input.setKey('KeyD', diff > 0.08);
  p.sailLevel = 3;

  const foe = nearestFoeInArc(world);
  if (foe && p.reload <= 0 && p.balls > 0) input.press('Space');
}

export function stageShot(name, world) {
  resetWorld(world);
  if (name === 'start') {
    world.player.sailLevel = 1;
    const input = fakeInput();
    for (let i = 0; i < 5 / STEP; i += 1) stepWorld(world, input, silentAudio, STEP);
    world.screen = 'title';
    return;
  }

  if (name === 'broadside') {
    world.screen = 'play';
    const p = world.player;
    p.x = 480;
    p.y = 360;
    p.heading = 0;
    p.sailLevel = 2;
    p.speed = 90;
    const foe = createEnemy(world.rng, 'brig', 700, 330);
    foe.heading = Math.PI;
    foe.speed = 40;
    foe.reload = 0.2;
    world.enemies.push(foe);
    const input = fakeInput();
    input.press('Space');
    for (let i = 0; i < 0.35 / STEP; i += 1) {
      stepWorld(world, input, silentAudio, STEP);
      input.endFrame();
    }
    return;
  }

  // Play, and end (victory): sail the autopilot until the scene is ready.
  world.screen = 'play';
  const input = fakeInput();
  const limit = name === 'end' ? 600 : 26;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (world.screen !== 'play') break;
    autopilot(world, input);
    stepWorld(world, input, silentAudio, STEP);
    input.endFrame();
  }
  if (name === 'end' && world.screen === 'play') {
    // The autopilot got sunk or ran out of sea: try a fresh chart.
    for (let attempt = 0; attempt < 4 && world.screen === 'play'; attempt += 1) {
      world.seed += 1;
      resetWorld(world);
      world.screen = 'play';
      for (let i = 0; i < 600 / STEP; i += 1) {
        if (world.screen !== 'play') break;
        autopilot(world, input);
        stepWorld(world, input, silentAudio, STEP);
        input.endFrame();
      }
    }
  }
}
