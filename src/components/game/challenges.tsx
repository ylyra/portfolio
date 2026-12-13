import {
  ArrowUpRight,
  Check,
  Coffee,
  CupSoda,
  Fish,
  Milk,
  Music,
  Play,
  RotateCcw,
} from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Sound } from "./use-sound";
import { type Challenge, challenges } from "./world";

type RoundProps = {
  round: number;
  pass: () => void;
  play: (sound: Sound) => void;
};

function useShortcuts(keys: string[], run: (index: number) => void) {
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.repeat ||
      event.target instanceof HTMLInputElement
    ) {
      return;
    }
    const index = keys.indexOf(event.code);
    if (index !== -1) {
      event.preventDefault();
      run(index);
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
}

const notes = ["do", "mi", "sol", "la"] as const;
const melodies = [
  [0, 2, 1],
  [3, 1, 0, 2],
  [0, 2, 3, 1, 2],
];

function Studio({ round, pass, play }: RoundProps) {
  const song = melodies[round];
  // Leave one silent beat between the player's last note and the next jingle.
  const [beat, setBeat] = useState<number | null>(round === 0 ? null : -1);
  const [progress, setProgress] = useState(0);
  const [miss, setMiss] = useState(false);
  const lit = beat === null || beat < 0 ? undefined : song[beat];
  const listening = beat !== null && beat < song.length;
  const soundNote = useEffectEvent((index: number) => play(notes[index]));
  useEffect(() => {
    if (beat === null || beat >= song.length) {
      return;
    }
    if (beat >= 0) {
      soundNote(song[beat]);
    }
    const timer = window.setTimeout(() => setBeat(beat + 1), 630);
    return () => window.clearTimeout(timer);
  }, [beat, song]);

  function replay() {
    if (!listening) {
      setProgress(0);
      setMiss(false);
      setBeat(0);
    }
  }
  function press(index: number) {
    if (listening || beat === null) {
      return;
    }
    play(notes[index]);
    if (song[progress] !== index) {
      setMiss(true);
      setProgress(0);
      setBeat(null);
    } else if (progress + 1 === song.length) {
      pass();
    } else {
      setProgress(progress + 1);
    }
  }
  useShortcuts(["Digit1", "Digit2", "Digit3", "Digit4"], press);
  const prompt = miss
    ? "Try again. Replay the jingle."
    : "Watch the lights and repeat the jingle with the pads or keys 1–4.";
  return (
    <>
      <p aria-live="polite">{prompt}</p>
      <div className="console">
        <strong aria-live="polite">
          {lit !== undefined
            ? `Note ${lit + 1}`
            : `${progress} / ${song.length} notes`}
        </strong>
        <div className="pads">
          {notes.map((note, index) => (
            <button
              aria-label={`${index + 1} ${note}`}
              className="pad"
              data-lit={lit === index}
              disabled={beat === null || listening}
              key={note}
              onClick={() => press(index)}
              type="button"
            >
              <Music />
              {index + 1}
            </button>
          ))}
        </div>
      </div>
      <button
        className="pixel-button"
        disabled={listening}
        onClick={replay}
        type="button"
      >
        <Play />
        {listening ? "On air…" : "Play jingle"}
      </button>
    </>
  );
}

const ingredients = [
  { name: "Espresso", icon: Coffee },
  { name: "Milk", icon: Milk },
  { name: "Foam", icon: CupSoda },
  { name: "Cocoa", icon: Coffee },
];
const orders = [
  { name: "Café com leite", recipe: [0, 1] },
  { name: "Latte macchiato", recipe: [1, 2, 0] },
  { name: "Mocha", recipe: [3, 0, 1, 2] },
];

function Cafe({ round, pass, play }: RoundProps) {
  const { name, recipe } = orders[round];
  const [poured, setPoured] = useState(0);
  const [miss, setMiss] = useState(false);
  function pour(index: number) {
    if (recipe[poured] !== index) {
      setPoured(0);
      setMiss(true);
      play("close");
      return;
    }
    play("coin");
    setMiss(false);
    if (poured + 1 === recipe.length) {
      pass();
    } else {
      setPoured(poured + 1);
    }
  }
  useShortcuts(["Digit1", "Digit2", "Digit3", "Digit4"], pour);
  return (
    <>
      <p aria-live="polite">
        {miss
          ? "New cup! Try again from the first ingredient."
          : "Add the ingredients in order. Tap a button or use keys 1–4."}
      </p>
      <div className="console">
        <strong>{name}</strong>
        <div className="recipe">
          {recipe.map((item, index) => (
            <span data-ready={index < poured} key={item}>
              {index < poured && <Check aria-label="Added" />}
              {ingredients[item].name}
            </span>
          ))}
        </div>
      </div>
      <div className="ingredients">
        {ingredients.map(({ name: label, icon: Icon }, index) => (
          <button
            className="pixel-button"
            key={label}
            onClick={() => pour(index)}
            type="button"
          >
            <Icon />
            {index + 1}. {label}
          </button>
        ))}
      </div>
    </>
  );
}

