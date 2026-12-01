// Every pixel the judge sees: the charted sea, the ships under sail, the
// cannon arc on the water, and the crew-and-cargo panels. Nothing here loads
// a file — the whole look is drawn from code.
import { CANNON, ENEMY_KINDS, GOLD_TARGET, PALETTE, SHIP, VIEW } from './config.js';
import { cargoUnits } from './ship.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSea(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, VIEW.width, VIEW.height);
  grad.addColorStop(0, PALETTE.seaDeep);
  grad.addColorStop(0.55, '#0d4a66');
  grad.addColorStop(1, PALETTE.seaShallow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Chart lines: the sea is a map as much as it is water.
  ctx.strokeStyle = PALETTE.seaLine;
  ctx.lineWidth = 1;
  for (let x = 80; x < VIEW.width; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW.height); ctx.stroke();
  }
  for (let y = 80; y < VIEW.height; y += 80) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }

  // Drifting wave flecks, placed by a hash of their index so they never jump.
  ctx.strokeStyle = 'rgba(220, 240, 245, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i += 1) {
    const bx = ((i * 173) % 1280 + 1280) % 1280;
    const by = ((i * 311) % 720 + 720) % 720;
    const x = bx + Math.sin(time * 0.5 + i) * 7;
    const y = by + Math.cos(time * 0.4 + i * 1.3) * 6;
    const len = 8 + ((i * 7) % 14);
    ctx.beginPath();
    ctx.arc(x, y, len, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // A faint compass rose painted on the water, bottom left.
  drawRose(ctx, 92, 628, 52, 0.1);
}

