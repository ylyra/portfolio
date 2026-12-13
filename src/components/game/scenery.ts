import { bridgeHalfWidth, endX, gates, islandHalfWidth, pathZ } from "./coast";
import { terrain } from "./journey";
import { Blocks, type Triple } from "./models";

function palm(b: Blocks, x: number, z: number, h: number) {
  const side = x > 0 ? -1 : 1;
  for (let i = 0; i < 9; i++) {
    b.box(
      i % 2 ? "#a45e2d" : "#844224",
      [x + side * i * 0.065, ((i + 0.5) * h) / 9, z],
      [0.35, h / 9 + 0.063, 0.344]
    );
  }
  for (let leaf = 0; leaf < 7; leaf++) {
    const a = leaf * 0.898;
    for (let j = 0; j < 5; j++) {
      const r = (j + 0.35) * 0.422;
      b.box(
        leaf % 2 ? "#62a920" : "#22934a",
        [
          x + side * 0.56 + Math.sin(a) * r,
          h + 0.44 - (j - 1) ** 2 * 0.103,
          z + Math.cos(a) * r,
        ],
        [0.83 - j * 0.063, 0.382, 0.69],
        [0, a, 0]
      );
    }
  }
  for (const d of [-0.19, 0.19]) {
    b.box(
      "#753513",
      [x + side * 0.49 + d, h - 0.103, z + 0.244],
      [0.328, 0.392, 0.378]
    );
  }
}

function flowers(b: Blocks, x: number, z: number) {
  for (const t of [-0.35, 0, 0.32]) {
    b.box(
      t === 0 ? "#369333" : "#5bb234",
      [x + t, 0.17, z],
      [0.468, 0.33, 0.451]
    );
    b.box("#398632", [x + t, 0.42, z], [0.051, 0.29, 0.058]);
    b.box(
      t > 0 ? "#ffb614" : "#ff4969",
      [x + t, 0.6, z],
      [0.198, 0.193, 0.218],
      [0, 0, 0.26]
    );
    b.box("#ffff90", [x + t, 0.602, z + 0.105], [0.09, 0.088, 0.065]);
  }
}

function garden(b: Blocks) {
  for (let x = -68; x < 70; x += 4) {
    if (Math.abs(x) > 4) {
      flowers(b, x, -3.87);
    }
    if (Math.abs(x) > 11) {
      flowers(b, x + 1, 4.521);
    }
  }
  for (const x of [
    -67, -54, -40, -28, -19, -11.45, -6.8, 6.8, 11.5, 19, 34, 48, 56, 68,
  ]) {
    palm(b, x, -4.167, 4.54 + Math.cos(x) * 1.18);
  }
  for (const s of [-1, 1]) {
    flowers(b, s * 2.8, -2.07);
    flowers(b, s * 6.6, -1.075);
    flowers(b, s * 8, 3.95);
    palm(b, s * 8, -24, 5.4);
    flowers(b, s * 7, -20);
  }
}

function passage(b: Blocks) {
  for (let i = 0; i < 25; i++) {
    b.box(
      i % 2 ? "#bd6a32" : "#d68847",
      [0, -0.107, -5.2 - i * 0.4],
      [bridgeHalfWidth * 2, 0.214, 0.393]
    );
  }
  for (const x of [-1.42, 1.42]) {
    b.box("#814023", [x, 0.11, -10], [0.196, 0.22, 10]);
    for (let i = 0; i <= 5; i++) {
      b.box("#63341e", [x, -0.33, -5 - i * 2], [0.292, 1.747, 0.292]);
      b.box("#ffd37a", [x, 0.553, -5 - i * 2], [0.326, 0.139, 0.326]);
    }
  }
  for (const z of gates) {
    for (const x of [-1.351, 1.351]) {
      b.box("#204c6c", [x, 0.621, z], [0.347, 1.371, 2.422]);
    }
    b.box("#107d8b", [0, 1.36, z], [3.391, 0.52, 2.45]);
    b.box("#ffd146", [0, 1.637, z], [3.585, 0.116, 2.594]);
    for (const side of [-1, 1]) {
      const front = z + side * 1.25;
      b.box("#215975", [0, 1.697, front], [0.92, 0.871, 0.115]);
      b.box("#fff4ca", [0, 1.56, front + side * 0.083], [0.44, 0.219, 0.042]);
      for (const x of [-0.236, 0, 0.236]) {
        b.box(
          "#fff4ca",
          [x, 1.842 - Math.abs(x) * 0.24, front + side * 0.088],
          [0.131, 0.193, 0.048]
        );
      }
    }
  }
}

