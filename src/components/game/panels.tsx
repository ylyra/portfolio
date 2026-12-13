import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Church,
  Coffee,
  Github,
  Headphones,
  Linkedin,
  Map as MapIcon,
  Radio,
  RotateCcw,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import { type ReactNode, useEffectEvent, useLayoutEffect, useRef } from "react";
import { MiniGame } from "./challenges";
import type { DestinationId } from "./journey";
import { type Extras, SideTrip, SideTrips } from "./side-trips";
import type { Sound } from "./use-sound";
import {
  type Challenge,
  challenges,
  coins,
  districts,
  isComplete,
  portfolio,
  sunsetCoins,
} from "./world";

const github = "https://github.com/ylyra";
const projects = [
  {
    name: "Rádio Caturité",
    href: "https://radiocaturite.com.br/",
    icon: Radio,
    description:
      "Listen live, catch up on podcasts, and read local news from Campina Grande.",
  },
  {
    name: "Diocese de Campina Grande",
    href: "https://diocesecg.org/",
    icon: Church,
    description:
      "Find a parish, browse upcoming events, and follow news from across the diocese.",
  },
  {
    name: "Podcastr",
    href: `${github}/podcastr`,
    icon: Headphones,
    description:
      "A podcast player built with Next.js. Browse episodes, open the show notes, and queue up a listening session.",
  },
  {
    name: "Coffee Delivery",
    href: `${github}/coffee-delivery`,
    icon: Coffee,
    description:
      "A React coffee shop with a shopping cart, address form, and checkout validation.",
  },
];

function Projects() {
  return (
    <div className="link-list">
      {projects.map(({ name, href, icon: Icon, description }) => (
        <a href={href} key={href} rel="noopener noreferrer" target="_blank">
          <Icon />
          <div>
            <h3>{name}</h3>
            <p>{description}</p>
          </div>
          <ArrowUpRight />
        </a>
      ))}
      <a
        className="more"
        href={github}
        rel="noopener noreferrer"
        target="_blank"
      >
        <Github /> More on GitHub <ArrowUpRight />
      </a>
    </div>
  );
}

function Contact({ linkedin }: { linkedin: string }) {
  return (
    <div className="link-list">
      <p>Want to work together? Send me a message on LinkedIn.</p>
      <a href={linkedin} rel="noopener noreferrer" target="_blank">
        <Linkedin /> LinkedIn <ArrowUpRight />
      </a>
      <a href={github} rel="noopener noreferrer" target="_blank">
        <Github /> GitHub <ArrowUpRight />
      </a>
    </div>
  );
}

function About({ navigate }: { navigate: (id: DestinationId) => void }) {
  return (
    <div className="bio">
      <h3>Oi, I’m Yan Lyra!</h3>
      <p>
        I was born in Cachoeiro de Itapemirim, Brazil. I’m a senior software
        engineer building web apps with React, Next.js, and TypeScript.
      </p>
      <p>
        Off the clock, I’m a Brazilian jiu-jitsu blue belt and a huge Doctor Who
        fan.
      </p>
      <p>
        At Foozi, I work on the dashboard our team and clients use. I also build
        frontend features at Checktudo.
      </p>
      <p>
        That’s my cat tagging along on the coast. Try giving those little black
        ears a scratch.
      </p>
      <button
        className="pixel-button"
        onClick={() => navigate("work")}
        type="button"
      >
        View experience <ChevronRight />
      </button>
      <button
        className="pixel-button"
        onClick={() => navigate("hometown")}
        type="button"
      >
        My hometown <ChevronRight />
      </button>
    </div>
  );
}

type MenuProps = {
  navigate: (id: DestinationId) => void;
  extras: Extras;
  unlocked: boolean;
  dusk: boolean;
  changeSky: () => void;
  restart: () => void;
};

function GameMenu({
  navigate,
  unlocked,
  dusk,
  changeSky,
  restart,
  extras,
}: MenuProps) {
  return (
    <>
      <nav className="shortcuts">
        {portfolio.map((place) => (
          <button
            key={place.id}
            onClick={() => navigate(place.id)}
            type="button"
          >
            <span className={`thumbnail ${place.id}`} />
            {place.label} <ChevronRight />
          </button>
        ))}
        <button
          className="menu-map"
          onClick={() => navigate("map")}
          type="button"
        >
          <MapIcon /> Map & challenges <ChevronRight />
        </button>
      </nav>
      <section className="instructions">
        <h3>How to play</h3>
        {extras.classic ? (
          <p>
            Walk with the left and right arrow keys or A and D. Press Space or
            the up arrow to jump. Press again in the air for a double jump.
            Press E near a landmark or click it to open its section.
          </p>
        ) : (
          <p>
            Move with WASD or the arrows. Press Space twice to double jump. Use
            Enter near a landmark or click its sign. E switches to cat view.
            Drag or use Q and R to look around. Cross the low passage at
            Terceira Ponte to reach Cat island.
          </p>
        )}
        {!extras.classic && (
          <p>
            C takes you to Cachoeiro and back. Avoid the crabs and the water.
            Lose three hearts and you’ll retry from a checkpoint. Use the
            directional pad on touchscreens.
          </p>
        )}
        <p>
          Press M for the map. Collect {sunsetCoins} coins for sunset and all{" "}
          {coins.length} for fireworks.
        </p>
      </section>
      <div className="menu-actions">
        {unlocked ? (
          <button onClick={changeSky} type="button">
            {dusk ? <Sun /> : <Sunset />} {dusk ? "Daytime" : "Sunset"}
          </button>
        ) : null}
        <button onClick={restart} type="button">
          <RotateCcw /> Restart game
        </button>
      </div>
    </>
  );
}

