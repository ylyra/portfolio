import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Footprints,
  PawPrint,
} from "lucide-react";
import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import {
  changeForm,
  hint,
  hometownX,
  inPassage,
  leap,
  maxLives,
  onIsland,
  pathZ,
  type Runner,
  recover,
  step,
} from "./coast";
import {
  areaOf,
  type DestinationId,
  nearStop,
  stops,
  terrain,
  tokens,
} from "./journey";
import type { Appearance, createScene } from "./scene";
import type { Sound } from "./use-sound";
import type { Coin, District } from "./world";

export type Trip = {
  name: string;
  district: District;
  lives: number;
  cat: boolean;
};
export function tripOf(r: Runner): Trip {
  return { ...areaOf(r), lives: r.lives, cat: r.cat };
}

type Props = Omit<Appearance, "happy"> & {
  paused: boolean;
  trip: Trip;
  runner: RefObject<Runner>;
  update: (trip: Trip) => void;
  open: (panel: DestinationId) => void;
  collect: (coins: Coin[]) => void;
  play: (sound: Sound) => void;
  fallback: () => void;
};

const keys = new Set([
  "KeyW",
  "KeyA",
  "KeyD",
  "KeyS",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyQ",
  "KeyR",
]);
function input(held: Set<string>) {
  const down = (a: string, b?: string) =>
    Number(held.has(a) || Boolean(b && held.has(b)));
  return {
    forward: down("KeyW", "ArrowUp") - down("KeyS", "ArrowDown"),
    right: down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
    turn: down("KeyQ") - down("KeyR"),
  };
}

export function travelHome(r: Runner) {
  const home = r.x > -70;
  r.checkpoint = { x: home ? hometownX : 0, z: pathZ };
  recover(r);
  hint(r, home ? "Cachoeiro · Where I was born" : "Back at Terceira Ponte");
}

function guidance(r: Runner) {
  if (r.messageTime > 0) {
    return r.message;
  }
  if (inPassage(r)) {
    return "Cat passage · Follow the paw prints";
  }
  if (r.cat) {
    return "Cat view · Drag to look around";
  }
  if (onIsland(r)) {
    return "Cat island · Dojo & time observatory";
  }
  if (r.x < -70) {
    return "Cachoeiro · Collect three postcards";
  }
  if (Math.abs(r.x) < 2.45) {
    return "E · Cat passage straight ahead";
  }
  return "";
}

