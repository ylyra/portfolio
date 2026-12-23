import type { Coin } from "./world";

// Metres, with negative Z pointing out from the promenade towards the bay.
export const metres = 0.28;
export const rise = 0.13;
export const pathZ = 1.35;
export const coinRadius = 0.301;
export const coinBob = 0.075;
export const endX = 250 * metres;
export const bridgeHalfWidth = 1.55;
export const islandHalfWidth = 10;
export const hometownX = -96;
export const gates = [-6.6, -12.8];
export const patrols = [-63, -45, -26, -14, -7.5, 7.5, 15, 28, 42, 55, 67];
export const maxLives = 3;
export type Point = { x: number; z: number };
export type Block = Point & { width: number; depth: number };

export function toMetres(x: number) {
  return (x - 50) * metres;
}

export function newRunner() {
  return {
    x: 0,
    z: pathZ,
    height: 0,
    speedY: 0,
    jumps: 0,
    yaw: 0,
    facing: 0,
    cat: false,
    elapsed: 0,
    stride: 0,
    walking: false,
    lives: maxLives,
    safeTime: 0,
    checkpoint: { x: 0, z: pathZ },
    message: "",
    messageTime: 0,
  };
}
export type Runner = ReturnType<typeof newRunner>;

export function onIsland(p: Point) {
  return Math.abs(p.x) <= islandHalfWidth && p.z <= -15 && p.z >= -27;
}

export function inPassage(p: Point) {
  return p.z < -4.7 && p.z > -15.3 && Math.abs(p.x) <= bridgeHalfWidth + 0.35;
}

function onLand(p: Point) {
  return (
    (Math.abs(p.x) <= endX && Math.abs(p.z) <= 5) ||
    (p.x < -endX && p.x >= -82 && Math.abs(p.z - pathZ) <= 2) ||
    (p.x <= -82 && p.x >= -112 && Math.abs(p.z) <= 6) ||
    onIsland(p) ||
    (Math.abs(p.x) <= bridgeHalfWidth && p.z < -5 && p.z > -15)
  );
}

export function hint(runner: Runner, message: string) {
  runner.message = message;
  runner.messageTime = 2;
}

export function changeForm(runner: Runner) {
  if (runner.lives === 0) {
    return false;
  }
  if (inPassage(runner) || runner.height > 0) {
    hint(
      runner,
      inPassage(runner)
        ? "Leave the passage to switch back"
        : "Land before switching"
    );
    return false;
  }
  runner.cat = !runner.cat;
  runner.yaw = runner.cat && onIsland(runner) && runner.z > -18 ? Math.PI : 0;
  runner.messageTime = 0;
  return true;
}

export function leap(runner: Runner) {
  if (runner.jumps >= 2 || inPassage(runner) || runner.lives === 0) {
    return false;
  }
  runner.jumps += 1;
  runner.speedY = 6.7;
  return true;
}

export function crabZ(index: number, time: number) {
  return 1.1 + Math.sin(time * 1.7 + index * 2.1) * 2.65;
}

export function recover(runner: Runner) {
  Object.assign(runner, runner.checkpoint, {
    height: 0,
    speedY: 0,
    jumps: 0,
    cat: false,
    yaw: 0,
    facing: 0,
    safeTime: 2,
    walking: false,
    messageTime: 0,
  });
}

function hurt(runner: Runner, message: string) {
  runner.lives -= 1;
  recover(runner);
  hint(runner, message);
}

function blocked(runner: Runner, p: Point, blocks: Block[]) {
  if (inPassage(p)) {
    if (!runner.cat || runner.height > 0) {
      hint(
        runner,
        runner.cat ? "Land to enter the passage" : "Cat passage · Switch with E"
      );
      return true;
    }
    return Math.abs(p.x) > 1.05;
  }
  const radius = runner.cat ? 0.23 : 0.39;
  return blocks.some(
    (b) =>
      Math.abs(b.x - p.x) < b.width / 2 + radius &&
      Math.abs(b.z - p.z) < b.depth / 2 + radius
  );
}

export type Input = { forward: number; right: number; turn: number };
type Token = Point & { y: number; coin: Coin };
export type Terrain = {
  blocks: Block[];
  ledges: { x: number; y: number; width: number }[];
  tokens: Token[];
};

export function placeCoin(coin: Coin): Token {
  return { coin, x: toMetres(coin.x), y: coin.y * rise, z: pathZ };
}