function hometown(b: Blocks) {
  ironBridge(b);
  valley(b);
  b.box("#94837b", [-97, -0.68, 0], [30, 1.36, 12]);
  b.box("#a7c36b", [-97, -0.04, 0], [30, 0.09, 12]);
  for (let i = 0; i < 60; i++) {
    b.box(
      i % 2 ? "#cec7ba" : "#dfd8c6",
      [-82.25 - i * 0.5, 0.011, pathZ],
      [0.49, 0.025, 3.94]
    );
  }
}
function ironBridge(b: Blocks) {
  const steel = "#7f3434";
  b.box("#654742", [-76, -0.152, pathZ], [12, 0.304, 4]);
  for (let i = 0; i < 30; i++) {
    b.box("#b17147", [-70.2 - i * 0.4, -0.03, pathZ], [0.369, 0.078, 3.924]);
  }
  for (const z of [pathZ - 2, pathZ + 2]) {
    for (const y of [0.1, 2.51]) {
      b.box(steel, [-76, y, z], [12.25, 0.179, 0.167]);
    }
    for (let i = 0; i <= 6; i++) {
      b.box(steel, [-70 - i * 2, 1.248, z], [0.121, 2.46, 0.143]);
      if (i !== 6) {
        b.box(
          steel,
          [-71 - i * 2, 1.274, z],
          [0.14, 3.16, 0.13],
          [0, 0, i % 2 ? 0.681 : -0.681]
        );
      }
    }
  }
  for (const x of [-71, -76, -81]) {
    b.box("#736e72", [x, -0.62, pathZ], [0.672, 1.16, 4.122]);
    b.box(steel, [x, 2.55, pathZ], [0.19, 0.16, 4.2]);
  }
}
function itabira(b: Blocks) {
  for (let i = 0; i < 9; i++) {
    b.box(
      i % 2 ? "#418446" : "#548e4b",
      [-97, i * 0.756 - 1, -20],
      [20 - i * 1.88, 0.829, 9 - i * 0.681]
    );
  }
  for (let i = 0; i < 14; i++) {
    const pos: Triple = [-91 + i * 0.115, i * 0.685 - 1, -19];
    const width = i < 7 ? 6 - i * 0.49 : 2.59 - (i - 7) * 0.195;
    b.box(i % 2 ? "#9b8b7e" : "#998b86", pos, [width, 0.72, width * 1.15]);
  }
  b.box("#519043", [-89.5, 8.314, -19], [1.556, 0.29, 1.64]);
}
function valley(b: Blocks) {
  for (let i = 0; i < 13; i++) {
    const h = 2.42 + Math.sin(i * 9.511) * 1.69;
    const x = -72 - 3.45 * i;
    b.box(i % 2 ? "#679742" : "#437743", [x, h / 2 - 1, -14], [3.6, h, 7.15]);
    b.box(
      i % 3 ? "#ffcd83" : "#fff4d6",
      [x, h - 0.63, -11.72],
      [1.79, 1.352, 2.2]
    );
    b.box("#dd6431", [x, h + 0.14, -11.72], [2.3, 0.34, 2.457]);
    for (const dx of [-0.433, 0.433]) {
      b.box("#123e62", [x + dx, h - 0.515, -10.587], [0.391, 0.478, 0.121]);
    }
    b.box("#1f742f", [x + 1.32, h - 0.72, -10.04], [0.961, 1.3, 0.885]);
  }
  itabira(b);
  for (const x of [-109, -101, -93, -84]) {
    flowers(b, x, -1.3);
    palm(b, x, -5.5, 4.48);
  }
}

export function coastModel() {
  const b = new Blocks();
  b.box("#995133", [0, -0.67, 0], [endX * 2, 1.22, 10]);
  b.box("#74c433", [0, -0.152, 0], [endX * 2, 0.304, 10.072]);
  b.box("#569f2e", [0, -0.527, -21], [islandHalfWidth * 2, 1.054, 12]);
  b.box("#b7d948", [0, -0.051, -21], [islandHalfWidth * 2, 0.11, 12]);
  b.box("#f2b968", [0, 0.012, -18.9], [15, 0.022, 3.53]);
  for (let i = -70; i < 70; i++) {
    const c = i % 3 ? "#efb968" : "#fabf75";
    b.box(c, [i + 0.5, 0.003, pathZ], [1.001, 0.018, 3.022]);
    for (const s of [-1, 1]) {
      b.box(
        "#ffcf81",
        [i + 0.5, 0.005, pathZ + s * 1.588],
        [0.77, 0.012, 0.245]
      );
      b.box(
        "#60ae28",
        [i + 0.5, 0.008, pathZ + s * 2.07],
        [0.184, 0.019, 0.094]
      );
      b.box(
        "#fbd48b",
        [i + 0.21, 0.017, pathZ + s * 0.811],
        [0.324, 0.017, 0.132]
      );
    }
  }
  for (const { x, y, width } of terrain.ledges) {
    b.box("#994619", [x, y - 0.153, pathZ], [width, 0.301, 2.1]);
    for (let i = -2; i <= 2; i++) {
      b.box("#e9963a", [x + i * 0.609, y - 0.038, pathZ], [0.585, 0.08, 2.16]);
    }
    for (const side of [-1, 1]) {
      b.box(
        "#ffcc62",
        [x + side * 1.172, y - 0.16, pathZ],
        [0.15, 0.345, 2.184]
      );
    }
  }
  garden(b);
  passage(b);
  hometown(b);
  return b.build();
}
