// All canvas drawing. One job: turn the world state into the autumn farm,
// the kitchen, the turkey, the farmer and every screen the player sees.
import { PALETTE, STAGES, TUNING, VIEW, stageFor, stageIndexFor } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(0.62, stage.sky[1]);
  gradient.addColorStop(0.63, stage.ground);
  gradient.addColorStop(1, '#5a3a1e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Drifting autumn sun and a few lazy clouds.
  ctx.fillStyle = 'rgba(255, 236, 170, 0.9)';
  ctx.beginPath();
  ctx.arc(830, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 235, 0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 12 + i * 340) % 1100) - 70;
    ctx.beginPath();
    ctx.ellipse(cx, 66 + i * 34, 52, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, stage, distance) {
  const offset = (distance * 10) % 64;
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 14);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, VIEW.groundY + 14, VIEW.width, VIEW.height - VIEW.groundY - 14);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = -offset; x < VIEW.width; x += 64) {
    ctx.fillRect(x, VIEW.groundY + 16, 26, 5);
    ctx.fillRect(x + 34, VIEW.groundY + 34, 20, 5);
  }
  // Fence posts marching past in the farmyard and barn.
  if (stageIndexFor(distance) < 2) {
    ctx.fillStyle = '#7a4a22';
    for (let x = -((distance * 10) % 150); x < VIEW.width; x += 150) {
      ctx.fillRect(x, VIEW.groundY - 46, 10, 46);
      ctx.fillRect(x + 10, VIEW.groundY - 40, 140, 7);
      ctx.fillRect(x + 10, VIEW.groundY - 24, 140, 7);
    }
  }
}

