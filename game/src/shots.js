// Screenshot poses. One job: put the live game into a fixed, readable state
// for each screenshot, using only the game's own update and draw code.
// ?shot=title | ?shot=play | ?shot=caught | ?shot=escaped (plus &seed=N).
import { TUNING, VIEW } from './config.js';
import { makeFarmer, makeTurkey, makeWorld, spawnAhead, stepWorld } from './world.js';

function fakeInput(overrides = {}) {
  return {
    sprintHeld: () => !!overrides.sprint,
    jumpPressed: () => false,
    hidePressed: () => false,
    leftHeld: () => false,
    rightHeld: () => false,
  };
}

function settle(world, turkey, farmer, seconds, input) {
  const dt = 1 / 60;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    stepWorld(world, turkey, farmer, input, dt, VIEW.groundY);
  }
}

export function applyShot(shot, seed, game) {
  const world = makeWorld(seed);
  const turkey = makeTurkey();
  const farmer = makeFarmer();
  if (shot === 'title') {
    game.state = 'title';
    game.world = world;
    game.turkey = turkey;
    game.farmer = farmer;
    return;
  }
  if (shot === 'play') {
    // Run the real simulation for a few seconds so obstacles, corn, the
    // farmer and the HUD are all genuinely in play.
    for (let i = 0; i < 4; i++) spawnAhead(world, turkey);
    settle(world, turkey, farmer, 6.5, fakeInput({ sprint: true }));
    world.score = 1240;
    world.distance = 418;
    world.best = 3120;
    world.lives = 3;
    turkey.sprint = 62;
    farmer.gap = 150;
    game.state = 'play';
    game.world = world;
    game.turkey = turkey;
    game.farmer = farmer;
    game.lastStage = 1;
    game.stageToast = 1.2;
    return;
  }
  if (shot === 'caught') {
    for (let i = 0; i < 3; i++) spawnAhead(world, turkey);
    settle(world, turkey, farmer, 5, fakeInput());
    world.score = 860;
    world.distance = 512;
    world.lives = 0;
    world.best = 3120;
    game.state = 'caught';
    game.endKind = 'caught';
    game.world = world;
    game.turkey = turkey;
    game.farmer = farmer;
    return;
  }
  if (shot === 'escaped') {
    for (let i = 0; i < 3; i++) spawnAhead(world, turkey);
    settle(world, turkey, farmer, 4, fakeInput());
    world.score = 4850;
    world.distance = TUNING.goalDistance;
    world.best = 4850;
    game.state = 'escaped';
    game.endKind = 'escaped';
    game.world = world;
    game.turkey = turkey;
    game.farmer = farmer;
    return;
  }
  return false;
}