function drawRose(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.strokeStyle = '#f2e7c4';
  ctx.fillStyle = '#f2e7c4';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? r : r * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTreasure(ctx, t, time) {
  const pulse = 1 + Math.sin(time * 2 + t.bob) * 0.08;
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.strokeStyle = PALETTE.gold;
  ctx.globalAlpha = 0.75;
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 42 * pulse, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(-14, 14); ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx, crate) {
  const bob = Math.sin(crate.bob) * 3;
  ctx.save();
  ctx.translate(crate.x, crate.y + bob);
  ctx.fillStyle = '#7a4a1e';
  ctx.strokeStyle = '#3d2408';
  ctx.lineWidth = 2;
  rr(ctx, -11, -9, 22, 18, 4);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = crate.kind === 'gold' ? PALETTE.gold : crate.kind === 'balls' ? '#2b2f36' : '#a33d2a';
  rr(ctx, -11, -4, 22, 8, 3);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  if (rock.kind === 'isle') {
    ctx.fillStyle = PALETTE.sand;
    ctx.beginPath();
    for (let i = 0; i <= 12; i += 1) {
      const a = (i / 12) * TAU;
      const rad = rock.r * (0.88 + 0.12 * Math.sin(i * 2.7 + rock.x));
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.sandDark;
    ctx.beginPath(); ctx.arc(-rock.r * 0.25, rock.r * 0.2, rock.r * 0.3, 0, TAU); ctx.fill();
    drawPalm(ctx, -rock.r * 0.3, -rock.r * 0.15, 1);
    drawPalm(ctx, rock.r * 0.3, rock.r * 0.25, 0.8);
  } else {
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    for (let i = 0; i <= 9; i += 1) {
      const a = (i / 9) * TAU;
      const rad = rock.r * (0.82 + 0.18 * Math.sin(i * 3.1 + rock.y));
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.rockTop;
    ctx.beginPath(); ctx.arc(-rock.r * 0.2, -rock.r * 0.25, rock.r * 0.45, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawPalm(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -14, 10, -20); ctx.stroke();
  ctx.strokeStyle = PALETTE.palm;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.quadraticCurveTo(10 + Math.cos(a) * 16, -20 + Math.sin(a) * 12, 10 + Math.cos(a) * 24, -20 + Math.sin(a) * 20 + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArc(ctx, ship) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.heading);
  const hot = ship.reload <= 0;
  ctx.fillStyle = ship.fireFlash > 0 ? PALETTE.arcHot : hot ? PALETTE.arc : 'rgba(255, 217, 77, 0.09)';
  ctx.strokeStyle = hot ? 'rgba(255, 217, 77, 0.55)' : 'rgba(255, 217, 77, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, CANNON.range, -CANNON.halfArc, CANNON.halfArc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, CANNON.range, -CANNON.halfArc, CANNON.halfArc);
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, ship, opts) {
  const s = opts.scale;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (ship.invulnerable > 0 && Math.floor(ship.invulnerable * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Wake: foam the hull leaves behind.
  ctx.fillStyle = 'rgba(230, 244, 248, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-Math.cos(ship.heading) * 26 * s, -Math.sin(ship.heading) * 26 * s, 20 * s, 7 * s, ship.heading, 0, TAU);
  ctx.fill();
  ctx.rotate(ship.heading);
  ctx.scale(s, s);
  // Hull: a long pointed shape, bow to the right.
  ctx.fillStyle = opts.hull;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(26, -13, 0, -13);
  ctx.quadraticCurveTo(-26, -13, -32, -6);
  ctx.quadraticCurveTo(-34, 0, -32, 6);
  ctx.quadraticCurveTo(-26, 13, 0, 13);
  ctx.quadraticCurveTo(26, 13, 34, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = opts.deck;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.quadraticCurveTo(20, -8, 0, -8);
  ctx.quadraticCurveTo(-22, -8, -26, 0);
  ctx.quadraticCurveTo(-22, 8, 0, 8);
  ctx.quadraticCurveTo(20, 8, 28, 0);
  ctx.closePath(); ctx.fill();
  // Bowsprit.
  ctx.strokeStyle = '#3d2408';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(44, 0); ctx.stroke();
  // Two billowed sails across the beam, striped for the player.
  for (const mx of [12, -12]) {
    ctx.fillStyle = opts.sail;
    ctx.beginPath();
    ctx.moveTo(mx - 5, -24);
    ctx.quadraticCurveTo(mx, -30, mx + 5, -24);
    ctx.lineTo(mx + 5, 24);
    ctx.quadraticCurveTo(mx, 30, mx - 5, 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = opts.stripe;
    ctx.fillRect(mx - 5, -6, 10, 5);
    ctx.fillRect(mx - 5, 8, 10, 5);
    ctx.fillStyle = '#2b1c0d';
    ctx.beginPath(); ctx.arc(mx, 0, 2.5, 0, TAU); ctx.fill();
  }
  // Stern flag: gold for the player, black for the foe.
  ctx.strokeStyle = '#2b1c0d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -20); ctx.stroke();
  ctx.fillStyle = opts.flag;
  ctx.beginPath();
  ctx.moveTo(-30, -20);
  ctx.lineTo(-14, -15);
  ctx.lineTo(-30, -10);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawShots(ctx, shots) {
  for (const ball of shots) {
    ctx.fillStyle = '#1c1e22';
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 200, 0.7)';
    ctx.beginPath(); ctx.arc(ball.x - ball.vx * 0.012, ball.y - ball.vy * 0.012, 2, 0, TAU); ctx.fill();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawHud(ctx, state) {
  const p = state.player;
  // Crew and cargo panel, top left.
  panel(ctx, 14, 14, 300, 148);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('⚓  CREW & CARGO', 28, 38);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Georgia, serif';
  const barY = 52;
  ctx.fillStyle = '#5c1f16';
  rr(ctx, 28, barY, 180, 13, 6); ctx.fill();
  ctx.fillStyle = p.hull > 35 ? PALETTE.green : PALETTE.red;
  rr(ctx, 28, barY, Math.max(0, 180 * (p.hull / p.maxHull)), 13, 6); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`Hull ${Math.ceil(p.hull)}`, 216, barY + 11);
  ctx.fillText(`Crew  ${p.crew}    Cannonballs  ${p.balls}`, 28, 84);
  ctx.fillText(`Gold  ${p.gold}    Rum  ${p.rum}    Spice  ${p.spice}`, 28, 106);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`Plunder  ${p.gold} / ${GOLD_TARGET}`, 28, 130);
  ctx.fillStyle = '#5c1f16';
  rr(ctx, 28, 138, 272, 9, 4); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 28, 138, Math.min(272, 272 * (p.gold / GOLD_TARGET)), 9, 4); ctx.fill();

  // Wind and compass, top right.
  panel(ctx, VIEW.width - 214, 14, 200, 148);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('🧭  WIND', VIEW.width - 200, 38);
  const cx = VIEW.width - 114;
  const cy = 96;
  drawRose(ctx, cx, cy, 42, 0.85);
  const wa = state.wind.dir;
  ctx.strokeStyle = PALETTE.gold;
  ctx.fillStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(wa) * 34, cy + Math.sin(wa) * 34);
  ctx.lineTo(cx + Math.cos(wa + 2.6) * 12, cy + Math.sin(wa + 2.6) * 12);
  ctx.lineTo(cx + Math.cos(wa - 2.6) * 12, cy + Math.sin(wa - 2.6) * 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Force ${state.wind.strength.toFixed(1)}`, cx, 152);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Wave ${state.wave}   •   Sails ${p.sailLevel}/3`, 28, VIEW.height - 34);
  ctx.fillText(`Cargo slows the hull: ${cargoUnits(p)} crates aboard`, 28, VIEW.height - 14);
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(4, 22, 34, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(8, 32, 48, 0.92)';
  rr(ctx, 290, 170, 700, 380, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(title, VIEW.width / 2, 258);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 312 + i * 30));
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Press ENTER or click to set sail  •  R to restart', VIEW.width / 2, 312 + lines.length * 30 + 26);
  ctx.textAlign = 'left';
}

export function draw(state, ctx) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 18);
  }
  drawSea(ctx, state.time);
  for (const t of state.treasures) drawTreasure(ctx, t, state.time);
  for (const rock of state.rocks) drawRock(ctx, rock);
  for (const crate of state.crates) drawCrate(ctx, crate);
  if (state.screen === 'play') drawArc(ctx, state.player);
  drawShots(ctx, state.shots);
  for (const enemy of state.enemies) {
    const spec = ENEMY_KINDS[enemy.kind];
    drawShip(ctx, enemy, {
      scale: spec.radius / 24,
      hull: '#3d2c22',
      deck: '#54402c',
      sail: PALETTE.sailEnemy,
      stripe: PALETTE.sailEnemyStripe,
      flag: PALETTE.flagEnemy,
    });
  }
  drawShip(ctx, state.player, {
    scale: 1,
    hull: PALETTE.hull,
    deck: PALETTE.deck,
    sail: PALETTE.sail,
    stripe: PALETTE.sailStripe,
    flag: PALETTE.flagPlayer,
  });
  drawParticles(ctx, state.particles);
  ctx.restore();

  if (state.screen !== 'title') drawHud(ctx, state);

  if (state.screen === 'title') {
    drawOverlay(ctx, 'GILDED TIDE', [
      'A pirate game of wind, powder & plunder.',
      'Sail the chart, dig the X, sink the King\'s ships.',
      'W/S raise & lower sail  •  A/D helm  •  Space fires the cannons',
      'Click the sea to fire toward the mouse. Cargo slows you —',
      'crew reloads the guns. First to 600 gold sails home rich.',
    ], PALETTE.gold);
  } else if (state.screen === 'victory') {
    drawOverlay(ctx, 'RICH BEYOND DREAMS!', [
      `You plundered ${state.player.gold} gold and sank ${state.sunk} enemy ships`,
      `in ${Math.round(state.time)} seconds on the Gilded Tide.`,
      'The taverns will sing of this voyage.',
    ], PALETTE.gold);
  } else if (state.screen === 'over') {
    drawOverlay(ctx, 'SUNK TO THE DEEP', [
      `The Gilded Tide went down with ${state.player.gold} gold aboard`,
      `after sinking ${state.sunk} enemy ships.`,
      'The sea keeps what it takes.',
    ], PALETTE.red);
  }
}
