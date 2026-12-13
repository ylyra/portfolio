export const portfolio = [
  { id: "about", label: "About", x: 12 },
  { id: "work", label: "Experience", x: 33 },
  { id: "projects", label: "Projects", x: 67 },
  { id: "contact", label: "Contact", x: 88 },
] as const;

export const challenges = [
  { id: "radio", label: "Radio studio", x: -175 },
  { id: "cafe", label: "Coffee shop", x: -67 },
  { id: "pier", label: "Fishing pier", x: 144 },
] as const;
export const treasure = { id: "chest", label: "Treasure", x: 274 } as const;

export const places = [...portfolio, ...challenges, treasure];
export type Place = (typeof places)[number];
export type Challenge = (typeof challenges)[number]["id"];
export type Panel = Place["id"] | "menu" | "map";

export const districts = [
  {
    name: "Porto de Vitória",
    stop: challenges[0],
    task: "Play the radio jingle",
  },
  { name: "Vitória", stop: challenges[1], task: "Make three coffee orders" },
  { name: "Terceira Ponte", stop: null, task: "Explore Yan’s portfolio" },
  { name: "Vila Velha", stop: challenges[2], task: "Catch three fish" },
  { name: "Praia da Costa", stop: treasure, task: "Find the cat’s treasure" },
] as const;

export type District = (typeof districts)[number];
export function isComplete(
  area: District,
  wins: Set<Challenge>,
  crowned: boolean
) {
  if (area.stop === null) {
    return false;
  }
  const id = area.stop.id;
  return id === "chest" ? crowned : wins.has(id);
}

// Each district spans 100 horizontal units. Heights are in sprite units
// so the same jump clears a ledge on a phone and a widescreen monitor.
const start = -200;
const end = start + districts.length * 100;
export function districtAt(x: number) {
  return districts[Math.floor((x - start) / 100)];
}

export const platforms = [
  { x: -145, y: 8 },
  { x: -130, y: 16 },
  { x: -115, y: 8 },
  { x: -36, y: 8 },
  { x: -21, y: 16 },
  { x: 115, y: 8 },
  { x: 170, y: 8 },
  { x: 185, y: 16 },
  { x: 219, y: 8 },
  { x: 234, y: 16 },
  { x: 249, y: 8 },
];
export const platformWidth = 11;
export const sunsetCoins = 6;
export const coins = [
  { x: 22, y: 6 },
  { x: 26, y: 10 },
  { x: 42, y: 12 },
  { x: 58, y: 12 },
  { x: 74, y: 10 },
  { x: 78, y: 6 },
  ...platforms.map(({ x, y }) => ({ x, y: y + 6 })),
  { x: -157, y: 6 },
  { x: -97, y: 6 },
  { x: -91, y: 10 },
  { x: -49, y: 6 },
  { x: 128, y: 6 },
  { x: 200, y: 6 },
  { x: 261, y: 6 },
];
export type Coin = (typeof coins)[number];
export type Destination = { x: number; place?: Place; coin?: Coin };

export const playerHeight = 8.5;
const jumpSpeed = 69;
const gravity = 196;
const walkSpeed = 36;
const travelSpeed = 85;
const reach = 6;
const coinReach = 2.65;
const edge = 3;
const catDistance = 5.3;
const followRate = 12;
const restingDistance = 0.07;

export function newPlayer() {
  return {
    x: 50,
    height: 0,
    facing: 1,
    velocity: 0,
    jumps: 0,
    direction: 0,
    target: null as Destination | null,
    catX: 50 - catDistance,
    catHeight: 0,
    catFacing: 1,
  };
}
export type Player = ReturnType<typeof newPlayer>;

export function nearestPlace(x: number) {
  return places.find((place) => Math.abs(place.x - x) <= reach);
}

export function clampPosition(x: number) {
  return Math.max(start + edge, Math.min(end - edge, x));
}

function follow(current: number, goal: number, dt: number) {
  const distance = goal - current;
  return Math.abs(distance) > restingDistance
    ? goal - distance * Math.exp(-followRate * dt)
    : goal;
}

export function followPlayer(hero: Player, dt: number) {
  const behind = hero.x - hero.facing * catDistance;
  const goal =
    behind === clampPosition(behind)
      ? behind
      : hero.x + hero.facing * catDistance;
  hero.catX = follow(hero.catX, goal, dt);
  hero.catFacing = Math.sign(hero.x - hero.catX) || hero.catFacing;
  const ledge = platforms.find(
    (platform) =>
      Math.abs(hero.catX - platform.x) <= platformWidth / 2 &&
      platform.y <= hero.height
  );
  const lift = Math.max(ledge?.y ?? 0, hero.velocity ? hero.height * 0.6 : 0);
  hero.catHeight = follow(hero.catHeight, lift, dt);
  return {
    walking: hero.catX !== goal || hero.catHeight !== lift,
    height: hero.catHeight,
  };
}

export function takeOff(hero: Player) {
  if (hero.jumps >= 2) {
    return false;
  }
  hero.jumps += 1;
  hero.velocity = jumpSpeed;
  return true;
}

function fall(hero: Player, dt: number) {
  const next = hero.height + hero.velocity * dt - (gravity * dt * dt) / 2;
  hero.velocity -= gravity * dt;
  // Only catch the player when crossing a platform on the way down.
  const landing = platforms.find(
    ({ x, y }) =>
      Math.abs(hero.x - x) <= platformWidth / 2 && hero.height >= y && next <= y
  );
  if (landing || (next <= 0 && hero.velocity <= 0)) {
    hero.height = landing?.y ?? 0;
    hero.velocity = 0;
    hero.jumps = 0;
  } else {
    hero.height = next;
  }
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

  fall(hero, dt);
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
