import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Map as MapIcon,
  Menu,
  MousePointer2,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { useGame } from "./use-game";
import { coins, districts } from "./world";

type Game = ReturnType<typeof useGame>;

export function Hud({
  score,
  sound,
  toggleSound,
  menu,
  district,
  showMap,
  location,
  lives = 3,
}: {
  score: number;
  sound: boolean;
  toggleSound: () => void;
  menu: () => void;
  district: Game["district"];
  showMap: () => void;
  location?: string;
  lives?: number;
}) {
  const route = [
    "Cachoeiro de Itapemirim",
    ...districts.map((area) => area.name),
    "Cat island",
  ];
  return (
    <header className="hud">
      <button
        aria-label={`${lives} lives. ${score} / ${coins.length} coins. How to play`}
        className="score"
        onClick={menu}
        type="button"
      >
        <span aria-hidden="true" className="health">
          {[1, 2, 3].map((i) => (
            <i data-lost={i > lives} key={i} />
          ))}
        </span>
        <span className="coin" />
        <span aria-live="polite">
          {score} / {coins.length}
        </span>
      </button>
      <button
        aria-keyshortcuts="M"
        aria-label={`Open map. Currently in ${location ?? district.name}`}
        className="route"
        onClick={showMap}
        title="Open map (M)"
        type="button"
      >
        <span>
          <MapIcon />
          {location ?? district.name}
        </span>
        <span aria-hidden="true" className="trail">
          {route.map((area) => (
            <i data-here={location === area} key={area} />
          ))}
        </span>
      </button>
      <div className="options">
        <button
          aria-label="Sound"
          aria-pressed={sound}
          className="pixel-button sound"
          onClick={toggleSound}
          title={sound ? "Mute" : "Enable sound"}
          type="button"
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          aria-label="Menu"
          className="pixel-button"
          onClick={menu}
          type="button"
        >
          <Menu /> <span>Menu</span>
        </button>
      </div>
    </header>
  );
}

function Direction({
  direction,
  move,
}: {
  direction: -1 | 1;
  move: Game["move"];
}) {
  return (
    <button
      aria-label={direction === -1 ? "Move left" : "Move right"}
      onBlur={() => move(0)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          move(direction);
        }
      }}
      onKeyUp={() => move(0)}
      onLostPointerCapture={() => move(0)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        move(direction);
      }}
      type="button"
    >
      {direction === -1 ? <ArrowLeft /> : <ArrowRight />}
    </button>
  );
}

export function Controls({ game }: { game: Game }) {
  return (
    <footer className="controls">
      <div className="move">
        {game.touch ? (
          <>
            <Direction direction={-1} move={game.move} />
            <Direction direction={1} move={game.move} />
          </>
        ) : (
          <>
            <kbd>
              <ArrowLeft />
              <span className="sr-only">Left arrow</span>
            </kbd>
            <kbd>
              <ArrowRight />
              <span className="sr-only">Right arrow</span>
            </kbd>
          </>
        )}
        <span>Move</span>
      </div>
      <button
        aria-keyshortcuts="Space ArrowUp W"
        className="jump"
        onClick={game.jump}
        type="button"
      >
        <kbd>Space</kbd>
        <ArrowUp />
        <span>Jump</span>
      </button>
      <button
        aria-keyshortcuts="E"
        className="interact"
        onClick={game.interact}
        type="button"
      >
        <kbd>E</kbd>
        <span>Interact</span>
      </button>
      <span className="click-hint">
        <MousePointer2 /> Click landmarks
      </span>
    </footer>
  );
}
