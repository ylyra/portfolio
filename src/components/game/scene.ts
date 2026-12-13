import {
  AmbientLight,
  CircleGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { building } from "./buildings";
import { coinBob, crabZ, endX, patrols, type Runner } from "./coast";
import { type DestinationId, stops, terrain } from "./journey";
import { avatar, Blocks, crab, goldCoin, heart, kitten, paw } from "./models";
import { coastModel } from "./scenery";
import type { Coin } from "./world";

export type Appearance = {
  dusk: boolean;
  gi: boolean;
  crowned: boolean;
  collected: Set<Coin>;
  petAge: number;
};

function shade(width: number, depth: number) {
  const shadow = new Mesh(
    new CircleGeometry(1, 18),
    new MeshBasicMaterial({
      color: "#3c1828",
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  shadow.scale.set(width, depth, 1);
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

function ocean(scene: Scene) {
  const water = new Mesh(
    new PlaneGeometry(310, 170),
    new MeshBasicMaterial({ color: "#15bfd2" })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.78;
  scene.add(water);
  const b = new Blocks();
  for (let i = 0; i < 1600; i++) {
    const x = Math.sin(i * 913.73) * 125;
    const z = Math.sin(i * 153.764) * 46;
    b.box(
      i % 3 ? "#6ceffd" : "#ecffff",
      [x, -0.748, z],
      [0.24 + (i % 10) * 0.11, 0.02, 0.098]
    );
  }
  const waves = b.build();
  waves.castShadow = false;
  waves.receiveShadow = false;
  scene.add(waves);
  return { water, waves };
}

function addBuildings(scene: Scene) {
  return stops.map((stop) => {
    const obj = building(stop.id);
    obj.position.set(stop.x, 0, stop.z);
    const shadow = shade(stop.width * 0.66, stop.depth * 0.68);
    shadow.position.set(stop.x + 0.237, 0.038, stop.z + 0.122);
    scene.add(obj, shadow);
    return obj;
  });
}

const lookAtPoint = new Vector3();
function positionCamera(camera: PerspectiveCamera, r: Runner, reduce: boolean) {
  const bob = r.walking && !reduce ? Math.sin(r.stride) * 0.027 : 0;
  const aspect = camera.aspect;
  const distance = aspect < 1 ? 11.55 : 10.2;
  const height = aspect < 1 ? 5.55 : 4.8;
  if (r.cat) {
    camera.fov = aspect < 1 ? 94 : 78;
    camera.position.set(r.x, 0.58 + r.height + bob, r.z);
    camera.rotation.set(-0.025, r.yaw, 0, "YXZ");
  } else {
    camera.fov = aspect < 1 ? 63 : 56;
    camera.position.set(r.x, height + r.height * 0.5, r.z + distance);
    camera.lookAt(lookAtPoint.set(r.x, 3.12 + r.height * 0.5, r.z));
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

function labelsFor(canvas: HTMLCanvasElement) {
  const labels = Array.from(
    canvas.parentElement?.querySelectorAll<HTMLButtonElement>(".marker") ?? []
  );
  const v = new Vector3();
  return (camera: PerspectiveCamera, r: Runner) => {
    for (const [i, stop] of stops.entries()) {
      const label = labels[i];
      const distance = Math.hypot(r.x - stop.x, r.z - stop.z);
      const sameSide = stop.z < -15 === r.z < -8;
      v.set(stop.x, stop.height + 0.38, stop.z).project(camera);
      const visible =
        sameSide &&
        distance < (r.cat ? 10 : 14) &&
        v.z < 1 &&
        v.z > -1 &&
        Math.abs(v.x) < 1.04 &&
        v.y > -0.75 &&
        v.y < 0.84;
      label.hidden = !visible;
      if (visible) {
        label.style.left = `clamp(3.25em, ${(v.x + 1) * 50}%, 100% - 3.25em)`;
        label.style.top = `${(1 - v.y) * 50}%`;
      }
    }
  };
}

const heartLifetime = 1.24;
const heartDelay = 0.21;
const petDuration = heartLifetime + 2 * heartDelay;

function petPose(r: Runner, age: number, reduce: boolean) {
  const happy = !r.cat && age < petDuration;
  const side = r.x < -endX ? 1 : -1;
  const motion =
    happy && !reduce ? Math.min(1, age * 4, (petDuration - age) * 3) : 0;
  const reach = r.walking || r.speedY !== 0 ? 0 : motion;
  const stroke = motion ? Math.sin(age * 13) * motion : 0;
  return { happy, side, motion, reach, stroke };
}

type PetPose = ReturnType<typeof petPose>;

function addHearts(scene: Scene) {
  const hearts = [
    { obj: heart(), drift: 0.26, size: 0.059 },
    { obj: heart(), drift: -0.2, size: 0.039 },
    { obj: heart(), drift: 0.24, size: 0.032 },
  ];
  for (const { obj } of hearts) {
    scene.add(obj);
  }
  return (cat: Group, pose: PetPose, age: number, reduce: boolean) => {
    for (const [i, { obj, drift, size }] of hearts.entries()) {
      const t = reduce ? 0.35 : (age - i * heartDelay) / heartLifetime;
      obj.visible = pose.happy && t > 0 && t < 1 && (!reduce || i === 0);
      if (!obj.visible) {
        continue;
      }
      obj.position.set(
        cat.position.x + pose.side * (0.16 + drift * Math.sin(t * Math.PI)),
        cat.position.y + 1.18 + t * 1.32,
        cat.position.z + 0.45
      );
      obj.rotation.z = pose.side * drift * (0.5 - t);
      obj.scale.setScalar(size * Math.min(1, t * 5, (1 - t) * 4));
    }
  };
}

function swingLimbs(limbs: Object3D[], swing: number) {
  for (const [i, limb] of limbs.entries()) {
    limb.rotation.x = (i === 1 || i === 2 ? 1 : -1) * swing;
  }
}

function addCharacters(scene: Scene, camera: PerspectiveCamera) {
  const casual = avatar(false);
  const uniform = avatar(true);
  const player = new Group();
  player.add(casual.group, uniform.group);
  const cat = kitten();
  const hearts = addHearts(scene);
  cat.group.name = "companion";
  cat.group.scale.setScalar(0.85);
  const shadow = shade(0.626, 0.381);
  const petShadow = shade(0.356, 0.46);
  scene.add(player, cat.group, shadow, petShadow);
  const feet = [paw(), paw()];
  camera.add(...feet);
  return (r: Runner, style: Appearance, reduce: boolean) => {
    const stride = r.walking ? Math.sin(r.stride) : 0;
    const pose = petPose(r, style.petAge, reduce);
    animateYan(stride, r, style, pose);
    animateCat(stride, r, style, pose);
    hearts(cat.group, pose, style.petAge, reduce);
    animatePaws(stride, r, reduce);
  };
  function animateYan(
    stride: number,
    r: Runner,
    style: Appearance,
    pose: PetPose
  ) {
    const swing = r.height > 0 && r.speedY !== 0 ? 0.62 : stride * 0.55;
    player.visible = !r.cat;
    player.position.set(r.x, r.height + Math.abs(stride) * 0.055, r.z);
    player.rotation.y = r.facing * (1 - pose.reach);
    player.rotation.z = -pose.side * pose.reach * 0.12;
    uniform.group.visible = style.gi;
    casual.group.visible = !style.gi;
    const { limbs } = style.gi ? uniform : casual;
    swingLimbs(limbs, swing);
    const angle = pose.reach * (1.46 + pose.stroke * 0.18);
    limbs[0].rotation.z = pose.side === -1 ? -angle : 0;
    limbs[2].rotation.z = pose.side === 1 ? angle : 0;
    shadow.visible = !r.cat;
    shadow.position.set(r.x, 0.046, r.z);
  }
  function animateCat(
    stride: number,
    r: Runner,
    style: Appearance,
    pose: PetPose
  ) {
    cat.group.visible = !r.cat;
    cat.prize.visible = style.crowned;
    cat.eyes.open.visible = !pose.happy;
    cat.eyes.closed.visible = pose.happy;
    cat.group.position.set(r.x + pose.side * 1.215, r.height, r.z + 0.022);
    cat.group.rotation.y = r.walking ? r.facing : 0.4;
    cat.group.rotation.z = pose.side * (0.1 * pose.motion + 0.06 * pose.stroke);
    cat.group.scale.y = 0.85 + 0.06 * pose.stroke;
    cat.curl.rotation.z = 0.3 * Math.sin(r.elapsed * 4) + pose.stroke * 0.9;
    swingLimbs(cat.legs, stride * 0.623);
    petShadow.visible = !r.cat;
    petShadow.position.set(cat.group.position.x, 0.041, cat.group.position.z);
  }
  function animatePaws(stride: number, r: Runner, reduce: boolean) {
    for (const [i, foot] of feet.entries()) {
      foot.visible = r.cat;
      const side = i === 0 ? -1 : 1;
      const y = 0.24 * Math.tan((camera.fov * Math.PI) / 360);
      const walk = reduce ? 0 : stride * side;
      foot.scale.setScalar(Math.min(1, camera.aspect * 1.16));
      foot.position.set(
        side * Math.min(y * camera.aspect * 0.58, 0.18),
        -y * 0.991 + 0.016 * walk,
        -0.24 - 0.019 * walk
      );
      foot.rotation.set(0.23, side * 0.22, 0);
    }
  }
}

export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(52, 1, 0.035, 85);
  const light = new DirectionalLight("#fff3d3", 2.01);
  const fill = new AmbientLight("#fffaff", 1.9);
  renderer.shadowMap.enabled = true;
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -17,
    right: 17,
    top: 15,
    bottom: -15,
    near: 0.1,
    far: 60,
  });
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.026;
  light.shadow.camera.updateProjectionMatrix();
  scene.add(light.target);
  scene.fog = new Fog("#9aeaff", 19, 57);
  scene.add(light, fill, camera, coastModel());
  const { water, waves } = ocean(scene);
  const buildings = addBuildings(scene);
  const characters = addCharacters(scene, camera);
  const labels = labelsFor(canvas);
  const creatures = patrols.map((x) => {
    const obj = crab();
    obj.position.x = x;
    const shadow = shade(0.632, 0.331);
    shadow.position.set(x, 0.037, 0);
    scene.add(obj, shadow);
    return { obj, shadow };
  });
  const pickups = terrain.tokens.map(({ x, y, z }) => {
    const coin = goldCoin();
    coin.position.set(x, y, z);
    scene.add(coin);
    return coin;
  });
  let maxPixels = 1_800_000;
  let slowFrames = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    camera.aspect = w / h;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5, Math.sqrt(maxPixels / (w * h)))
    );
    renderer.setSize(w, h, false);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sky = canvas.parentElement?.querySelector<HTMLElement>(".landscape");
  const day = new Color("#0bc1d3");
  const night = new Color("#7663c6");
  let twilight = 0;
  const rate = reduce ? 1 : 0.07;
  function environment(r: Runner, style: Appearance) {
    twilight += ((style.dusk ? 1 : 0) - twilight) * rate;
    light.position.set(r.x - 8, 18, r.z + 4);
    light.target.position.set(r.x, 0, r.z - 4);
    const inland = r.x < -70;
    water.material.color.copy(day).lerp(night, twilight);
    if (inland) {
      water.material.color.set("#53a3a4");
    }
    fill.intensity = 1.95 - 0.52 * twilight;
    light.intensity = 2.11 - 0.48 * twilight;
    scene.fog?.color.set(style.dusk ? "#9d65a7" : "#15bdda");
    if (sky) {
      sky.style.setProperty("--travel", String(inland ? 0 : r.x / 0.28));
      sky.style.setProperty("--horizon", r.cat ? "66%" : "51%");
    }
  }
  function draw(r: Runner, style: Appearance) {
    environment(r, style);
    positionCamera(camera, r, reduce);
    characters(r, style, reduce);
    const t = reduce ? 0 : r.elapsed;
    waves.position.set(Math.sin(t * 0.8) * 0.38, 0, Math.sin(t * 1.3) * 0.13);
    for (const [i, { obj, shadow }] of creatures.entries()) {
      const z = crabZ(i, r.elapsed);
      obj.position.z = z;
      shadow.position.z = z;
      obj.rotation.z = Math.sin(t * 8 + i) * 0.07;
    }
    for (const [i, coin] of pickups.entries()) {
      const token = terrain.tokens[i];
      coin.visible = !style.collected.has(token.coin);
      coin.rotation.y = t * 2.412 + token.x;
      coin.position.y = token.y + coinBob * Math.sin(t * 3 + i);
    }
    labels(camera, r);
    renderer.render(scene, camera);
  }
  const companion = scene.getObjectByName("companion");
  const raycaster = new Raycaster();
  function pick(x: number, y: number): DestinationId | "pet" | undefined {
    raycaster.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
    if (
      companion?.visible &&
      raycaster.intersectObject(companion, true).length
    ) {
      return "pet";
    }
    const hit = raycaster.intersectObjects(buildings, false)[0];
    if (!(hit && hit.object instanceof InstancedMesh)) {
      return;
    }
    const index = buildings.indexOf(hit.object);
    if (
      index !== -1 &&
      !canvas.parentElement?.querySelectorAll<HTMLButtonElement>(".marker")[
        index
      ].hidden
    ) {
      return stops[index].id;
    }
  }
  return {
    draw,
    pick,
    budget(dt: number) {
      if (maxPixels <= 380_000) {
        return;
      }
      slowFrames = dt > 0.045 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 8) {
        maxPixels = 380_000;
        resize();
      }
    },
    dispose() {
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
          if (obj instanceof InstancedMesh) {
            obj.dispose();
          }
        }
      });
      light.shadow.dispose();
      renderer.dispose();
    },
  };
}
