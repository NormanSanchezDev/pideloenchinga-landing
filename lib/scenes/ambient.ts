import * as THREE from "three/webgpu";
import { color, float, fract, hash, instanceIndex, length, mix, screenSize, sin, time, uv, vec2, vec3 } from "three/tsl";
import { createStage } from "./stage";

const particleCount = 140;
const primary = 0xe8773a;
const warm = 0xffc48a;

function createGlow() {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const distance = length(uv().sub(vec2(0.5, 0.55)).mul(vec2(1.5, 1.2)));
  const pulse = sin(time.mul(0.6)).mul(0.03);
  material.colorNode = color(primary);
  material.opacityNode = float(0.72).add(pulse).sub(distance).max(0).pow(2).mul(0.7);
  return new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
}

function createEmbers() {
  const material = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false });
  const seed = (offset: number) => hash(instanceIndex.add(offset));
  const progress = fract(time.mul(seed(1).mul(0.04).add(0.02)).add(seed(2)));
  const sway = sin(time.mul(0.5).add(seed(3).mul(6.28))).mul(0.06);
  material.positionNode = vec3(seed(4).mul(2).sub(1).add(sway), progress.mul(2.2).sub(1.1), 0);
  const size = seed(5).mul(0.012).add(0.006);
  material.scaleNode = vec2(size.mul(screenSize.y.div(screenSize.x)), size);
  material.colorNode = mix(color(primary), color(warm), seed(6));
  const disc = float(0.5).sub(length(uv().sub(0.5))).mul(2).max(0);
  const fade = sin(progress.mul(Math.PI));
  material.opacityNode = disc.mul(fade).mul(0.8);
  const embers = new THREE.Sprite(material);
  embers.count = particleCount;
  embers.frustumCulled = false;
  return embers;
}

/**
 * Warm glow with slow embers across the whole hero section.
 */
export async function mountAmbient(host: HTMLElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
  camera.position.z = 1;
  const glow = createGlow();
  const embers = createEmbers();
  scene.add(glow, embers);
  const stage = await createStage(host, scene, camera);
  stage.start();
  return () => {
    stage.dispose();
    glow.geometry.dispose();
    glow.material.dispose();
    embers.material.dispose();
  };
}
