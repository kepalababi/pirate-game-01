// Bootstrap: build the world, then either stage one screenshot scene and
// hold it still, or run the live game at a fixed step.
import { STEP } from './config.js';
import { createWorld, stepWorld } from './game.js';
import { stageShot } from './shots.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { draw } from './render.js';

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();

if (shot) {
  // A screenshot scene: play the real rules forward, then freeze the frame.
  stageShot(shot, world);
  draw(world, ctx);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    while (acc >= STEP) {
      stepWorld(world, input, audio, STEP);
      acc -= STEP;
    }
    input.endFrame();
    draw(world, ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
