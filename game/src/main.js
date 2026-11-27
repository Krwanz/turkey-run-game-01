// Gobble Dash — the game loop and screen flow. One job: own the state
// machine (title → play → caught/escaped), the loop, and the wiring between
// input, world, rendering and sound. It never draws or simulates itself.
import { STAGES, TUNING, VIEW, stageIndexFor } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { makeFarmer, makeTurkey, makeWorld, stepWorld } from './world.js';
import { drawEnd, drawHud, drawPaused, drawStageToast, drawTitle, drawWorld } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = new Input(canvas);
const sounds = new SoundBank();
const game = {
  state: 'title',
  endKind: 'caught',
  world: makeWorld(),
  turkey: makeTurkey(),
  farmer: makeFarmer(),
  stageToast: 0,
  lastStage: 0,
  time: 0,
  shotMode: null,
  titleHover: false,
  endHover: false,
};

function setStatus(text) {
  if (statusLine) statusLine.textContent = text;
}

function startRun() {
  game.world = makeWorld((Math.random() * 1e9) | 0);
  game.turkey = makeTurkey();
  game.farmer = makeFarmer();
  game.state = 'play';
  game.stageToast = 2.2;
  game.lastStage = 0;
  sounds.ensure();
  sounds.startMusic();
  sounds.gobble();
  setStatus('Running! Jump the fences, grab corn, hide in haystacks.');
}

function endRun(kind) {
  game.state = kind;
  game.endKind = kind;
  sounds.stopMusic();
  if (kind === 'escaped') sounds.escaped();
  else sounds.caught();
  game.world.best = Math.max(game.world.best, Math.floor(game.world.score));
  try {
    const best = Number(localStorage.getItem('gobble-dash-best') || 0);
    if (game.world.score > best) localStorage.setItem('gobble-dash-best', String(Math.floor(game.world.score)));
  } catch {
    // Private mode: best score just lives for this visit.
  }
  setStatus(kind === 'escaped' ? 'You escaped to the woods!' : 'Caught by the farmer!');
}

input.onPauseKey = () => {
  if (game.state === 'play') {
    game.state = 'paused';
    sounds.stopMusic();
  } else if (game.state === 'paused') {
    game.state = 'play';
    sounds.startMusic();
  }
};
input.onMuteKey = () => {
  sounds.ensure();
  sounds.toggleMute();
};
input.onAnyKey = (code) => {
  sounds.ensure();
  if (game.shotMode) return;
  if (game.state === 'title' && (code === 'Enter' || code === 'Space' || code === 'Pointer')) startRun();
  else if ((game.state === 'caught' || game.state === 'escaped') && (code === 'Enter' || code === 'Space')) startRun();
};

function handleEvents(events) {
  for (const event of events) {
    if (event === 'jump') sounds.jump();
    else if (event === 'corn') sounds.corn();
    else if (event === 'feather') sounds.feather();
    else if (event === 'hide') sounds.hide();
    else if (event === 'hit') {
      sounds.thud();
      setStatus(`Ouch! ${game.world.lives} ${game.world.lives === 1 ? 'life' : 'lives'} left.`);
    } else if (event === 'spotted') {
      sounds.alarm();
      setStatus('The farmer spotted you — sprint!');
    } else if (event === 'caught-hit' || event === 'caught') {
      endRun('caught');
      return;
    }
  }
}

function update(dt) {
  game.time += dt;
  if (game.state === 'title') {
    game.turkey.runCycle += dt * 6;
    return;
  }
  if (game.state !== 'play') return;
  const events = stepWorld(game.world, game.turkey, game.farmer, input, dt, VIEW.groundY);
  handleEvents(events);
  if (game.state !== 'play') return;
  const stage = stageIndexFor(game.world.distance);
  if (stage !== game.lastStage) {
    game.lastStage = stage;
    game.stageToast = 2.4;
    game.world.score += 200;
    sounds.feather();
  }
  if (game.stageToast > 0) game.stageToast -= dt;
  if (game.world.distance >= TUNING.goalDistance) {
    endRun('escaped');
  }
}

function render() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const { world, turkey, farmer } = game;
  if (game.state === 'title') {
    drawWorld(ctx, world, turkey, farmer, game.time);
    game.titleHover = drawTitle(ctx, input.mouse, game.time);
    if (input.mouse.clicked && game.titleHover) startRun();
  } else if (game.state === 'play' || game.state === 'paused') {
    drawWorld(ctx, world, turkey, farmer, game.time);
    drawHud(ctx, world, turkey, farmer, sounds.muted);
    if (game.stageToast > 0) drawStageToast(ctx, STAGES[game.lastStage], Math.min(1, game.stageToast));
    if (game.state === 'paused') drawPaused(ctx);
  } else {
    drawWorld(ctx, world, turkey, farmer, game.time);
    game.endHover = drawEnd(ctx, game.endKind, world, input.mouse);
    if (input.mouse.clicked && game.endHover) startRun();
  }
  input.endFrame();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.shotMode) update(dt);
  render();
  if (!game.shotMode) requestAnimationFrame(frame);
}

// Screenshot poses (?shot=title|play|caught|escaped) render one fixed frame
// of the real game and stop, so the shot is a true render of the code.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 7);
  game.shotMode = shot;
  try {
    const best = Number(localStorage.getItem('gobble-dash-best') || 3120);
    game.world.best = best;
  } catch {
    game.world.best = 3120;
  }
  applyShot(shot, seed, game);
  render();
  window.__shotReady = true;
  document.title = `Gobble Dash — ${shot}`;
} else {
  try {
    const best = Number(localStorage.getItem('gobble-dash-best') || 0);
    game.world.best = best;
  } catch {
    game.world.best = 0;
  }
  setStatus('Gobble Dash: the turkey must escape Thanksgiving. Press Enter to start.');
  requestAnimationFrame(frame);
}