function touchesCoin(runner: Runner, token: Token) {
  const dx = runner.x - token.x;
  const dz = runner.z - token.z;
  const y = token.y - runner.height;
  if (runner.cat) {
    return Math.hypot(dx, dz) < 0.74 && y >= -0.28 && y <= 0.93;
  }
  // Cover Yan from shoes to hair and the coin's full floating range.
  const reach = coinRadius + coinBob;
  return (
    Math.abs(dx) <= 0.55 + coinRadius &&
    Math.abs(dz) <= 1.05 &&
    y >= -reach &&
    y <= 2.2 + reach
  );
}

function walk(runner: Runner, input: Input, dt: number, blocks: Block[]) {
  if (runner.cat) {
    runner.yaw += input.turn * dt * 2.4;
  }
  const { yaw, x, z } = runner;
  const dx = input.right * Math.cos(yaw) - input.forward * Math.sin(yaw);
  const dz = -input.forward * Math.cos(yaw) - input.right * Math.sin(yaw);
  const distance =
    (dt * (runner.cat ? 5.6 : 6.5)) / Math.max(1, Math.hypot(dx, dz));
  const nextX = x + dx * distance;
  const nextZ = z + dz * distance;
  if (dx && !blocked(runner, { x: nextX, z }, blocks)) {
    runner.x = nextX;
  }
  if (dz && !blocked(runner, { x: runner.x, z: nextZ }, blocks)) {
    runner.z = nextZ;
  }
  const travelled = Math.hypot(runner.x - x, runner.z - z);
  runner.walking = travelled > 0.000_01;
  if (runner.walking) {
    runner.stride += travelled * 3.5;
    runner.facing = Math.atan2(dx, dz);
  }
}

function gravity(runner: Runner, dt: number, ledges: Terrain["ledges"]) {
  const h = runner.height + runner.speedY * dt - 8 * dt * dt;
  runner.speedY -= 16 * dt;
  const floor = ledges.find(
    (l) =>
      Math.abs(l.x - runner.x) < l.width / 2 &&
      Math.abs(pathZ - runner.z) < 1.05 &&
      runner.height >= l.y &&
      h <= l.y
  );
  if (floor || (h <= 0 && runner.speedY <= 0)) {
    runner.height = floor?.y ?? 0;
    runner.speedY = 0;
    runner.jumps = 0;
  } else {
    runner.height = h;
  }
}

const checkpoints = [hometownX, -56, -28, 0, 28, 56];
function checkGround(runner: Runner) {
  // The channel has no landing area between the two shores except the catwalk.
  const overChannel = runner.z < -6 && runner.z > -14;
  if ((runner.height === 0 || overChannel) && !onLand(runner)) {
    hurt(runner, "Splash! Back on shore");
    return;
  }
  if (
    runner.height < 0.58 &&
    runner.safeTime <= 0 &&
    patrols.some(
      (x, i) =>
        Math.hypot(x - runner.x, crabZ(i, runner.elapsed) - runner.z) < 0.85
    )
  ) {
    hurt(runner, "Ouch! Jump over red crabs");
    return;
  }
  if (onIsland(runner) && runner.z < -16) {
    runner.checkpoint = { x: 0, z: -18 };
  } else if (Math.abs(runner.z) < 4.7) {
    const point = checkpoints.find((x) => Math.abs(x - runner.x) < 2);
    if (point !== undefined) {
      runner.checkpoint = { x: point, z: pathZ };
    }
  }
}

export function step(
  runner: Runner,
  input: Input,
  dt: number,
  terrain: Terrain
) {
  const touched = new Set<Coin>();
  if (runner.lives === 0) {
    return touched;
  }
  // Bound each collision step even when the GPU is behind.
  const frames = Math.max(1, Math.ceil(dt * 30));
  const time = dt / frames;
  const lives = runner.lives;
  for (let frame = 0; frame < frames && lives === runner.lives; frame++) {
    integrate(runner, input, time, terrain);
    for (const token of terrain.tokens) {
      if (touchesCoin(runner, token)) {
        touched.add(token.coin);
      }
    }
    checkGround(runner);
  }
  return touched;
}

function integrate(runner: Runner, input: Input, dt: number, terrain: Terrain) {
  runner.elapsed += dt;
  runner.safeTime = Math.max(0, runner.safeTime - dt);
  runner.messageTime = Math.max(0, runner.messageTime - dt);
  walk(runner, input, dt, terrain.blocks);
  gravity(runner, dt, terrain.ledges);
}