export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const groundY = VIEW.groundY;
  const feetY = groundY - turkey.y;
  const bob = turkey.onGround ? Math.sin(turkey.runCycle) * 3 : 0;
  const bodyY = feetY - 34 + bob;
  // Soft ground shadow that shrinks as the turkey jumps higher.
  const shadowScale = Math.max(0.35, 1 - turkey.y / 320);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 4, groundY + 6, 30 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, bodyY);
  if (turkey.stumble > 0) ctx.rotate(Math.sin(time * 40) * 0.08);
  // Fanned tail feathers.
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.feather[i];
    ctx.beginPath();
    ctx.ellipse(-26, -6, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body, wing, legs.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, 2, 18, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b705';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, 22);
  ctx.lineTo(-8, feetY - bodyY);
  ctx.moveTo(8, 22);
  ctx.lineTo(8, feetY - bodyY);
  ctx.stroke();
  // Head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -24);
  ctx.lineTo(50, -19);
  ctx.lineTo(36, -15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(38, -12, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(30, -25, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (turkey.hidden) {
    ctx.fillStyle = 'rgba(20, 20, 10, 0.35)';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN!', x + 10, bodyY - 58);
  }
}

export function drawFarmer(ctx, farmer, turkey, time) {
  const x = turkey.x - farmer.gap - 46;
  if (x < -90) return;
  const feetY = VIEW.groundY;
  const bob = Math.abs(Math.sin(farmer.runCycle)) * -6;
  ctx.save();
  ctx.translate(x, feetY + bob);
  // Legs mid-stride.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-12 + Math.sin(farmer.runCycle) * 10, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(12 - Math.sin(farmer.runCycle) * 10, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -58, 28, 28);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -78, 32, 22);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-16, -78, 6, 22);
  ctx.fillRect(10, -78, 6, 22);
  // Arms pumping, one hand holding a net.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-26, -52 + Math.sin(farmer.runCycle) * 8);
  ctx.moveTo(14, -72);
  ctx.lineTo(28, -58 - Math.sin(farmer.runCycle) * 8);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(34, -66, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -96, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -108, 22, 13);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(5, -90, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -82);
  ctx.quadraticCurveTo(0, -78, 6, -82);
  ctx.stroke();
  ctx.restore();
  if (farmer.searching > 0) {
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Where did that bird go?!', x + 20, feetY - 128);
  } else if (farmer.gap < 70) {
    ctx.fillStyle = '#ffdd55';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('“COME BACK HERE!”', x + 20, feetY - 128);
  }
}

function drawObstacle(ctx, obstacle, groundY, time) {
  const y = obstacle.kind === 'knife-fall' ? obstacle.fallY : groundY - obstacle.height;
  if (obstacle.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(obstacle.x, y, 6, obstacle.height);
    ctx.fillRect(obstacle.x + obstacle.width - 6, y, 6, obstacle.height);
    ctx.fillRect(obstacle.x, y + 8, obstacle.width, 8);
    ctx.fillRect(obstacle.x, y + 30, obstacle.width, 8);
    ctx.fillRect(obstacle.x, y + 52, obstacle.width, 8);
  } else if (obstacle.kind === 'bale') {
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, obstacle.x, y, obstacle.width, obstacle.height, 8);
    ctx.fill();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(obstacle.x + 6, y + 12);
    ctx.lineTo(obstacle.x + obstacle.width - 6, y + 12);
    ctx.moveTo(obstacle.x + 6, y + 28);
    ctx.lineTo(obstacle.x + obstacle.width - 6, y + 28);
    ctx.stroke();
  } else if (obstacle.kind === 'pumpkin') {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(obstacle.x + obstacle.width / 2, y + obstacle.height / 2 + 6, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f7d32';
    ctx.fillRect(obstacle.x + obstacle.width / 2 - 3, y - 2, 6, 12);
  } else if (obstacle.kind === 'oven') {
    ctx.fillStyle = PALETTE.oven;
    roundRect(ctx, obstacle.x, y, obstacle.width, obstacle.height, 8);
    ctx.fill();
    ctx.fillStyle = '#1d1d22';
    ctx.fillRect(obstacle.x + 12, y + 14, obstacle.width - 24, 34);
    const flicker = Math.sin(time * 14 + obstacle.x) * 4;
    ctx.fillStyle = PALETTE.flame[1];
    ctx.beginPath();
    ctx.ellipse(obstacle.x + obstacle.width / 2, y + 30, 16 + flicker * 0.3, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.flame[0];
    ctx.beginPath();
    ctx.ellipse(obstacle.x + obstacle.width / 2, y + 32, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cfd6dd';
    ctx.fillRect(obstacle.x + 12, y + 58, obstacle.width - 24, 6);
    ctx.fillStyle = '#ffdd55';
    ctx.beginPath();
    ctx.arc(obstacle.x + obstacle.width - 16, y + 76, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Carving knife, falling or planted.
    ctx.save();
    ctx.translate(obstacle.x + obstacle.width / 2, y + obstacle.height / 2);
    ctx.rotate(obstacle.kind === 'knife-fall' ? 0.5 : -0.35);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(9, 6);
    ctx.lineTo(-9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-5, 6, 10, 22);
    ctx.restore();
  }
}

function drawPickup(ctx, pickup, groundY, time) {
  const x = pickup.x;
  if (pickup.kind === 'corn') {
    const y = groundY - 46 + Math.sin(time * 3 + pickup.bob) * 4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    ctx.fillStyle = PALETTE.corn;
    roundRect(ctx, -8, -18, 16, 36, 8);
    ctx.fill();
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(0, 26);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let row = -12; row < 12; row += 6) ctx.fillRect(-5, row, 10, 2);
    ctx.restore();
  } else {
    const y = groundY - 150 + Math.sin(time * 4) * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2) * 0.2);
    ctx.fillStyle = '#f2b705';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath();
    ctx.ellipse(0, -8, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHaystack(ctx, stack, groundY) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(stack.x, groundY);
  ctx.quadraticCurveTo(stack.x + stack.width / 2, groundY - stack.height - 18, stack.x + stack.width, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87c1e';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(stack.x + (stack.width * i) / 5, groundY - 6);
    ctx.lineTo(stack.x + (stack.width * i) / 5 - 8, groundY - stack.height * 0.6);
    ctx.stroke();
  }
  if (!stack.used) {
    ctx.fillStyle = 'rgba(255,247,230,0.9)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', stack.x + stack.width / 2, groundY - stack.height - 24);
  }
}

export function drawWorld(ctx, world, turkey, farmer, time) {
  const stage = stageFor(world.distance);
  drawSky(ctx, stage, time);
  // The kitchen shows a window and a hanging pan instead of fences.
  if (stageIndexFor(world.distance) === 2) {
    ctx.fillStyle = 'rgba(255, 240, 200, 0.25)';
    ctx.fillRect(60, 60, 130, 110);
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 5;
    ctx.strokeRect(60, 60, 130, 110);
    ctx.beginPath();
    ctx.moveTo(125, 60);
    ctx.lineTo(125, 170);
    ctx.moveTo(60, 115);
    ctx.lineTo(190, 115);
    ctx.stroke();
  }
  for (const stack of world.haystacks) drawHaystack(ctx, stack, VIEW.groundY);
  for (const pickup of world.pickups) if (!pickup.taken) drawPickup(ctx, pickup, VIEW.groundY, time);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, VIEW.groundY, time);
  drawGround(ctx, stage, world.distance);
  drawFarmer(ctx, farmer, turkey, time);
  drawTurkey(ctx, turkey, time);
}

export function drawHud(ctx, world, turkey, farmer, muted) {
  const stage = stageFor(world.distance);
  const stageIndex = stageIndexFor(world.distance);
  // Top bar.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  roundRect(ctx, 12, 10, 560, 54, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.hud;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 26, 34);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)}m / ${TUNING.goalDistance}m`, 26, 56);
  ctx.fillText(`STAGE ${stageIndex + 1} · ${stage.name.toUpperCase()}`, 250, 34);
  ctx.fillText(`BEST ${Math.floor(world.best)}`, 250, 56);
  // Lives as hearts.
  for (let i = 0; i < TUNING.maxLives; i++) {
    const x = 600 + i * 34;
    ctx.fillStyle = i < world.lives ? '#ff5566' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, 30, 10, 0, Math.PI * 2);
    ctx.arc(x + 16, 30, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8, 32);
    ctx.lineTo(x + 8, 52);
    ctx.lineTo(x + 24, 32);
    ctx.closePath();
    ctx.fill();
  }
  // Sprint meter.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  roundRect(ctx, 12, 72, 180, 16, 8);
  ctx.fill();
  ctx.fillStyle = turkey.sprint > 25 ? '#7fd069' : '#ff9933';
  roundRect(ctx, 14, 74, 176 * (turkey.sprint / 100), 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('SPRINT (SHIFT)', 198, 84);
  // Distance progress to the woods.
  const progress = Math.min(1, world.distance / TUNING.goalDistance);
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  roundRect(ctx, VIEW.width - 268, 10, 256, 54, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, VIEW.width - 256, 26, 232, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7fd069';
  roundRect(ctx, VIEW.width - 256, 26, 232 * progress, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏃 FARM  →  🌲 THE WOODS', VIEW.width - 140, 56);
  // Farmer proximity warning.
  if (farmer.gap < 70) {
    ctx.fillStyle = farmer.gap < 45 ? 'rgba(255, 40, 20, 0.85)' : 'rgba(255, 150, 20, 0.85)';
    roundRect(ctx, VIEW.width / 2 - 130, 96, 260, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.gap < 45 ? '⚠ THE FARMER IS ON YOU!' : 'The farmer is closing in…', VIEW.width / 2, 119);
  }
  ctx.fillStyle = 'rgba(255,247,230,0.85)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'M: sound OFF · P: pause' : 'M: sound ON · P: pause', VIEW.width - 12, VIEW.height - 12);
  ctx.textAlign = 'left';
  ctx.fillText('SPACE jump ×2 · ↓ hide in hay · SHIFT sprint', 12, VIEW.height - 12);
}

export function drawButton(ctx, label, x, y, w, h, hover) {
  ctx.fillStyle = hover ? '#ffb347' : '#f2b705';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#4a2c05';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
}

export function drawTitle(ctx, mouse, time) {
  ctx.fillStyle = 'rgba(40, 20, 5, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('🦃 The Great Turkey Escape 🦃', VIEW.width / 2, 192);
  ctx.fillStyle = '#fff7e6';
  ctx.font = '18px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer wants dinner.', VIEW.width / 2, 228);
  ctx.fillText('You are the dinner. Run 1000m to the woods!', VIEW.width / 2, 254);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('SPACE / ↑ jump (twice for a double jump) · ↓ hide in a haystack · SHIFT sprint', VIEW.width / 2, 300);
  ctx.fillText('Grab corn (+50) and golden feathers (+150) · Don’t let the farmer catch you!', VIEW.width / 2, 324);
  const hover = mouse.x > 360 && mouse.x < 600 && mouse.y > 360 && mouse.y < 420;
  drawButton(ctx, '▶  START THE ESCAPE', 360, 360, 240, 60, hover);
  ctx.fillStyle = 'rgba(255,247,230,0.85)';
  ctx.font = '13px sans-serif';
  ctx.fillText('or press ENTER · M mute · P pause · made with love, no turkeys were harmed', VIEW.width / 2, 448);
  return hover;
}

export function drawEnd(ctx, kind, world, mouse) {
  ctx.fillStyle = kind === 'escaped' ? 'rgba(20, 60, 25, 0.62)' : 'rgba(60, 10, 5, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#b8ff9e';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('YOU ESCAPED! 🌲', VIEW.width / 2, 150);
    ctx.fillStyle = '#fff7e6';
    ctx.font = '22px sans-serif';
    ctx.fillText('The turkey made it to the woods — Thanksgiving is saved!', VIEW.width / 2, 196);
  } else {
    ctx.fillStyle = '#ffb0a0';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('CAUGHT! 🍗', VIEW.width / 2, 150);
    ctx.fillStyle = '#fff7e6';
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer got you… but every great escape deserves a retry.', VIEW.width / 2, 196);
  }
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Final score ${Math.floor(world.score)}  ·  Distance ${Math.floor(world.distance)}m`, VIEW.width / 2, 246);
  ctx.font = '18px sans-serif';
  ctx.fillText(`Best score ${Math.floor(world.best)}`, VIEW.width / 2, 278);
  const hover = mouse.x > 360 && mouse.x < 600 && mouse.y > 320 && mouse.y < 380;
  drawButton(ctx, '↻  RUN AGAIN', 360, 320, 240, 60, hover);
  ctx.fillStyle = 'rgba(255,247,230,0.85)';
  ctx.font = '14px sans-serif';
  ctx.fillText('or press ENTER / SPACE to run again', VIEW.width / 2, 410);
  return hover;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff7e6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 250);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep running for your life.', VIEW.width / 2, 290);
}

export function drawStageToast(ctx, stage, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(stage.name.toUpperCase(), VIEW.width / 2, 190);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(stage.note, VIEW.width / 2, 222);
  ctx.restore();
}
