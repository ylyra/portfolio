import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Sound } from "./use-sound";
import {
  advance,
  type Coin,
  clampPosition,
  type Destination,
  districtAt,
  followPlayer,
  nearestPlace,
  newPlayer,
  type Place,
  playerHeight,
  takeOff,
} from "./world";

const directions = new Map([
  ["ArrowLeft", -1],
  ["KeyA", -1],
  ["ArrowRight", 1],
  ["KeyD", 1],
]);
const jumpKeys = ["Space", "ArrowUp", "KeyW"];
const stepLimit = 0.05;
const takeoffDistance = 5;
const minimumStep = 2;

function reservedKey(event: KeyboardEvent) {
  return (
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    (event.code === "Space" &&
      event.target instanceof HTMLButtonElement &&
      event.target.matches(":focus-visible"))
  );
}

export function useGame({
  paused,
  open,
  showMap,
  collect,
  play,
}: {
  paused: boolean;
  open: (place: Place) => void;
  showMap: () => void;
  collect: (coins: Coin[]) => void;
  play: (sound: Sound) => void;
}) {
  const world = useRef<HTMLDivElement>(null);
  const player = useRef(newPlayer());
  const moveStart = useRef(player.current.x);
  const [nearby, setNearby] = useState<Place>();
  const [district, setDistrict] = useState(districtAt(player.current.x));
  const [hint, setHint] = useState(false);
  const [touch, setTouch] = useState(false);
  const wake = useRef(() => {
    /* Installed with the frame loop. */
  });

  useEffect(() => {
    const input = window.matchMedia("(pointer: coarse)");
    const update = () => setTouch(input.matches);
    update();
    input.addEventListener("change", update);
    return () => input.removeEventListener("change", update);
  }, []);

  function move(direction: number) {
    const hero = player.current;
    if (hero.direction === direction) {
      return;
    }
    const tapped =
      direction === 0 && Math.abs(hero.x - moveStart.current) < minimumStep;
    hero.target = tapped
      ? { x: clampPosition(moveStart.current + minimumStep * hero.direction) }
      : null;
    moveStart.current = hero.x;
    hero.direction = direction;
    setHint(false);
    wake.current();
  }

  function travel(target: Destination) {
    const hero = player.current;
    hero.direction = 0;
    hero.target = { ...target, x: clampPosition(target.x) };
    setHint(false);
    wake.current();
  }

  function jump() {
    if (takeOff(player.current)) {
      play("jump");
      wake.current();
    }
  }

  function interact() {
    const place = nearestPlace(player.current.x);
    if (place) {
      open(place);
    } else {
      setHint(true);
    }
  }

  function reset() {
    player.current = newPlayer();
    setDistrict(districtAt(player.current.x));
    setNearby(undefined);
    setHint(false);
  }

  const keyDown = useEffectEvent((event: KeyboardEvent) => {
    if (reservedKey(event) || event.repeat) {
      return;
    }
    const { code, target } = event;
    const direction = directions.get(code);
    if (direction) {
      if (target instanceof HTMLButtonElement) {
        target.blur();
      }
      move(direction);
    } else if (jumpKeys.includes(code)) {
      jump();
    } else if (code === "KeyE") {
      interact();
    } else if (code === "KeyM") {
      showMap();
    } else {
      return;
    }
    event.preventDefault();
  });

  const keyUp = useEffectEvent((event: KeyboardEvent) => {
    if (directions.get(event.code) === player.current.direction) {
      move(0);
    }
  });

  const tick = useEffectEvent((dt: number) => {
    const level = world.current;
    if (!level) {
      return false;
    }
    const hero = player.current;
    if (
      hero.target?.coin &&
      Math.abs(hero.target.x - hero.x) <= takeoffDistance &&
      hero.target.coin.y > hero.height + playerHeight &&
      hero.velocity <= 0
    ) {
      jump();
    }
    const { walking, touched, visit } = advance(hero, dt);
    const cat = followPlayer(hero, dt);
    level.style.setProperty("--cat-position", `${hero.catX}%`);
    level.style.setProperty("--cat-facing", String(hero.catFacing));
    level.style.setProperty("--cat-lift", String(cat.height));
    level.dataset.following = String(cat.walking);
    level.style.setProperty("--position", `${hero.x}%`);
    level.style.setProperty("--lift", String(hero.height));
    level.style.setProperty("--facing", String(hero.facing));
    level.dataset.moving = String(walking);
    level.dataset.jumping = String(hero.velocity !== 0);
    level.parentElement?.style.setProperty("--travel", String(hero.x - 50));
    const area = districtAt(hero.x);
    if (area !== district) {
      setDistrict(area);
    }

    const place = nearestPlace(hero.x);
    if (place !== nearby) {
      setNearby(place);
    }
    if (touched.length) {
      collect(touched);
    }
    if (visit) {
      open(visit);
    }
    return Boolean(
      hero.velocity || hero.direction || hero.target || cat.walking
    );
  });

  useEffect(() => {
    if (paused) {
      return;
    }
    let frame: number | undefined;
    let previous = performance.now();
    const animate = (time: number) => {
      const dt = Math.max(0, Math.min((time - previous) / 1000, stepLimit));
      previous = time;
      frame = tick(dt) ? requestAnimationFrame(animate) : undefined;
    };
    wake.current = () => {
      if (frame === undefined) {
        previous = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };
    function stop() {
      player.current.direction = 0;
      player.current.target = null;
      if (world.current) {
        world.current.dataset.moving = "false";
      }
    }
    wake.current();
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", stop);
    return () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", stop);
      stop();
    };
  }, [paused]);

  return {
    world,
    district,
    touch,
    open,
    travel,
    jump,
    move,
    interact,
    nearby,
    hint,
    reset,
    pet: () => play("pet"),
  };
}
