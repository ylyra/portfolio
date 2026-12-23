import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
} from "three";
import { coinRadius } from "./coast";

// A static part of a model uses one instanced draw, even for hundreds of blocks.
export type Triple = [number, number, number];
export class Blocks {
  private readonly parts: {
    color: string;
    at: Triple;
    size: Triple;
    rotation: Triple;
  }[] = [];
  box(color: string, at: Triple, size: Triple, rotation: Triple = [0, 0, 0]) {
    this.parts.push({ color, at, size, rotation });
  }
  build() {
    const mesh = new InstancedMesh(
      new BoxGeometry(),
      new MeshLambertMaterial(),
      this.parts.length
    );
    const transform = new Object3D();
    for (const [i, part] of this.parts.entries()) {
      transform.position.set(...part.at);
      transform.scale.set(...part.size);
      transform.rotation.set(...part.rotation);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, new Color(part.color));
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

const ink = "#201c34";
const skin = "#bd7347";
const hair = "#2b1d25";
const white = "#fff9ea";
const golden = "#ffb322";

function face(model: Blocks) {
  model.box(skin, [0, 1.56, 0], [0.86, 0.78, 0.72]);
  model.box(hair, [0, 1.97, -0.04], [0.96, 0.28, 0.85]);
  model.box(hair, [0, 1.62, -0.26], [0.94, 0.55, 0.4]);
  for (const i of [-2, -1, 0, 1, 2]) {
    model.box(
      i % 2 === 0 ? "#38202a" : hair,
      [i * 0.19, 2.08 + (i % 2) * 0.06, 0.04],
      [0.24, 0.21, 0.76],
      [0.08, i * 0.08, -i * 0.09]
    );
  }
  model.box(hair, [0, 1.27, 0.14], [0.82, 0.27, 0.56]);
  model.box("#783928", [0, 1.33, 0.413], [0.24, 0.05, 0.05]);
  model.box(skin, [0, 1.445, 0.395], [0.16, 0.12, 0.14]);
  model.box(ink, [0, 1.68, 0.39], [0.23, 0.05, 0.064]);
  for (const side of [-1, 1]) {
    model.box(skin, [side * 0.46, 1.52, 0.03], [0.12, 0.22, 0.21]);
    model.box(hair, [side * 0.383, 1.46, 0.33], [0.084, 0.24, 0.11]);
    model.box(ink, [side * 0.227, 1.65, 0.39], [0.4, 0.28, 0.062]);
    model.box("#db9668", [side * 0.227, 1.65, 0.43], [0.307, 0.196, 0.02]);
    model.box(ink, [side * 0.18, 1.65, 0.449], [0.074, 0.14, 0.022]);
    model.box(white, [side * 0.18, 1.694, 0.465], [0.035, 0.04, 0.018]);
    model.box(ink, [side * 0.435, 1.73, 0.2], [0.036, 0.046, 0.45]);
    model.box(hair, [side * 0.135, 1.402, 0.43], [0.17, 0.055, 0.05]);
  }
}

export function avatar(gi: boolean) {
  const group = new Group();
  const body = new Blocks();
  face(body);
  const shirt = gi ? white : golden;
  body.box(shirt, [0, 0.91, 0], [0.67, 0.61, 0.51]);
  body.box("#603a37", [0, 1.172, 0], [0.38, 0.1, 0.53]);
  if (gi) {
    body.box("#1971df", [0, 0.728, 0], [0.75, 0.13, 0.57]);
    body.box("#183dc2", [0.08, 0.63, 0.3], [0.12, 0.32, 0.1], [0, 0, 0.32]);
    body.box("#cbcad0", [0, 0.997, 0.271], [0.095, 0.44, 0.05], [0, 0, -0.5]);
  }
  group.add(body.build());
  const limbs: Group[] = [];
  for (const side of [-1, 1]) {
    const arm = new Blocks();
    arm.box(shirt, [0, -0.11, 0], [0.22, 0.28, 0.42]);
    arm.box(skin, [0, -0.365, 0], [0.2, 0.31, 0.29]);
    const leg = new Blocks();
    leg.box(gi ? white : "#274280", [0, -0.24, 0], [0.295, 0.51, 0.38]);
    leg.box("#dc3739", [0, -0.51, 0.075], [0.32, 0.18, 0.53]);
    leg.box(white, [0, -0.615, 0.075], [0.33, 0.065, 0.54]);
    for (const [part, x, y] of [
      [arm, 0.432, 1.13],
      [leg, 0.178, 0.65],
    ] as const) {
      const pivot = new Group();
      pivot.position.set(side * x, y, 0);
      pivot.add(part.build());
      group.add(pivot);
      limbs.push(pivot);
    }
  }
  return { group, limbs };
}

function catEyes() {
  const eyes = new Blocks();
  const smile = new Blocks();
  for (const side of [-1, 1]) {
    eyes.box("#ffc332", [side * 0.164, 0.818, 0.572], [0.14, 0.13, 0.04]);
    eyes.box(ink, [side * 0.16, 0.825, 0.601], [0.043, 0.11, 0.026]);
    for (const tip of [-1, 1]) {
      smile.box(
        white,
        [side * 0.164 + tip * 0.038, 0.819, 0.577],
        [0.1, 0.044, 0.04],
        [0, 0, -tip * 0.53]
      );
    }
    smile.box("#ff8d92", [side * 0.223, 0.734, 0.575], [0.094, 0.046, 0.04]);
  }
  return { open: eyes.build(), closed: smile.build() };
}

export function kitten() {
  const group = new Group();
  const b = new Blocks();
  b.box(ink, [0, 0.39, 0], [0.43, 0.43, 0.72]);
  b.box(white, [0, 0.38, 0.28], [0.33, 0.4, 0.24]);
  b.box("#ec4435", [0, 0.52, 0.29], [0.47, 0.09, 0.31]);
  b.box("#345bcc", [0, 0.575, 0.29], [0.48, 0.05, 0.31]);
  b.box(golden, [0, 0.496, 0.46], [0.09, 0.1, 0.055]);
  b.box(ink, [0, 0.776, 0.316], [0.62, 0.485, 0.497]);
  b.box(white, [0, 0.73, 0.57], [0.086, 0.31, 0.03]);
  b.box(white, [0, 0.633, 0.575], [0.36, 0.17, 0.059]);
  b.box("#ffa599", [0, 0.691, 0.618], [0.09, 0.055, 0.04]);
  for (const side of [-1, 1]) {
    b.box(
      ink,
      [side * 0.207, 1.049, 0.31],
      [0.177, 0.208, 0.226],
      [0, 0, side * -0.12]
    );
    b.box("#d49290", [side * 0.207, 1.049, 0.43], [0.091, 0.112, 0.02]);
    b.box(
      white,
      [side * 0.316, 0.636, 0.586],
      [0.224, 0.014, 0.025],
      [0, 0, side * -0.1]
    );
  }
  const tail = new Blocks();
  tail.box(ink, [0, 0.16, -0.09], [0.114, 0.44, 0.13], [0.18, 0, 0]);
  tail.box(ink, [-0.055, 0.39, -0.05], [0.218, 0.11, 0.13]);
  const curl = tail.build();
  curl.position.set(0, 0.37, -0.32);
  const crown = new Blocks();
  crown.box(golden, [0, 1.12, 0.32], [0.35, 0.105, 0.3]);
  for (const x of [-0.141, 0, 0.141]) {
    crown.box("#ffde2a", [x, 1.209, 0.32], [0.078, 0.12, 0.25]);
  }
  const prize = crown.build();
  const eyes = catEyes();
  group.add(b.build(), eyes.open, eyes.closed, curl, prize);
  const legs: InstancedMesh[] = [];
  for (const x of [-0.14, 0.14]) {
    for (const z of [-0.235, 0.235]) {
      const leg = new Blocks();
      leg.box(ink, [0, -0.077, 0], [0.13, 0.25, 0.125]);
      leg.box(white, [0, -0.23, 0.025], [0.144, 0.13, 0.18]);
      const foot = leg.build();
      foot.position.set(x, 0.295, z);
      group.add(foot);
      legs.push(foot);
    }
  }
  return { group, curl, legs, prize, eyes };
}

export function heart() {
  const b = new Blocks();
  const rows = [
    ".##...##.",
    "#ww#.#rr#",
    "#wrr#rrr#",
    "#rrrrrrr#",
    ".#rrrrr#.",
    "..#rrr#..",
    "...#r#...",
    "....#....",
  ];
  const colors = { "#": "#581836", w: white, r: "#ff305f" };
  for (const [y, row] of rows.entries()) {
    for (const [x, pixel] of [...row].entries()) {
      if (pixel === "#" || pixel === "r" || pixel === "w") {
        b.box(colors[pixel], [x - 4, 3.5 - y, 0], [1, 1, 1.4]);
      }
    }
  }
  const mesh = b.build();
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

export function paw() {
  const b = new Blocks();
  b.box(ink, [0, -0.035, 0.109], [0.099, 0.099, 0.21]);
  b.box(white, [0, 0, 0], [0.096, 0.087, 0.113]);
  for (const x of [-0.033, 0, 0.033]) {
    b.box(white, [x, 0.012, -0.056], [0.03, 0.056, 0.04]);
  }
  return b.build();
}

export function crab() {
  const b = new Blocks();
  b.box("#ed3524", [0, 0.26, 0], [0.81, 0.38, 0.53]);
  b.box("#ff7135", [0, 0.448, 0], [0.636, 0.088, 0.45]);
  b.box("#fff1be", [0, 0.157, 0.242], [0.61, 0.143, 0.08]);
  for (const side of [-1, 1]) {
    b.box(white, [side * 0.182, 0.51, 0.116], [0.16, 0.2, 0.164]);
    b.box(ink, [side * 0.18, 0.524, 0.208], [0.09, 0.14, 0.044]);
    for (const z of [-0.171, 0.031, 0.221]) {
      b.box(
        "#cd272d",
        [side * 0.47, 0.126, z],
        [0.105, 0.27, 0.091],
        [0, 0, side * 0.59]
      );
    }
    b.box(
      "#ff5324",
      [side * 0.522, 0.312, 0.06],
      [0.33, 0.094, 0.136],
      [0, 0, side * 0.47]
    );
    b.box("#e4251d", [side * 0.663, 0.482, 0.06], [0.256, 0.243, 0.218]);
    for (const dx of [-0.093, 0.093]) {
      b.box("#ff542c", [side * 0.663 + dx, 0.645, 0.06], [0.081, 0.116, 0.197]);
    }
  }
  return b.build();
}

export function goldCoin() {
  const b = new Blocks();
  for (let i = 0; i < 6; i++) {
    b.box(
      "#f58d09",
      [0, 0, 0],
      [0.195, coinRadius * 2, 0.125],
      [0, 0, (i * Math.PI) / 6]
    );
  }
  b.box("#ffda24", [0, 0, 0], [0.396, 0.428, 0.146]);
  b.box("#fff47c", [0, 0, 0], [0.112, 0.324, 0.173]);
  return b.build();
}
