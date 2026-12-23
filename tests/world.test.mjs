// Run with node --experimental-strip-types --test tests/world.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  advance,
  clampPosition,
  coins,
  districtAt,
  districts,
  followPlayer,
  nearestPlace,
  newPlayer,
  places,
  platforms,
  takeOff,
} from "../src/components/game/world.ts";

test("both ends of the coast have a district and leave room for the cat", () => {
  for (const side of [-1, 1]) {
    const hero = newPlayer();
    hero.direction = side;
    for (let frame = 0; frame < 200; frame++) {
      advance(hero, 0.05);
      followPlayer(hero, 0.05);
    }
    assert.equal(hero.x, clampPosition(side * 1000));
    assert.equal(
      districtAt(hero.x),
      side === -1 ? districts.at(0) : districts.at(-1)
    );
    assert.equal(hero.catX, clampPosition(hero.catX));
    assert.ok((hero.x - hero.catX) * side > 0);
  }
});

test("each landmark can be visited once by walking to it", () => {
  for (const place of places) {
    const hero = newPlayer();
    hero.target = { x: place.x, place };
    const visits = [];
    for (let frame = 0; frame < 250; frame++) {
      const { visit } = advance(hero, 1 / 60);
      if (visit) {
        visits.push(visit);
      }
    }
    assert.deepEqual(visits, [place]);
    assert.equal(nearestPlace(hero.x), place);
  }
});

test("a third jump is blocked until landing", () => {
  const hero = newPlayer();
  assert.equal(takeOff(hero), true);
  advance(hero, 0.05);
  assert.equal(takeOff(hero), true);
  assert.equal(takeOff(hero), false);
  for (let frame = 0; frame < 60; frame++) {
    advance(hero, 1 / 60);
  }
  assert.equal(takeOff(hero), true);
});

function doubleJump(hero, dt) {
  const touched = new Set(advance(hero, dt).touched);
  takeOff(hero);
  for (let frame = 0; frame < 2 / dt; frame++) {
    if (frame === Math.round(0.3 / dt)) {
      takeOff(hero);
    }
    for (const pickup of advance(hero, dt).touched) {
      touched.add(pickup);
    }
  }
  return touched;
}

test("every coin can be collected with at most two jumps, even at low frame rates", () => {
  for (const dt of [1 / 60, 1 / 20]) {
    for (const coin of coins) {
      const hero = newPlayer();
      hero.x = coin.x;
      const touched = doubleJump(hero, dt);
      assert.ok(touched.has(coin), `Missed coin at ${coin.x}, ${coin.y}`);
      assert.equal(hero.height, platforms.find((p) => p.x === coin.x)?.y ?? 0);
      assert.equal(hero.jumps, 0);
    }
  }
});

test("the player can pass under a platform, land on it, then walk off", () => {
  const hero = newPlayer();
  const ledge = platforms[0];
  hero.x = ledge.x;
  advance(hero, 1 / 60);
  assert.equal(hero.height, 0);
  takeOff(hero);
  for (let frame = 0; frame < 60; frame++) {
    advance(hero, 1 / 60);
  }
  assert.equal(hero.height, ledge.y);
  hero.direction = -1;
  for (let frame = 0; frame < 60; frame++) {
    advance(hero, 1 / 60);
  }
  assert.equal(hero.height, 0);
});
