export const places = [
  { id: "about", label: "About", x: 12 },
  { id: "work", label: "Experience", x: 33 },
  { id: "projects", label: "Projects", x: 67 },
  { id: "contact", label: "Contact", x: 88 },
] as const;

export type Place = (typeof places)[number];
export type Panel = Place["id"] | "menu";

// X is a percentage of the level width. Y is measured from the grass in
// sprite units, so jump height and pickups scale together on short screens.
export const coins = [
  { x: 22, y: 6 },
  { x: 26, y: 10 },
  { x: 42, y: 12 },
  { x: 58, y: 12 },
  { x: 74, y: 10 },
  { x: 78, y: 6 },
];

export type Coin = (typeof coins)[number];
export type Destination = { x: number; place?: Place; coin?: Coin };

export const jumpDuration = 0.7;
const playerHeight = 8.5;
const jumpHeight = 12;
const walkSpeed = 32;
const travelSpeed = 85;
const reach = 5;
const coinReach = 2.65;
const edge = 3;
const catDistance = 5.3;
const catJumpDuration = 0.53;
const catJumpHeight = 5;
const followRate = 12;
const restingDistance = 0.07;

export function newPlayer() {
  return {
    x: 50,
    height: 0,
    facing: 1,
    airborne: 0,
    direction: 0,
    target: null as Destination | null,
    catX: 50 - catDistance,
    catFacing: 1,
  };
}

export type Player = ReturnType<typeof newPlayer>;

export function nearestPlace(x: number) {
  return places.find((place) => Math.abs(place.x - x) <= reach);
}

export function clampPosition(x: number) {
  return Math.max(edge, Math.min(100 - edge, x));
}

export function followPlayer(hero: Player, dt: number) {
  // Leave the cat room to sit on the other side at the ends of the path.
  const behind = hero.x - hero.facing * catDistance;
  const goal =
    behind === clampPosition(behind)
      ? behind
      : hero.x + hero.facing * catDistance;
  const distance = goal - hero.catX;
  const walking = Math.abs(distance) > restingDistance;
  hero.catX = walking ? goal - distance * Math.exp(-followRate * dt) : goal;
  hero.catFacing = Math.sign(hero.x - hero.catX) || hero.catFacing;
  const phase = Math.min(1, hero.airborne / catJumpDuration);
  const height = 4 * catJumpHeight * phase * (1 - phase);
  return { walking, height };
}

export function advance(hero: Player, dt: number) {
  const target = hero.target;
  const distance = target ? target.x - hero.x : 0;
  const direction = target ? Math.sign(distance) : hero.direction;
  const step = target
    ? Math.min(Math.abs(distance), travelSpeed * dt)
    : walkSpeed * dt;
  const previousX = hero.x;
  hero.x = clampPosition(hero.x + direction * step);
  if (direction) {
    hero.facing = direction;
  }

  hero.airborne = Math.max(0, hero.airborne - dt);
  const phase = hero.airborne / jumpDuration;
  hero.height = 4 * jumpHeight * phase * (1 - phase);

  const touched = coins.filter(
    (coin) =>
      Math.abs(coin.x - hero.x) < coinReach &&
      coin.y >= hero.height &&
      coin.y <= hero.height + playerHeight
  );
  const reached = target?.coin
    ? touched.includes(target.coin)
    : Math.abs(distance) <= step;
  if (reached) {
    hero.target = null;
  }
  return {
    touched,
    walking: previousX !== hero.x && !(target && reached),
    visit: reached ? target?.place : undefined,
  };
}
