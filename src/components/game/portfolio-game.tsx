"use client";

import { type ReactNode, useRef, useState } from "react";
import { Adventure, travelHome, tripOf } from "./adventure";
import { maxLives, newRunner, recover } from "./coast";
import { Controls, Hud } from "./controls";
import type { DestinationId, Postcard } from "./journey";
import { Level } from "./level";
import { PortfolioDialog } from "./panels";
import { useGame } from "./use-game";
import { useSound } from "./use-sound";
import {
  type Challenge,
  type Coin,
  coins,
  type District,
  isComplete,
  sunsetCoins,
} from "./world";
import "./game.css";
import "./panels.css";
import "./adventure.css";

function Title({ district, done }: { district: District; done: boolean }) {
  return (
    <div className="title">
      <h1 className={district.stop !== null ? "sr-only" : "wordmark"}>
        <span className="sr-only">Yan Lyra</span>
      </h1>
      {district.stop ? (
        <div className="area-title" key={district.name}>
          <h2>{district.name}</h2>
          <p>{done ? "Challenge complete!" : district.task}</p>
        </div>
      ) : (
        <p>Software Engineer</p>
      )}
      <span className="sparkle one" />
      <span className="sparkle two" />
      <span className="sparkle three" />
      <span className="sparkle four" />
    </div>
  );
}

export function PortfolioGame({
  linkedin,
  children,
}: {
  linkedin: string;
  children: ReactNode;
}) {
  const [panel, setPanel] = useState<DestinationId | null>(null);
  const [classic, setClassic] = useState(false);
  const runner = useRef(newRunner());
  const [trip, update] = useState(() => tripOf(runner.current));
  const [gi, setGi] = useState(false);
  const [clock, setClock] = useState(false);
  const [stamps, setStamps] = useState(() => new Set<Postcard>());
  const [version, restart] = useState(0);
  const [collected, setCollected] = useState(() => new Set<Coin>());
  const [dusk, setDusk] = useState(false);
  const [wins, setWins] = useState(() => new Set<Challenge>());
  const [crowned, setCrowned] = useState(false);
  const sound = useSound();
  const unlocked = collected.size >= sunsetCoins || clock;
  const complete = collected.size === coins.length;

  function navigate(next: DestinationId | null) {
    if (panel === "lost" && !next) {
      runner.current.lives = maxLives;
      recover(runner.current);
      update(tripOf(runner.current));
    }
    sound.play(next ? "open" : "close");
    setPanel(next);
  }

  function collect(touched: Coin[]) {
    const next = new Set([...collected, ...touched]);
    if (next.size === collected.size) {
      return;
    }
    setCollected(next);
    if (!unlocked && next.size >= sunsetCoins) {
      setDusk(true);
      sound.play("win");
    } else if (next.size === coins.length) {
      sound.play("win");
    } else {
      sound.play("coin");
    }
  }

  const showMap = () => navigate("map");
  const game = useGame({
    paused: !classic || panel !== null,
    open: (place) => navigate(place.id),
    showMap,
    collect,
    play: sound.play,
  });

  return (
    <main aria-label="Yan Lyra’s playable portfolio" className="game">
      <Hud
        district={classic ? game.district : trip.district}
        lives={trip.lives}
        location={classic ? game.district.name : trip.name}
        menu={() => navigate("menu")}
        score={collected.size}
        showMap={showMap}
        sound={sound.enabled}
        toggleSound={sound.toggle}
      />
      {classic ? (
        <>
          <Title
            district={game.district}
            done={isComplete(game.district, wins, crowned)}
          />
          {!game.district.stop && (
            <div aria-hidden="true" className="directions">
              <span>Vitória</span>
              <span>Vila Velha</span>
            </div>
          )}
          <Level
            collected={collected}
            crowned={crowned}
            dusk={dusk}
            game={game}
          />
          <Controls game={game} />
        </>
      ) : (
        <Adventure
          collect={collect}
          collected={collected}
          crowned={crowned}
          dusk={dusk}
          fallback={() => setClassic(true)}
          gi={gi}
          key={version}
          open={navigate}
          paused={panel !== null}
          play={sound.play}
          runner={runner}
          trip={trip}
          update={update}
        />
      )}
      <output>
        {collected.size >= sunsetCoins ? (
          <span className="reward" key={complete ? "all" : "sunset"}>
            {complete ? "All coins collected!" : "Sunset unlocked!"}
          </span>
        ) : null}
      </output>
      {complete ? (
        <div aria-hidden="true" className="fireworks">
          <i />
          <i />
          <i />
        </div>
      ) : null}
      {panel !== null && (
        <PortfolioDialog
          changeSky={() => {
            setDusk(!dusk);
            navigate(null);
          }}
          claim={() => {
            setCrowned(true);
            sound.play("win");
            setPanel(null);
          }}
          close={() => navigate(null)}
          crowned={crowned}
          dusk={dusk}
          extras={{
            location: classic ? game.district.name : trip.name,
            classic,
            gi,
            clock,
            stamps,
            hometown: () => {
              travelHome(runner.current);
              update(tripOf(runner.current));
              navigate(null);
            },
            equip: () => {
              setGi(true);
              setPanel(null);
              sound.play("win");
            },
            shift: () => {
              setClock(true);
              setDusk(!dusk);
              setPanel(null);
              sound.play("win");
            },
            stamp: (id) => {
              setStamps(new Set([...stamps, id]));
              sound.play("coin");
            },
          }}
          key={panel}
          linkedin={linkedin}
          navigate={navigate}
          panel={panel}
          play={sound.play}
          restart={() => {
            game.reset();
            runner.current = newRunner();
            update(tripOf(runner.current));
            restart((v) => v + 1);
            setGi(false);
            setClock(false);
            setStamps(new Set());
            setCollected(new Set());
            setWins(new Set());
            setCrowned(false);
            setDusk(false);
            navigate(null);
          }}
          unlocked={unlocked}
          win={(id) => {
            sound.play("win");
            setWins(new Set([...wins, id]));
          }}
          wins={wins}
        >
          {children}
        </PortfolioDialog>
      )}
    </main>
  );
}
