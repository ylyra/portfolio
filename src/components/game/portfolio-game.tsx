"use client";

import { type ReactNode, useState } from "react";
import { Controls, Hud } from "./controls";
import { Level } from "./level";
import { PortfolioDialog } from "./panels";
import { useGame } from "./use-game";
import { useSound } from "./use-sound";
import { type Coin, coins, type Panel } from "./world";
import "./game.css";
import "./panels.css";

function Title() {
  return (
    <div className="title">
      <h1>
        <span className="sr-only">Yan Lyra</span>
      </h1>
      <p>Software Engineer</p>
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
  const [panel, setPanel] = useState<Panel | null>(null);
  const [collected, setCollected] = useState(() => new Set<Coin>());
  const [dusk, setDusk] = useState(false);
  const sound = useSound();
  const unlocked = collected.size === coins.length;

  function navigate(next: Panel | null) {
    sound.play(next ? "open" : "close");
    setPanel(next);
  }

  function collect(touched: Coin[]) {
    const next = new Set([...collected, ...touched]);
    if (next.size === collected.size) {
      return;
    }
    setCollected(next);
    if (next.size === coins.length) {
      setDusk(true);
      sound.play("win");
    } else {
      sound.play("coin");
    }
  }

  const game = useGame(
    panel !== null,
    (place) => navigate(place.id),
    collect,
    sound.play
  );

  return (
    <main aria-label="Yan Lyra’s playable portfolio" className="game">
      <Hud
        menu={() => navigate("menu")}
        score={collected.size}
        sound={sound.enabled}
        toggleSound={sound.toggle}
      />
      <Title />
      <Level collected={collected} dusk={dusk} game={game} />
      <Controls game={game} />
      <output>
        {unlocked ? <span className="reward">Sunset unlocked!</span> : null}
      </output>
      {panel !== null && (
        <PortfolioDialog
          changeSky={() => {
            setDusk(!dusk);
            navigate(null);
          }}
          close={() => navigate(null)}
          dusk={dusk}
          key={panel}
          linkedin={linkedin}
          navigate={navigate}
          panel={panel}
          restart={() => {
            game.reset();
            setCollected(new Set());
            setDusk(false);
            navigate(null);
          }}
          unlocked={unlocked}
        >
          {children}
        </PortfolioDialog>
      )}
    </main>
  );
}