const headings: Record<DestinationId, string> = {
  hometown: "My hometown",
  music: "Music",
  books: "Literature",
  stone: "Landmarks",
  dojo: "Blue belt dojo",
  time: "Time observatory",
  lost: "Try again",
  about: "About me",
  work: "Experience",
  projects: "Projects",
  contact: "Contact",
  menu: "Menu",
  map: "World map",
  radio: "Radio studio",
  cafe: "Coffee shop",
  pier: "Fishing pier",
  chest: "Beach treasure",
};

type QuestProps = {
  wins: Set<Challenge>;
  crowned: boolean;
  claim: () => void;
  win: (id: Challenge) => void;
  play: (sound: Sound) => void;
  navigate: MenuProps["navigate"];
};

function CoastalMap({
  wins,
  crowned,
  navigate,
  extras,
}: QuestProps & { extras: Extras }) {
  return (
    <section className="activity">
      <p>
        Head left toward Vitória or right toward Vila Velha. Open any stop here.
        {!extras.classic &&
          " Switch to the cat at Terceira Ponte and walk forward through the low gates."}
      </p>
      <SideTrips extras={extras} navigate={navigate} />
      <nav aria-label="Waterfront stops" className="itinerary">
        {districts.map((area) => {
          const id = area.stop?.id;
          const done = isComplete(area, wins, crowned);
          return (
            <button
              aria-current={extras.location === area.name ? "location" : false}
              key={area.name}
              onClick={() => navigate(id ?? "menu")}
              type="button"
            >
              <span className={`thumbnail ${id ?? "about"}`} />
              <span>
                <strong>
                  {area.name}
                  {extras.location === area.name && <small>Here</small>}
                </strong>
                {area.task}
              </span>
              {done ? <Check aria-label="Complete" /> : <ChevronRight />}
            </button>
          );
        })}
      </nav>
      <p>
        {wins.size} / {challenges.length} challenges complete.{" "}
        {crowned ? "Your cat wears the crown!" : null}
        {!crowned &&
          wins.size === challenges.length &&
          "Open the chest at Praia da Costa!"}
        {wins.size < challenges.length && "Win all three to open the chest."}
      </p>
    </section>
  );
}

function Treasure({ wins, crowned, claim, navigate }: QuestProps) {
  const ready = wins.size === challenges.length;
  return (
    <section className="activity">
      <div className="prize">
        <span className="kitten" />
      </div>
      <h3>{crowned ? "King of the coast!" : "A crown for your cat"}</h3>
      {crowned ? (
        <p>You found the treasure. Give your little companion a scratch!</p>
      ) : null}
      {!crowned && ready ? (
        <button className="pixel-button" onClick={claim} type="button">
          Open chest
        </button>
      ) : null}
      {!ready && (
        <>
          <p>
            The chest opens when you win all three challenges. You’ve completed{" "}
            {wins.size} so far.
          </p>
          <button
            className="pixel-button"
            onClick={() => navigate("map")}
            type="button"
          >
            Find challenges
          </button>
        </>
      )}
    </section>
  );
}

type DialogProps = MenuProps &
  QuestProps & {
    linkedin: string;
    panel: DestinationId;
    children: ReactNode;
    close: () => void;
  };

export function PortfolioDialog({
  linkedin,
  panel,
  children,
  close,
  ...menu
}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismissBackdrop = useEffectEvent((event: MouseEvent) => {
    if (event.target === dialog.current) {
      close();
    }
  });
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Wait for the full click so a touch release cannot move the player underneath.
    element?.addEventListener("click", dismissBackdrop);
    return () => {
      element?.removeEventListener("click", dismissBackdrop);
      element?.close();
    };
  }, []);

  return (
    <dialog
      aria-labelledby="dialog-title"
      className="panel"
      onCancel={close}
      ref={dialog}
    >
      <div className="window">
        <header>
          {panel === "map" && <MapIcon className="map-icon" />}
          {[
            "about",
            "work",
            "projects",
            "contact",
            "radio",
            "cafe",
            "pier",
            "chest",
          ].includes(panel) && <span className={`thumbnail ${panel}`} />}
          <h2 id="dialog-title">{headings[panel]}</h2>
          <button
            aria-label="Close"
            className="pixel-button"
            onClick={close}
            type="button"
          >
            <X />
          </button>
        </header>
        <div className="panel-content">
          <SideTrip
            close={close}
            extras={menu.extras}
            navigate={menu.navigate}
            panel={panel}
          />
          {panel === "about" && <About navigate={menu.navigate} />}
          {panel === "work" && children}
          {panel === "projects" && <Projects />}
          {panel === "contact" && <Contact linkedin={linkedin} />}
          {panel === "menu" && <GameMenu {...menu} />}
          {panel === "map" && <CoastalMap {...menu} />}
          {panel === "chest" && <Treasure {...menu} />}
          {(panel === "radio" || panel === "cafe" || panel === "pier") && (
            <MiniGame
              crowned={menu.crowned}
              id={panel}
              play={menu.play}
              showMap={() => menu.navigate("map")}
              win={menu.win}
              wins={menu.wins}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
