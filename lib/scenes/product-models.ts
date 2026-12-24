import * as THREE from "three/webgpu";

type Part = [geometry: THREE.BufferGeometry, color: number, position?: [number, number, number], rotation?: [number, number, number]];

/**
 * Joins colored parts into a single geometry, so each product is drawn in one call.
 */
function assemble(parts: Part[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const tint = new THREE.Color();
  for (const [source, color, position, rotation] of parts) {
    if (rotation) source.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    if (position) source.translate(...position);
    const geometry = source.toNonIndexed();
    const points = geometry.getAttribute("position");
    const facing = geometry.getAttribute("normal");
    tint.setHex(color);
    for (let index = 0; index < points.count; index += 1) {
      positions.push(points.getX(index), points.getY(index), points.getZ(index));
      normals.push(facing.getX(index), facing.getY(index), facing.getZ(index));
      colors.push(tint.r, tint.g, tint.b);
    }
    geometry.dispose();
    source.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return merged;
}

const box = (width: number, height: number, depth: number) => new THREE.BoxGeometry(width, height, depth);
const cylinder = (top: number, bottom: number, height: number, sides = 20) => new THREE.CylinderGeometry(top, bottom, height, sides);
const ball = (radius: number) => new THREE.SphereGeometry(radius, 14, 10);

function burger() {
  const seeds: Part[] = [[0, 0], [0.3, 0.2], [-0.32, 0.15], [0.1, -0.33], [-0.18, -0.25], [0.35, -0.15]]
    .map(([x, z]): Part => [ball(0.05), 0xfaf0d7, [x, 0.27 + 0.55 * Math.sqrt(1 - (x * x + z * z) / 0.6), z]]);
  return assemble([
    [cylinder(0.76, 0.68, 0.28), 0xd9934a, [0, -0.45, 0]],
    [cylinder(0.82, 0.82, 0.24), 0x5a2f1c, [0, -0.19, 0]],
    [box(1.24, 0.07, 1.24), 0xf2c14e, [0, -0.03, 0], [0, Math.PI / 4, 0]],
    [new THREE.TorusGeometry(0.66, 0.14, 8, 14), 0x5d9c45, [0, 0.08, 0], [Math.PI / 2, 0, 0]],
    [cylinder(0.72, 0.72, 0.13), 0xc8432f, [0, 0.19, 0]],
    [new THREE.SphereGeometry(0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1), 0xe0a055, [0, 0.27, 0]],
    ...seeds,
  ]);
}

function cup() {
  return assemble([
    [cylinder(0.56, 0.4, 1.35), 0xc8263a],
    [cylinder(0.51, 0.47, 0.4), 0xf4efe6, [0, -0.02, 0]],
    [cylinder(0.61, 0.61, 0.13), 0xf4efe6, [0, 0.73, 0]],
    [cylinder(0.34, 0.5, 0.16), 0xf4efe6, [0, 0.86, 0]],
    [cylinder(0.055, 0.055, 0.85, 8), 0xe8773a, [0.16, 1.24, 0], [0, 0, -0.32]],
  ]);
}

function carton() {
  return assemble([
    [box(0.82, 1.15, 0.82), 0xf4efe6],
    [box(0.84, 0.45, 0.84), 0x4f8f63, [0, -0.12, 0]],
    [cylinder(0.04, 0.58, 0.38, 4), 0xf4efe6, [0, 0.76, 0], [0, Math.PI / 4, 0]],
    [box(0.6, 0.16, 0.06), 0x4f8f63, [0, 0.98, 0]],
  ]);
}

function hammer() {
  return assemble([
    [cylinder(0.11, 0.12, 1.5, 12), 0xb4804a, [0, -0.15, 0]],
    [cylinder(0.15, 0.16, 0.6, 12), 0x26302a, [0, -0.62, 0]],
    [box(0.56, 0.36, 0.36), 0xaab4ba, [0.08, 0.72, 0]],
    [cylinder(0.2, 0.2, 0.18), 0xaab4ba, [0.44, 0.72, 0], [0, 0, Math.PI / 2]],
    [cylinder(0.02, 0.16, 0.5, 8), 0xaab4ba, [-0.4, 0.66, 0], [0, 0, Math.PI / 2 + 0.3]],
  ]);
}

function bone() {
  const ends = [[-0.62, 0.19], [-0.62, -0.19], [0.62, 0.19], [0.62, -0.19]].map(([x, y]): Part => [ball(0.26), 0xeadcbc, [x, y, 0]]);
  return assemble([[cylinder(0.17, 0.17, 1.2, 12), 0xeadcbc, [0, 0, 0], [0, 0, Math.PI / 2]], ...ends]);
}

function spray() {
  return assemble([
    [cylinder(0.36, 0.44, 1.05), 0x4a9aab, [0, -0.2, 0]],
    [cylinder(0.45, 0.45, 0.4), 0xf4efe6, [0, -0.25, 0]],
    [cylinder(0.15, 0.24, 0.26), 0xf4efe6, [0, 0.45, 0]],
    [box(0.62, 0.24, 0.26), 0xc8432f, [0.12, 0.7, 0]],
    [box(0.1, 0.34, 0.12), 0xc8432f, [0.22, 0.46, 0], [0, 0, 0.3]],
    [cylinder(0.07, 0.07, 0.16, 8), 0xf4efe6, [0.5, 0.72, 0], [0, 0, Math.PI / 2]],
  ]);
}

/**
 * One model per landing category: food, drinks, groceries, tools, pets and everyday items.
 */
export const productModels = [burger, cup, carton, hammer, bone, spray];
