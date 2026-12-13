import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Disc3,
  Mountain,
  Orbit,
  Shirt,
} from "lucide-react";
import { useState } from "react";
import { type DestinationId, type Postcard, postcards } from "./journey";

export type Extras = {
  location: string;
  classic: boolean;
  gi: boolean;
  clock: boolean;
  stamps: Set<Postcard>;
  hometown: () => void;
  stamp: (id: Postcard) => void;
  equip: () => void;
  shift: () => void;
};
type TripProps = {
  extras: Extras;
  navigate: (id: DestinationId) => void;
};
const cardIcons = { music: Disc3, books: BookOpen, stone: Mountain };

export function SideTrips({ extras, navigate }: TripProps) {
  return (
    <nav aria-label="Personal stops" className="itinerary detours">
      <button
        aria-current={
          extras.location === "Cachoeiro de Itapemirim" ? "location" : false
        }
        onClick={() => navigate("hometown")}
        type="button"
      >
        <Mountain />
        <span>
          <strong>Cachoeiro de Itapemirim</strong>My birthplace ·{" "}
          {extras.stamps.size} / 3 postcards
        </span>
        <ChevronRight />
      </button>
      <button onClick={() => navigate("dojo")} type="button">
        <Shirt />
        <span>
          <strong>Blue belt dojo</strong>Jiu-jitsu · Cat island
        </span>
        {extras.gi ? <Check /> : <ChevronRight />}
      </button>
      <button onClick={() => navigate("time")} type="button">
        <Orbit />
        <span>
          <strong>Time observatory</strong>Doctor Who fan puzzle · Cat island
        </span>
        {extras.clock ? <Check /> : <ChevronRight />}
      </button>
    </nav>
  );
}

function Birthplace({ extras, navigate }: TripProps) {
  return (
    <div className="activity">
      <h3>Cachoeiro de Itapemirim</h3>
      <p>
        I was born here, in southern Espírito Santo. The Itapemirim River runs
        through town. Cachoeiro is known for its marble and granite, and for the
        musicians and writers who grew up here.
      </p>
      {!extras.classic && (
        <p>
          Press C in the world to travel here and back, or head left past the
          radio studio and cross the Ponte de Ferro.
        </p>
      )}
      <nav aria-label="Cachoeiro postcards" className="itinerary detours">
        {postcards.map(({ id, name }) => {
          const Icon = cardIcons[id];
          return (
            <button key={id} onClick={() => navigate(id)} type="button">
              <Icon />
              <strong>{name}</strong>
              {extras.stamps.has(id) ? <Check /> : <ChevronRight />}
            </button>
          );
        })}
      </nav>
      <p>
        {extras.stamps.size === 3
          ? "Postcard collection complete!"
          : `${extras.stamps.size} / 3 postcards collected`}
      </p>
      {!extras.classic && (
        <button
          className="pixel-button touch-travel"
          onClick={extras.hometown}
          type="button"
        >
          {extras.location === "Cachoeiro de Itapemirim"
            ? "Back to Terceira Ponte"
            : "Travel to Cachoeiro"}
        </button>
      )}
    </div>
  );
}

function Dojo({ extras }: TripProps) {
  const [step, next] = useState(0);
  const [miss, setMiss] = useState(false);
  const path = [3, 0, 1, 4, 5, 2];
  const done = step === path.length || extras.gi;
  return (
    <div className="activity">
      <h3>My blue belt</h3>
      <p>
        I’m a blue belt in Brazilian jiu-jitsu. Follow the numbered footwork
        drill across the mats to unlock my gi.
      </p>
      <div className="mats">
        {[0, 1, 2, 3, 4, 5].map((tile) => {
          const order = path.indexOf(tile);
          return (
            <button
              disabled={done || order < step}
              key={tile}
              onClick={() => {
                setMiss(order !== step);
                next(order === step ? step + 1 : 0);
              }}
              type="button"
            >
              {order < step || done ? <Check /> : order + 1}
            </button>
          );
        })}
      </div>
      {done ? (
        <button className="pixel-button" onClick={extras.equip} type="button">
          {extras.gi ? "Gi equipped" : "Wear the blue belt"}
        </button>
      ) : (
        <p aria-live="polite">
          {miss ? "Reset your stance. Start at 1." : `Step on mat ${step + 1}.`}
        </p>
      )}
    </div>
  );
}

function TimePuzzle({ extras }: TripProps) {
  const [dials, set] = useState([3, 2, 1]);
  function advanceDial(index: number) {
    const next = [...dials];
    next[index] = (next[index] + 1) % 4;
    set(next);
  }
  const done = dials.every((d) => d === 0) || extras.clock;
  return (
    <div className="activity">
      <h3>One more trip through time</h3>
      <p>
        I’m a huge Doctor Who fan. I built this time machine for the coast.
        Align all three hands at twelve to switch between daylight and sunset.
      </p>
      <div className="dials">
        {dials.map((dial, i) => (
          <button
            aria-label={`Clock ${i + 1}, ${dial * 3 || 12} o’clock`}
            data-aligned={dial === 0 || done}
            disabled={done}
            key={["past", "present", "future"][i]}
            onClick={() => advanceDial(i)}
            type="button"
          >
            <span
              style={{
                transform: `rotate(${done ? "0" : String(dial * 90)}deg)`,
              }}
            />
          </button>
        ))}
      </div>
      {done ? (
        <button className="pixel-button" onClick={extras.shift} type="button">
          Shift time
        </button>
      ) : (
        <p>Tap a clock to move it forward three hours.</p>
      )}
    </div>
  );
}

export function SideTrip({
  panel,
  extras,
  navigate,
  close,
}: TripProps & { panel: DestinationId; close: () => void }) {
  if (panel === "hometown") {
    return <Birthplace extras={extras} navigate={navigate} />;
  }
  if (panel === "dojo") {
    return <Dojo extras={extras} navigate={navigate} />;
  }
  if (panel === "time") {
    return <TimePuzzle extras={extras} navigate={navigate} />;
  }
  if (panel === "lost") {
    return (
      <section className="activity">
        <h3>Out of hearts!</h3>
        <p>
          You kept your coins and discoveries. Jump over the crabs and stay on
          the path.
        </p>
        <button className="pixel-button" onClick={close} type="button">
          Retry from checkpoint
        </button>
      </section>
    );
  }
  const card = postcards.find((c) => c.id === panel);
  if (!card) {
    return null;
  }
  return (
    <div className="activity">
      <div
        aria-label={`${card.name}, Cachoeiro de Itapemirim`}
        className="postcard"
        role="img"
        style={{ backgroundImage: `url(/game/${card.id}.webp)` }}
      />
      <h3>{card.name}</h3>
      <p>{card.story}</p>
      {extras.stamps.has(card.id) ? (
        <button
          className="pixel-button"
          onClick={() => navigate("hometown")}
          type="button"
        >
          View postcards · {extras.stamps.size} / 3
        </button>
      ) : (
        <button
          className="pixel-button"
          onClick={() => extras.stamp(card.id)}
          type="button"
        >
          Collect postcard
        </button>
      )}
      <a href={card.source} rel="noopener noreferrer" target="_blank">
        Local history in Portuguese <ArrowUpRight />
      </a>
    </div>
  );
}
