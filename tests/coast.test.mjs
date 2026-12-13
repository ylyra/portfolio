// Run with node --experimental-strip-types --test tests/coast.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  changeForm,
  crabZ,
  hometownX,
  inPassage,
  leap,
  maxLives,
  newRunner,
  onIsland,
  pathZ,
  patrols,
  placeCoin,
  recover,
  step,
} from "../src/components/game/coast.ts";
import { coins } from "../src/components/game/world.ts";

const terrain = { blocks: [], ledges: [], tokens: coins.map(placeCoin) };
const idle = { forward: 0, right: 0, turn: 0 };

test("Yan walks through both first coins at face height without jumping", () => {
  for (const right of [-1, 1]) {
    const r = newRunner();
    const picked = new Set();
    assert.equal(step(r, idle, 0, terrain).size, 0);
    for (let frame = 0; frame < 6; frame++) {
      for (const coin of step(r, { ...idle, right }, 0.1, terrain)) {
        picked.add(coin);
      }
    }
    assert.deepEqual([...picked], [{ x: 50 + 8 * right, y: 12 }]);
  }
});

test("Yan can collect every coin, jumping for the upper platforms", () => {
  for (const { coin, x, y } of terrain.tokens) {
    const r = newRunner();
    r.safeTime = 2;
    r.x = x;
    r.z += 0.9;
    const grounded = step(r, idle, 0, terrain);
    if (y > 2.8) {
      assert.equal(grounded.size, 0);
      leap(r);
      assert.ok(step(r, idle, 0.12, terrain).has(coin));
    } else {
      assert.ok(grounded.has(coin));
    }
    r.z = pathZ + 2;
    assert.equal(step(r, idle, 0, terrain).size, 0);
  }
});

test("the cat still takes low coins on foot and can jump for higher ones", () => {
  const r = newRunner();
  changeForm(r);
  r.safeTime = 2;
  const [low, , high] = terrain.tokens;
  r.x = low.x;
  assert.ok(step(r, idle, 0, terrain).has(low.coin));
  r.x = high.x;
  assert.equal(step(r, idle, 0, terrain).size, 0);
  leap(r);
  assert.ok(step(r, idle, 0.14, terrain).has(high.coin));
});

test("a short contact during a slow frame counts even after jumping past", () => {
  const r = newRunner();
  const [low] = terrain.tokens;
  r.x = low.x - 1;
  r.height = 0.8;
  r.safeTime = 2;
  leap(r);
  const touched = step(r, { ...idle, right: 1 }, 0.145, terrain);
  assert.deepEqual([...touched], [low.coin]);
  assert.equal(step(r, idle, 0, terrain).size, 0);
});

function walk(runner, frames, forward = 0, right = 0) {
  for (let frame = 0; frame < frames; frame++) {
    step(runner, { forward, right, turn: 0 }, 1 / 60, terrain);
  }
}

test("only the cat fits, with no switching or jumping until the exit", () => {
  const r = newRunner();
  walk(r, 90, 1);
  assert.equal(inPassage(r), false);
  assert.ok(r.z < -4);
  assert.equal(changeForm(r), true);
  walk(r, 41, 1);
  assert.ok(inPassage(r));
  assert.equal(changeForm(r), false);
  assert.equal(leap(r), false);
  walk(r, 90, 1);
  assert.ok(onIsland(r));
  assert.ok(changeForm(r));
  assert.equal(r.cat, false);
  assert.equal(r.lives, maxLives);
  assert.equal(r.checkpoint.z, -18);
});

test("the player cannot jump the water to skip a cat gate", () => {
  const r = newRunner();
  r.z = -4.4;
  r.x = 2.6;
  leap(r);
  walk(r, 46, 1);
  leap(r);
  walk(r, 100, 1);
  assert.equal(onIsland(r), false);
  assert.equal(r.lives, maxLives - 1);
});

test("the iron bridge crosses the river both ways", () => {
  const r = newRunner();
  r.x = -69;
  walk(r, 260, 0, -1);
  assert.equal(r.lives, maxLives);
  assert.equal(r.checkpoint.x, hometownX);
  walk(r, 260, 0, 1);
  assert.equal(r.lives, maxLives);
  assert.ok(Math.abs(r.x + 69) < 0.01);
});

test("crabs damage once, then give the player time to escape", () => {
  const r = newRunner();
  r.x = patrols[0];
  r.z = crabZ(0, 0);
  walk(r, 1);
  assert.equal(r.lives, 2);
  assert.equal(r.x, 0);
  r.x = patrols[0];
  r.z = crabZ(0, r.elapsed);
  walk(r, 1);
  assert.equal(r.lives, 2);
  r.safeTime = 0;
  r.height = 1.2;
  walk(r, 1);
  assert.equal(r.lives, 2);
});

test("zero hearts stops play until checkpoint recovery", () => {
  const r = newRunner();
  for (let n = 0; n < maxLives; n++) {
    r.z = 6;
    walk(r, 1);
  }
  assert.equal(r.lives, 0);
  walk(r, 50, 1);
  assert.equal(r.z, pathZ);
  assert.equal(changeForm(r), false);
  r.lives = maxLives;
  recover(r);
  walk(r, 10, 1);
  assert.ok(r.z < pathZ);
});