const targets = [66, 19, 47];

function Fishing({ round, pass, play }: RoundProps) {
  const marker = useRef<HTMLSpanElement>(null);
  const position = useRef(0);
  const [miss, setMiss] = useState(false);
  const [slow, setSlow] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const start = targets[round];
  const width = 24 - round * 3;
  useEffect(() => {
    let frame: number;
    const duration = slow ? 3600 : 1550 - round * 190;
    const beginning = performance.now();
    const animate = (now: number) => {
      const phase = Math.max(0, now - beginning) / duration;
      position.current = 100 * (1 - Math.abs((phase % 2) - 1));
      if (marker.current) {
        marker.current.style.left = `${position.current}%`;
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [round, slow]);
  function reel() {
    if (position.current >= start && position.current <= start + width) {
      position.current = 0;
      setMiss(false);
      play("coin");
      pass();
    } else {
      play("close");
      setMiss(true);
    }
  }
  useShortcuts(["Space"], reel);
  return (
    <>
      <p>Press Space or reel in when the fish is inside the striped zone.</p>
      <div className="console">
        <strong aria-live="polite">
          {miss ? "It slipped away! Try again." : `${round} / 3 fish`}
        </strong>
        <div className="fishing-line">
          <span
            className="target"
            style={{ left: `${start}%`, width: `${width}%` }}
          />
          <span className="fish" ref={marker}>
            <Fish />
          </span>
        </div>
      </div>
      <div className="reel">
        <button className="pixel-button" onClick={reel} type="button">
          Reel in
        </button>
        <label>
          <input
            checked={slow}
            onChange={(e) => setSlow(e.target.checked)}
            type="checkbox"
          />{" "}
          Slow mode
        </label>
      </div>
    </>
  );
}

const games = { radio: Studio, cafe: Cafe, pier: Fishing };
const messages = {
  radio: "You’re on air!",
  cafe: "Three orders served!",
  pier: "Dinner for the cat!",
};

export function MiniGame({
  id,
  play,
  win,
  wins,
  showMap,
  crowned,
}: {
  id: Challenge;
  play: RoundProps["play"];
  win: (id: Challenge) => void;
  wins: Set<Challenge>;
  crowned: boolean;
  showMap: () => void;
}) {
  const [round, setRound] = useState(wins.has(id) ? 3 : 0);
  const Game = games[id];
  function pass() {
    setRound(round + 1);
    if (round === 2) {
      win(id);
    }
  }
  return (
    <section className="activity">
      {round === 3 ? (
        <>
          <h3>
            <Check /> {messages[id]}
          </h3>
          {crowned ? (
            <p>Your cat has the crown. You can replay any challenge.</p>
          ) : (
            <p>
              {wins.size === challenges.length
                ? "The chest at Praia da Costa is ready. Get your cat’s crown!"
                : `${wins.size} of ${challenges.length} challenges complete. Finish the rest to unlock the chest.`}
            </p>
          )}
          <div className="reel">
            <button className="pixel-button" onClick={showMap} type="button">
              View map
            </button>
            <button className="retry" onClick={() => setRound(0)} type="button">
              <RotateCcw /> Play again
            </button>
          </div>
        </>
      ) : (
        <>
          <h3>Round {round + 1} of 3</h3>
          <Game
            key={id === "pier" ? "fishing" : String(round)}
            pass={pass}
            play={play}
            round={round}
          />
        </>
      )}
      {id === "radio" && (
        <a
          href="https://radiocaturite.com.br/"
          rel="noopener noreferrer"
          target="_blank"
        >
          Listen to Rádio Caturité <ArrowUpRight />
        </a>
      )}
      {id === "cafe" && (
        <a
          href="https://github.com/ylyra/coffee-delivery"
          rel="noopener noreferrer"
          target="_blank"
        >
          See the Coffee Delivery project <ArrowUpRight />
        </a>
      )}
    </section>
  );
}
