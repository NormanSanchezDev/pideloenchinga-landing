import * as THREE from "three/webgpu";
import { productModels } from "./product-models";
import { createStage } from "./stage";

const tan = 0xcfb191;
const sage = 0x5a7465;
const pine = 0x354c3d;
const orange = 0xe8773a;
const palette = [tan, sage, orange, pine, sage];

export type Backdrop = "products" | "city" | "network" | "speed";

type Update = (seconds: number, aspect: number) => void;

/**
 * Deterministic pseudo random value between 0 and 1, so every visit draws the same composition.
 */
function noise(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function solid() {
  return new THREE.MeshStandardNodeMaterial({ flatShading: true, roughness: 0.7, metalness: 0.1 });
}

function instances(scene: THREE.Object3D, geometry: THREE.BufferGeometry, count: number, tint: (index: number) => number) {
  const mesh = new THREE.InstancedMesh(geometry, solid(), count);
  const color = new THREE.Color();
  for (let index = 0; index < count; index += 1) mesh.setColorAt(index, color.setHex(tint(index)));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

function place(mesh: THREE.InstancedMesh, move: (dummy: THREE.Object3D, index: number) => void) {
  const dummy = new THREE.Object3D();
  for (let index = 0; index < mesh.count; index += 1) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    move(dummy, index);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/**
 * The products people order, floating upwards while they turn. They stay mostly upright so each
 * one remains recognizable.
 */
function products(root: THREE.Group): Update {
  const columns = 6;
  const rows = 4;
  const meshes = productModels.map((model) => {
    const material = new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 });
    const mesh = new THREE.InstancedMesh(model(), material, rows);
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  return (seconds, aspect) => {
    const width = 20 * Math.min(aspect / 1.6, 1);
    meshes.forEach((mesh, model) => place(mesh, (dummy, row) => {
      const column = (model + columns - row) % columns;
      const seed = row * columns + column;
      const rise = ((row + noise(seed, 1) * 0.5 + (column % 2) * 0.4) / rows + seconds * 0.022) % 1;
      dummy.position.set(
        ((column + 0.5) / columns - 0.5) * width + (noise(seed, 3) - 0.5) * 1.4,
        rise * 13 - 6.5,
        -noise(seed, 4) * 4,
      );
      dummy.rotation.set(
        0.32,
        seconds * (0.35 + noise(seed, 5) * 0.4) * (seed % 2 ? 1 : -1) + seed,
        Math.sin(seconds * 0.8 + seed) * 0.22,
      );
      dummy.scale.setScalar((0.65 + noise(seed, 7) * 0.3) * Math.min(0.4 + aspect * 0.45, 1));
    }));
  };
}

/**
 * A neighborhood of blocks breathing in a wave, with lit roofs.
 */
function city(root: THREE.Group): Update {
  const columns = 18;
  const rows = 8;
  const count = columns * rows;
  const blocks = instances(root, new THREE.BoxGeometry(0.75, 1, 0.75), count, (index) => (noise(index, 1) > 0.8 ? tan : noise(index, 2) > 0.5 ? sage : pine));
  const lights = instances(root, new THREE.BoxGeometry(0.22, 0.08, 0.22), count, () => orange);
  return (seconds) => {
    const height = (index: number) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return 0.35 + noise(index, 3) * 1.3 + (Math.sin(seconds * 1.1 - column * 0.45 - row * 0.6) + 1) * 0.45;
    };
    const x = (index: number) => ((index % columns) - (columns - 1) / 2) * 1.15;
    const z = (index: number) => -Math.floor(index / columns) * 1.15 + 1;
    place(blocks, (dummy, index) => {
      dummy.scale.y = height(index);
      dummy.position.set(x(index), -5.7 + height(index) / 2, z(index));
    });
    place(lights, (dummy, index) => {
      dummy.position.set(x(index), -5.7 + height(index) + 0.05, z(index));
      dummy.scale.setScalar(noise(index, 4) > 0.6 ? 0.6 + (Math.sin(seconds * 2 + index) + 1) * 0.4 : 0);
    });
  };
}

/**
 * A turning globe of connected neighbors.
 */
function network(root: THREE.Group): Update {
  const count = 90;
  const radius = 4.6;
  const points = Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    return new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(radius);
  });
  const links = points.flatMap((from, index) => points.slice(index + 1).filter((to) => from.distanceTo(to) < radius * 0.42).flatMap((to) => [from, to]));
  const material = new THREE.LineBasicNodeMaterial({ transparent: true, opacity: 0.55 });
  material.color.setHex(sage);
  const globe = new THREE.Group();
  globe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(links), material));
  const nodes = instances(globe, new THREE.IcosahedronGeometry(0.11), count, (index) => palette[index % palette.length]);
  root.add(globe);
  return (seconds) => {
    globe.rotation.set(Math.sin(seconds * 0.2) * 0.25, seconds * 0.16, 0);
    place(nodes, (dummy, index) => {
      dummy.position.copy(points[index]);
      dummy.scale.setScalar(1 + Math.max(0, Math.sin(seconds * 2.4 - index * 0.7)) * 1.2);
    });
  };
}

/**
 * Streaks rushing towards the viewer.
 */
function speed(root: THREE.Group): Update {
  const streaks = instances(root, new THREE.BoxGeometry(0.035, 0.035, 1), 180, (index) => (index % 3 === 0 ? tan : index % 3 === 1 ? orange : sage));
  return (seconds) => {
    place(streaks, (dummy, index) => {
      const travel = (noise(index, 1) + seconds * (0.12 + noise(index, 2) * 0.2)) % 1;
      const angle = noise(index, 3) * Math.PI * 2;
      const radius = 2.2 + noise(index, 4) * 7;
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.6, travel * 34 - 26);
      dummy.scale.z = 0.6 + travel * 3;
    });
  };
}

const builders: Record<Backdrop, (root: THREE.Group) => Update> = { products, city, network, speed };

/**
 * Animated 3D background for one section. The scene rises as the section enters the screen and
 * leans towards the pointer.
 */
export async function mountBackdrop(host: HTMLElement, variant: Backdrop) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  camera.position.z = 11;
  const sun = new THREE.DirectionalLight(0xffe2c2, 2.4);
  sun.position.set(4, 6, 8);
  scene.add(new THREE.HemisphereLight(0xfaf8f5, 0x1f2b22, 1.6), sun);
  const root = new THREE.Group();
  scene.add(root);
  const update = builders[variant](root);
  const stage = await createStage(host, scene, camera);

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const follow = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", follow, { passive: true });

  stage.start((seconds) => {
    const box = host.getBoundingClientRect();
    const aspect = box.width / box.height || 1;
    if (camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    const pending = Math.min(Math.max(box.top / window.innerHeight, 0), 1);
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    root.position.y = -pending * 3;
    root.rotation.set(eased.y * 0.07, eased.x * 0.12, 0);
    update(seconds, aspect);
  });
  host.setAttribute("data-active", "");

  return () => {
    window.removeEventListener("pointermove", follow);
    host.removeAttribute("data-active");
    stage.dispose();
    scene.traverse((object) => {
      if (object instanceof THREE.InstancedMesh) object.dispose();
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    });
  };
}
