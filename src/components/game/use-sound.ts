import { useEffect, useRef, useState } from "react";

const effects = {
  hurt: [330, 220, 165, 110],
  do: [523],
  mi: [659],
  sol: [784],
  la: [880],
  coin: [988, 1319],
  jump: [330, 494, 659],
  pet: [659, 880, 988, 880],
  open: [523, 659],
  close: [494, 330],
  win: [523, 659, 784, 1047, 784, 1047, 1319],
};
export type Sound = keyof typeof effects;

export function useSound() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(
    () => () => {
      audio.current?.close();
      audio.current = null;
    },
    []
  );

  function play(sound: Sound) {
    const context = audio.current;
    if (!context || context.state === "suspended") {
      return;
    }
    const duration = sound === "win" ? 0.12 : 0.065;
    for (const [i, frequency] of effects[sound].entries()) {
      const tone = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + i * duration;
      tone.type = "square";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0.045, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration * 2);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(start + duration * 2);
    }
  }

  async function toggle() {
    if (enabled) {
      await audio.current?.suspend();
    } else {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      play("coin");
    }
    setEnabled(!enabled);
  }
  return { enabled, play, toggle };
}
