import { type CSSProperties, useState } from "react";
import type { useGame } from "./use-game";
import {
  type Coin,
  coins,
  type Place,
  places,
  platforms,
  platformWidth,
} from "./world";

type Game = ReturnType<typeof useGame>;

function Landmark({
  place,
  active,
  visit,
}: {
  place: Place;
  active: boolean;
  visit: () => void;
}) {
  const shortcut = active ? "E" : undefined;
  return (
    <button
      aria-keyshortcuts={shortcut}
      className={`landmark ${place.id}`}
      data-active={active}
      onClick={visit}
      style={{ left: `${place.x}%` }}
      type="button"
    >
      <span className="sign">
        {active ? <kbd>E</kbd> : null}
        {place.label}
      </span>
      <span className="building" />
    </button>
  );
}

function Scenery() {
  return (
    <div aria-hidden="true" className="scenery">
      <div className="palm west" />
      <div className="palm east" />
      <div className="bush west" />
      <div className="bush east" />
      <div className="flowers west" />
      <div className="flowers east" />
      <div className="flowers center" />
      <div className="bird gull-1" />
      <div className="bird gull-2" />
      <div className="bird gull-3" />
      {[-201, -108, -86, -9, 101, 157, 206, 285].map((x, i) => (
        <div
          className="palm"
          key={x}
          style={{
            left: `${x}%`,
            height: `calc(${20 + (i % 3) * 5} * var(--u))`,
            transform: i % 2 === 1 ? "scaleX(-1)" : "none",
          }}
        />
      ))}
      {[
        -199, -186, -136, -101, -79, -28, -8, 106, 149, 178, 201, 238, 280, 290,
      ].map((x) => (
        <div className="bush" key={x} style={{ left: `${x}%` }} />
      ))}
      {[
        -185, -151, -121, -83, -53, -32, -13, 116, 132, 166, 194, 231, 264, 293,
      ].map((x) => (
        <div className="flowers" key={x} style={{ left: `${x}%` }} />
      ))}
    </div>
  );
}

function walkToPoint(clientX: number, game: Game) {
  const box = game.world.current?.getBoundingClientRect();
  if (box) {
    game.travel({ x: ((clientX - box.left) / box.width) * 100 });
  }
}

function Cat({ pet }: { pet: () => void }) {
  const [hearts, setHearts] = useState(0);
  return (
    <button
      aria-label="Pet Yan’s cat"
      className="cat"
      onClick={() => {
        setHearts((count) => count + 1);
        pet();
      }}
      type="button"
    >
      <span
        className="kitten"
        data-happy={hearts > 0}
        key={hearts}
        onAnimationEnd={(event) => {
          if (event.animationName === "affection") {
            setHearts(0);
          }
        }}
      />
    </button>
  );
}

export function Level({
  game,
  collected,
  dusk,
  crowned,
}: {
  game: Game;
  collected: Set<Coin>;
  dusk: boolean;
  crowned: boolean;
}) {
  return (
    <div className="landscape" data-crowned={crowned} data-dusk={dusk}>
      <div aria-hidden="true" className="sky" />
      <div aria-hidden="true" className="sky harbor" />
      <div aria-hidden="true" className="sky beach" />
      <div
        className="level"
        data-dusk={dusk}
        onBlurCapture={(event) =>
          event.currentTarget.style.removeProperty("--focus-position")
        }
        onFocusCapture={(event) => {
          const point = event.target.style.left;
          if (point !== "" && event.target.matches(":focus-visible")) {
            event.currentTarget.style.setProperty("--focus-position", point);
          }
        }}
        ref={game.world}
      >
        {game.touch ? (
          <button
            aria-label="Move to a spot on the path"
            className="path"
            onClick={(event) => walkToPoint(event.clientX, game)}
            tabIndex={-1}
            type="button"
          />
        ) : null}
        <Scenery />
        <div className="terrain" />
        {platforms.map(({ x, y }) => (
          <span
            aria-hidden="true"
            className="ledge"
            key={x}
            style={{
              left: `${x}%`,
              width: `${platformWidth}%`,
              bottom: `calc(var(--ground) + ${y} * var(--u))`,
            }}
          />
        ))}
        {places.map((place) => (
          <Landmark
            active={game.nearby === place}
            key={place.id}
            place={place}
            visit={() => {
              if (game.touch) {
                game.travel({ x: place.x, place });
              } else {
                game.open(place);
              }
            }}
          />
        ))}
        {coins.map((coin, index) => (
          <span
            className="pickup"
            data-collected={collected.has(coin)}
            key={coin.x}
            style={
              {
                left: `${coin.x}%`,
                "--height": coin.y,
                "--delay": `${-Math.abs(coin.x) * 0.1}s`,
              } as CSSProperties
            }
          >
            <span className="coin" />
            {game.touch ? (
              <button
                aria-label={`Collect coin ${index + 1}`}
                disabled={collected.has(coin)}
                onClick={() => game.travel({ x: coin.x, coin })}
                type="button"
              />
            ) : null}
          </span>
        ))}
        <div className="shadow" />
        <Cat pet={game.pet} />
        <button
          aria-label={game.hint ? "Move closer! Jump as Yan" : "P1 Jump as Yan"}
          className="hero"
          onClick={game.jump}
          type="button"
        >
          {!game.nearby && (
            <span className="pointer">{game.hint ? "Move closer!" : "P1"}</span>
          )}
          <span className="character" />
        </button>
      </div>
    </div>
  );
}
