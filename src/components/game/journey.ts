import {
  endX,
  metres,
  onIsland,
  type Point,
  pathZ,
  type Runner,
  rise,
  toMetres,
} from "./coast";
import {
  coins,
  districtAt,
  type Panel,
  places,
  platforms,
  platformWidth,
} from "./world";

export const postcards = [
  {
    id: "music",
    name: "Casa de Cultura Roberto Carlos",
    label: "Roberto Carlos",
    story:
      "Singer Roberto Carlos spent his early years in this house. Today it holds records, photos and instruments from his career.",
    source:
      "https://transparencia.cachoeiro.es.gov.br/carta-de-servico/servico/51/casa-de-cultura-roberto-carlos",
  },
  {
    id: "books",
    name: "Casa dos Braga",
    label: "Casa dos Braga",
    story:
      "Writers Rubem and Newton Braga grew up in this family home. It’s now a museum that hosts exhibitions, book launches and celebrations of their work.",
    source:
      "https://transparencia.cachoeiro.es.gov.br/carta-de-servico/servico/46/museu-casa-dos-braga",
  },
  {
    id: "stone",
    name: "Pico do Itabira",
    label: "Itabira",
    story:
      "Look for the steep stone spire above the valley. Down by the Rio Itapemirim, the old railway bridge known as Ponte de Ferro is another landmark of my hometown.",
    source:
      "https://descubraoespiritosanto.es.gov.br/cidades/cachoeiro-de-itapemirim",
  },
] as const;
export type Postcard = (typeof postcards)[number]["id"];
type Bonus = "dojo" | "time" | "hometown" | "lost" | Postcard;
export type DestinationId = Panel | Bonus;

export type Stop = Point & {
  id: DestinationId;
  label: string;
  width: number;
  depth: number;
  height: number;
};
const sizes = {
  about: [3.4, 2.6, 3.15],
  work: [2.6, 1.35, 2.25],
  projects: [1.9, 1.55, 2.85],
  contact: [1.25, 1, 2.1],
  radio: [4, 3, 3.8],
  cafe: [4, 3, 3.8],
  pier: [2, 1.5, 2.7],
  chest: [2, 1.45, 1.6],
};

export const stops: Stop[] = [
  ...places.map(({ id, label, x }) => {
    const [width, depth, height] = sizes[id];
    return { id, label, x: toMetres(x), z: -2.05, width, depth, height };
  }),
  {
    id: "dojo",
    label: "Blue belt dojo",
    x: -4.8,
    z: -23.3,
    width: 5,
    depth: 3,
    height: 3.8,
  },
  {
    id: "time",
    label: "Time observatory",
    x: 4.8,
    z: -23.3,
    width: 4,
    depth: 2.2,
    height: 4,
  },
  ...postcards.map(({ id, label }, i) => ({
    id,
    label,
    x: -87 - i * 9.5,
    z: -2.3,
    width: 4,
    depth: 3,
    height: 3.4,
  })),
];
export const terrain = {
  blocks: stops,
  ledges: platforms.map(({ x, y }) => ({
    x: toMetres(x),
    y: y * rise,
    width: platformWidth * metres,
  })),
};
export const tokens = coins.map((coin) => ({
  coin,
  x: toMetres(coin.x),
  y: coin.y * rise,
  z: pathZ,
}));

export function nearStop(runner: Runner) {
  return stops.find(
    (stop) =>
      Math.hypot(stop.x - runner.x, stop.z - runner.z) <
      (stop.z === -2.3 ? 4.85 : 4.1)
  );
}
export function areaOf(runner: Runner) {
  const district = districtAt(
    Math.max(-199.99, Math.min(299.99, runner.x / metres + 50))
  );
  if (runner.x < -endX) {
    return { district: districtAt(-150), name: "Cachoeiro de Itapemirim" };
  }
  if (onIsland(runner)) {
    return { district, name: "Cat island" };
  }
  return { district, name: district.name };
}
