// The world: level generation, the farmer's chase, obstacles, pickups and
// collisions. One job: everything that moves or can be hit, and nothing else.
import { OBSTACLES, SCORE, TUNING, stageIndexFor } from './config.js';
import { chance, mulberry32, range } from './random.js';

export const TURKEY = { x: 210, width: 54, height: 62 };

export function makeTurkey() {
  return {
    x: TURKEY.x,
    y: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    jumps: 0,
    hiding: 0,
    hidden: false,
    stumble: 0,
    sprint: 100,
    runCycle: 0,
    facing: 1,
  };
}

export function makeFarmer() {
  return {
    gap: TUNING.farmerStartGap,
    runCycle: 0,
    searching: 0,
    shout: 0,
    caught: false,
  };
}

export function makeWorld(seed = 20261127) {
  return {
    seed,
    rng: mulberry32(seed),
    distance: 0,
    score: 0,
    lives: TUNING.maxLives,
    obstacles: [],
    pickups: [],
    haystacks: [],
    nextSpawnX: 700,
    spawnDistance: 0,
    knifeTimer: 2.5,
    time: 0,
    best: 0,
  };
}

// Spawn one obstacle or pickup ahead of the turkey, harder as stages advance.
export function spawnAhead(world, turkey) {
  const stage = stageIndexFor(world.distance);
  const x = world.nextSpawnX;
  const roll = world.rng();
  if (roll < 0.16) {
    world.haystacks.push({ x, width: 86, height: 74, used: false });
  } else if (roll < 0.30) {
    world.pickups.push({ x: x + 10, y: 0, kind: 'corn', taken: false, bob: world.rng() * 6 });
  } else if (roll < 0.36) {
    world.pickups.push({ x: x + 10, y: -90, kind: 'feather', taken: false, bob: 0 });
  } else {
    let kind = 'fence';
    if (stage === 0) kind = chance(world.rng, 0.55) ? 'fence' : 'bale';
    else if (stage === 1) kind = chance(world.rng, 0.4) ? 'pumpkin' : chance(world.rng, 0.5) ? 'bale' : 'fence';
    else kind = chance(world.rng, 0.45) ? 'oven' : 'knife';
    const def = OBSTACLES[kind];
    world.obstacles.push({ x, kind, width: def.width, height: def.height, hit: false });
  }
  const gapBase = stage === 0 ? 260 : stage === 1 ? 230 : 210;
  world.nextSpawnX = x + range(world.rng, gapBase, gapBase + 190);
}

export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function turkeyBox(turkey, groundY) {
  // A forgiving hitbox, inset from the drawn turkey: jumps that look like
  // they clear a fence should clear it.
  const height = (turkey.hiding > 0 ? turkey.height * 0.55 : turkey.height) - 6;
  return { x: turkey.x + 5, y: groundY - turkey.y - 6 - height, width: turkey.width - 10, height };
}

