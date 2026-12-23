import * as THREE from "three/webgpu";
import { attribute, clamp, float, positionLocal, rotate, uniform, vec3 } from "three/tsl";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";
import { createStage } from "./stage";

const source = "/brand/fox.svg";
const size = { width: 520, height: 184 };
const margin = { x: 520 * 0.15, y: 184 * 0.35 };
const assemblySeconds = 1.8;

/** Splits the logo polygons into small triangles that keep their fill color. */
export function createShards(svg: string, random: () => number = Math.random) {
  const tessellate = new TessellateModifier(22, 5);
  const positions: number[] = [];
  const colors: number[] = [];
  const centers: number[] = [];
  const scatters: number[] = [];
  const delays: number[] = [];

  new SVGLoader().parse(svg).paths.forEach((path, layer) => {
    for (const shape of path.toShapes()) {
      const geometry = new THREE.ShapeGeometry(shape).toNonIndexed();
      const shards = tessellate.modify(geometry);
      const vertices = shards.getAttribute("position");
      for (let first = 0; first < vertices.count; first += 3) {
        const x = (vertices.getX(first) + vertices.getX(first + 1) + vertices.getX(first + 2)) / 3;
        const y = (vertices.getY(first) + vertices.getY(first + 1) + vertices.getY(first + 2)) / 3;
        const angle = random() * Math.PI * 2;
        const distance = 40 + random() * 130;
        const delay = (x / size.width) * 0.35 + random() * 0.15;
        for (let vertex = first; vertex < first + 3; vertex += 1) {
          positions.push(vertices.getX(vertex), vertices.getY(vertex), layer * 0.01);
          colors.push(path.color.r, path.color.g, path.color.b);
          centers.push(x, y, 0);
          scatters.push(Math.cos(angle) * distance, Math.sin(angle) * distance, random() * 8 - 4);
          delays.push(delay);
        }
      }
      geometry.dispose();
      shards.dispose();
    }
  });

  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  result.setAttribute("tint", new THREE.Float32BufferAttribute(colors, 3));
  result.setAttribute("center", new THREE.Float32BufferAttribute(centers, 3));
  result.setAttribute("scatter", new THREE.Float32BufferAttribute(scatters, 3));
  result.setAttribute("delay", new THREE.Float32BufferAttribute(delays, 1));
  return result;
}

const createProgress = () => uniform(0);

function createMaterial(progress: ReturnType<typeof createProgress>) {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, side: THREE.DoubleSide });
  const local = clamp(progress.sub(attribute("delay", "float")).div(0.5), 0, 1);
  const remaining = float(1).sub(local).pow(3);
  const center = attribute("center", "vec3");
  const scatter = attribute("scatter", "vec3");
  const spun = rotate(positionLocal.sub(center).xy, remaining.mul(scatter.z));
  material.positionNode = center.add(vec3(spun, positionLocal.z)).add(vec3(scatter.xy.mul(remaining), 0));
  material.colorNode = attribute("tint", "vec3");
  material.opacityNode = local.mul(3).min(1);
  return material;
}

/** Assembles the mascot from triangular shards the first time it is clearly visible. */
export async function mountFox(host: HTMLElement) {
  const response = await fetch(source);
  if (!response.ok) throw new Error(`Unable to load ${source}`);
  const geometry = createShards(await response.text());
  const progress = createProgress();
  const material = createMaterial(progress);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera(-margin.x, size.width + margin.x, -margin.y, size.height + margin.y, 0, 10);
  camera.position.z = 5;
  const stage = await createStage(host, scene, camera);
  host.setAttribute("data-active", "");

  const trigger = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    trigger.disconnect();
    stage.start((seconds) => {
      progress.value = Math.min(seconds / assemblySeconds, 1);
    });
  }, { threshold: 0.6 });
  trigger.observe(host);

  return () => {
    trigger.disconnect();
    host.removeAttribute("data-active");
    stage.dispose();
    geometry.dispose();
    material.dispose();
  };
}