function TouchPad({ hold }: { hold: (key: string, value: boolean) => void }) {
  return (
    <div className="dpad">
      {(
        [
          ["KeyA", "Move left", ArrowLeft],
          ["KeyW", "Move forward", ArrowUp],
          ["KeyS", "Move back", ArrowDown],
          ["KeyD", "Move right", ArrowRight],
        ] as const
      ).map(([code, name, Icon]) => (
        <button
          aria-label={name}
          className="pixel-button"
          key={code}
          onLostPointerCapture={() => hold(code, false)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            hold(code, true);
          }}
          type="button"
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}

export function Adventure(props: Props) {
  const { paused, runner, trip, play, open } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const held = useRef(new Set<string>());
  const taps = useRef(new Set<string>());
  const [notice, setNotice] = useState("");
  const [near, setNear] = useState(nearStop(runner.current));
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const happyUntil = useRef(0);
  const drag = useRef<number | null>(null);
  const picking = useRef<ReturnType<typeof createScene>["pick"] | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  function pet() {
    happyUntil.current = runner.current.elapsed + 0.96;
    play("pet");
  }
  function select(x: number, y: number) {
    const box = canvas.current?.getBoundingClientRect();
    if (!box || Math.hypot(origin.current.x - x, origin.current.y - y) > 6) {
      return;
    }
    const hit = picking.current?.(
      (x - box.left) / box.width,
      (y - box.top) / box.height
    );
    if (hit === "pet") {
      pet();
    } else if (hit) {
      open(hit);
    }
  }

  function interact(r: Runner) {
    const stop = nearStop(r);
    if (stop) {
      open(stop.id);
    } else {
      hint(r, "Move closer to a landmark");
    }
  }
  function action(key: string) {
    const r = runner.current;
    if (paused || r.lives === 0) {
      return;
    }
    if (key === "KeyM") {
      open("map");
    }
    if (key === "KeyC") {
      travelHome(r);
      play("open");
      setIntro(false);
    }
    if (key === "KeyE" && changeForm(r)) {
      play("pet");
      setIntro(false);
    }
    if (key === "Space" && leap(r)) {
      play("jump");
    }
    if (key === "Enter") {
      interact(r);
    }
  }

  function hold(code: string, value: boolean) {
    if (value) {
      taps.current.add(code);
      held.current.add(code);
      setIntro(false);
    } else {
      held.current.delete(code);
    }
  }
  const keyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || paused) {
      return;
    }
    if (
      ["Space", "Enter"].includes(e.code) &&
      e.target instanceof HTMLButtonElement &&
      e.target.matches(":focus-visible")
    ) {
      return;
    }
    if (keys.has(e.code)) {
      if (e.target instanceof HTMLButtonElement) {
        e.target.blur();
      }
      hold(e.code, true);
    } else if (["KeyE", "KeyM", "KeyC", "Space", "Enter"].includes(e.code)) {
      action(e.code);
    } else {
      return;
    }
    e.preventDefault();
  });

  useEffect(() => {
    if (paused) {
      return;
    }
    const up = (e: KeyboardEvent) => held.current.delete(e.code);
    const clear = () => {
      held.current.clear();
      taps.current.clear();
    };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [paused]);

  const tick = useEffectEvent(
    (dt: number, scene: ReturnType<typeof createScene>) => {
      const r = runner.current;
      if (paused) {
        return;
      }
      scene.budget(dt);
      const lives = r.lives;
      const controls = taps.current.size
        ? new Set([...held.current, ...taps.current])
        : held.current;
      step(r, input(controls), dt, terrain);
      taps.current.clear();
      if (lives !== r.lives) {
        held.current.clear();
        play("hurt");
        if (r.lives === 0) {
          open("lost");
        }
      }
      const picked = tokens.filter(
        ({ coin, x, y, z }) =>
          !props.collected.has(coin) &&
          Math.hypot(r.x - x, r.z - z) < 0.74 &&
          r.height <= y + 0.28 &&
          y <= r.height + (r.cat ? 0.93 : 1.51)
      );
      if (picked.length) {
        props.collect(picked.map((t) => t.coin));
      }
      sync(r);
      scene.draw(r, { ...props, happy: happyUntil.current > r.elapsed });
    }
  );
  function sync(r: Runner) {
    const next = tripOf(r);
    if (
      next.lives !== trip.lives ||
      next.cat !== trip.cat ||
      next.name !== trip.name
    ) {
      props.update(next);
    }
    const stop = nearStop(r);
    if (stop !== near) {
      setNear(stop);
    }
    const text = guidance(r);
    if (text !== notice) {
      setNotice(text);
    }
  }

  const unavailable = useEffectEvent(() => props.fallback());
  useEffect(() => {
    let disposed = false;
    let scene: ReturnType<typeof createScene> | undefined;
    let frame = 0;
    let last = performance.now();
    const render = (now: number) => {
      if (!scene || disposed) {
        return;
      }
      tick(Math.min(0.145, Math.max(0, (now - last) / 1000)), scene);
      last = now;
      frame = requestAnimationFrame(render);
    };
    import("./scene")
      .then(({ createScene: build }) => {
        if (disposed || !canvas.current) {
          return;
        }
        scene = build(canvas.current);
        picking.current = scene.pick;
        setReady(true);
        frame = requestAnimationFrame(render);
      })
      .catch((error) => {
        if (!disposed) {
          console.warn(
            "3D unavailable. Loading the side-scrolling tour.",
            error
          );
          unavailable();
        }
      });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      picking.current = null;
      scene?.dispose();
    };
  }, []);

  return (
    <div
      className="adventure"
      data-cat={trip.cat}
      data-inland={trip.name === "Cachoeiro de Itapemirim"}
      data-ready={ready}
    >
      <div aria-hidden="true" className="landscape" data-dusk={props.dusk}>
        <div className="sky" />
        <div className="sky harbor" />
        <div className="sky beach" />
      </div>
      <canvas
        aria-label="3D tour of Espírito Santo"
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerDown={(e) => {
          origin.current = { x: e.clientX, y: e.clientY };
          if (trip.cat) {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (drag.current !== null && trip.cat) {
            runner.current.yaw += (e.clientX - drag.current) * 0.008;
            drag.current = e.clientX;
          }
        }}
        onPointerUp={(e) => select(e.clientX, e.clientY)}
        ref={canvas}
      />
      <div
        className={
          !intro || trip.name !== "Terceira Ponte" ? "sr-only" : "intro"
        }
      >
        <h1>Yan Lyra</h1>
        <p>Software Engineer</p>
      </div>
      {stops.map((stop) => (
        <button
          className="marker"
          data-near={near === stop}
          hidden={!ready}
          key={stop.id}
          onClick={() => open(stop.id)}
          type="button"
        >
          {stop.label}
        </button>
      ))}
      <div className="tips">
        {near !== undefined && (
          <button onClick={() => open(near.id)} type="button">
            Enter · {near.label}
          </button>
        )}
        <output>{notice}</output>
      </div>
      <footer className="actions">
        <TouchPad hold={hold} />
        <span className="keys">WASD / ↑↓←→ Move</span>
        <span className="keys travel-key">
          <kbd>C</kbd>{" "}
          {trip.name === "Cachoeiro de Itapemirim" ? "Coast" : "Cachoeiro"}
        </span>
        <button
          aria-keyshortcuts="Space"
          className="leap"
          onClick={() => action("Space")}
          type="button"
        >
          <kbd>Space</kbd> <ArrowUp />
          <span>Jump</span>
        </button>
        <button
          aria-keyshortcuts="E"
          className="swap"
          onClick={() => action("KeyE")}
          type="button"
        >
          <kbd>E</kbd> {trip.cat ? <Footprints /> : <PawPrint />}
          <span>
            <span className="sr-only">Switch to </span>
            {trip.cat ? "Yan" : "Cat"}
          </span>
        </button>
        <button
          aria-keyshortcuts="Enter"
          onClick={() => action("Enter")}
          type="button"
        >
          <kbd>Enter</kbd> <span>Interact</span>
        </button>
        {trip.cat ? (
          <span className="keys">Q / R Turn</span>
        ) : (
          <button className="pet-button" onClick={pet} type="button">
            Pet cat
          </button>
        )}
      </footer>
      {trip.lives < maxLives && <div className="damage" key={trip.lives} />}
    </div>
  );
}