// One simulation step. Returns events the main loop turns into sound and UI.
export function stepWorld(world, turkey, farmer, input, dt, groundY) {
  const events = [];
  world.time += dt;
  const stage = stageIndexFor(world.distance);
  const sprinting = input.sprintHeld() && turkey.sprint > 0 && turkey.onGround && turkey.hiding <= 0;
  const speed = (sprinting ? TUNING.sprintSpeed : TUNING.baseSpeed) * (turkey.stumble > 0 ? TUNING.stumbleSlow : 1);
  if (sprinting) turkey.sprint = Math.max(0, turkey.sprint - TUNING.sprintDrain * dt);
  else turkey.sprint = Math.min(100, turkey.sprint + TUNING.sprintRegen * dt);

  // Vertical movement: jump, double jump, gravity.
  if (input.jumpPressed() && turkey.hiding <= 0) {
    if (turkey.onGround) {
      turkey.vy = TUNING.jumpVelocity;
      turkey.onGround = false;
      turkey.jumps = 1;
      events.push('jump');
    } else if (turkey.jumps < 2) {
      turkey.vy = TUNING.doubleJumpVelocity;
      turkey.jumps = 2;
      events.push('jump');
    }
  }
  turkey.vy -= TUNING.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y <= 0) {
    turkey.y = 0;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.jumps = 0;
  }
  if (turkey.stumble > 0) turkey.stumble -= dt;

  // Horizontal drift: the turkey can nudge forward and back a little.
  if (input.leftHeld()) turkey.x = Math.max(60, turkey.x - 170 * dt);
  if (input.rightHeld()) turkey.x = Math.min(360, turkey.x + 170 * dt);

  // Hiding: crouch inside a haystack while the farmer searches.
  if (turkey.hiding > 0) {
    turkey.hiding -= dt;
    if (turkey.hiding <= 0) {
      turkey.hidden = false;
      farmer.searching = 0;
    }
  } else if (input.hidePressed()) {
    const stack = world.haystacks.find((h) => Math.abs(h.x - turkey.x) < 70 && !h.used);
    if (stack) {
      stack.used = true;
      turkey.hiding = TUNING.hideTime;
      turkey.hidden = true;
      farmer.searching = TUNING.hideTime;
      world.score += SCORE.hideBonus;
      events.push('hide');
    }
  }

  // The world scrolls past; distance is the score's backbone.
  const advance = (speed * dt) / 10;
  world.distance += advance;
  world.score += advance * SCORE.metre;
  world.nextSpawnX -= speed * dt;
  for (const list of [world.obstacles, world.pickups, world.haystacks]) {
    for (const item of list) item.x -= speed * dt;
  }
  if (world.nextSpawnX < 1000) spawnAhead(world, turkey);

  // Falling knives in the kitchen stage.
  if (stage === 2) {
    world.knifeTimer -= dt;
    if (world.knifeTimer <= 0) {
      world.knifeTimer = range(world.rng, 1.1, 2.0);
      world.obstacles.push({
        x: turkey.x + range(world.rng, 40, 260),
        kind: 'knife-fall',
        width: 24,
        height: 64,
        hit: false,
        fallY: -80,
        vy: 0,
      });
    }
  }
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'knife-fall') {
      obstacle.vy += 2400 * dt;
      obstacle.fallY += obstacle.vy * dt;
    }
  }

  // Pickups.
  const box = turkeyBox(turkey, groundY);
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    const py = pickup.kind === 'corn' ? groundY - 46 : groundY - 150;
    const pbox = { x: pickup.x, y: py - 14 + Math.sin(world.time * 3 + pickup.bob) * 4, width: 30, height: 30 };
    if (overlaps(box, pbox)) {
      pickup.taken = true;
      world.score += pickup.kind === 'corn' ? SCORE.corn : SCORE.feather;
      events.push(pickup.kind);
    }
  }

  // Collisions with obstacles.
  for (const obstacle of world.obstacles) {
    if (obstacle.hit || turkey.hidden) continue;
    const oy = obstacle.kind === 'knife-fall' ? obstacle.fallY : groundY - obstacle.height;
    const obox = { x: obstacle.x, y: oy, width: obstacle.width, height: obstacle.height };
    if (obstacle.kind === 'knife-fall' && obstacle.fallY < groundY - obstacle.height) continue;
    if (overlaps(box, obox)) {
      obstacle.hit = true;
      world.lives -= 1;
      turkey.stumble = TUNING.stumbleTime;
      turkey.vy = 320;
      turkey.onGround = false;
      events.push(world.lives <= 0 ? 'caught-hit' : 'hit');
      break;
    }
  }

  // The farmer: closes in on every stumble, falls back when the turkey sprints
  // or hides; a near farmer shouts and the screen warns you.
  const farmerSpeed = sprinting ? 46 : turkey.stumble > 0 ? -70 : turkey.hidden ? 70 : -2;
  farmer.gap += farmerSpeed * dt;
  if (turkey.hidden) farmer.gap = Math.min(farmer.gap, 260);
  farmer.gap = Math.max(8, Math.min(340, farmer.gap));
  farmer.runCycle += dt * (sprinting ? 16 : 11);
  farmer.shout = Math.max(0, farmer.shout - dt);
  if (farmer.gap < 70 && farmer.shout <= 0) {
    farmer.shout = 1.6;
    events.push('spotted');
  }
  if (farmer.gap <= TUNING.farmerCatchGap) {
    farmer.caught = true;
    events.push('caught');
  }

  // Sweep what scrolled off-screen.
  world.obstacles = world.obstacles.filter((o) => o.x > -160 && (o.kind !== 'knife-fall' || o.fallY < groundY + 40));
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -80);
  world.haystacks = world.haystacks.filter((h) => h.x > -160);

  turkey.runCycle += dt * (speed / 28);
  return events;
}
