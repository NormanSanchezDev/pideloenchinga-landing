import { cancelFrame, frame, type FrameData } from "motion/react";
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DynamicDrawUsage,
  LineBasicMaterial, LineSegments, PerspectiveCamera, Points, PointsMaterial, Scene, WebGLRenderer,
} from "three";

const duration = 2.4;
const sparkCount = 36;
const fallDistance = 0.9;
const smooth = (value: number) => value * value * (3 - 2 * value);

function createGlow() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const brush = sprite.getContext("2d");
  if (!brush) return null;

  const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.18, "rgba(255,255,255,0.78)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 32, 32);
  return new CanvasTexture(sprite);
}

export function playHeroBurst(canvas: HTMLCanvasElement) {
  let renderer: WebGLRenderer;
  try {
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!context) return;
    renderer = new WebGLRenderer({ canvas, context, alpha: true });
  } catch {
    return;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 1, 0.1, 30);
  camera.position.z = 7;
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const styles = getComputedStyle(canvas);
  const palette = ["--foreground", "--primary", "--highlight"].map((token) => new Color(styles.getPropertyValue(token).trim()));
  const particles = Array.from({ length: sparkCount }, (_, index) => {
    const angle = index * 2.399963 + Math.random() * 0.28;
    const reach = 0.46 + Math.random() * 0.54;
    return {
      x: Math.cos(angle) * reach * 3.4,
      y: Math.sin(angle) * reach * 1.5,
      z: (Math.random() - 0.5) * 2,
      color: palette[index % palette.length],
    };
  });

  const sparkPositions = new BufferAttribute(new Float32Array(sparkCount * 3), 3).setUsage(DynamicDrawUsage);
  const sparkColors = new BufferAttribute(new Float32Array(sparkCount * 3), 3);
  const trailPositions = new BufferAttribute(new Float32Array(sparkCount * 6), 3).setUsage(DynamicDrawUsage);
  const trailColors = new BufferAttribute(new Float32Array(sparkCount * 6), 3);
  particles.forEach(({ color }, index) => {
    sparkColors.setXYZ(index, color.r, color.g, color.b);
    trailColors.setXYZ(index * 2, color.r * 0.1, color.g * 0.1, color.b * 0.1);
    trailColors.setXYZ(index * 2 + 1, color.r, color.g, color.b);
  });

  const sparkGeometry = new BufferGeometry().setAttribute("position", sparkPositions).setAttribute("color", sparkColors);
  const trailGeometry = new BufferGeometry().setAttribute("position", trailPositions).setAttribute("color", trailColors);
  const glow = createGlow();
  const sparkMaterial = new PointsMaterial({ map: glow, size: 0.18, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const trailMaterial = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const sparks = new Points(sparkGeometry, sparkMaterial);
  const trails = new LineSegments(trailGeometry, trailMaterial);
  sparks.frustumCulled = trails.frustumCulled = false;
  scene.add(sparks, trails);

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let elapsed = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelFrame(draw);
    observer.disconnect();
    canvas.removeAttribute("data-hero-burst-active");
    canvas.removeEventListener("webglcontextlost", stop);
    renderer.clear();
    sparkGeometry.dispose();
    sparkMaterial.dispose();
    trailGeometry.dispose();
    trailMaterial.dispose();
    glow?.dispose();
    renderer.dispose();
  };

  const draw = ({ delta }: FrameData) => {
    elapsed += delta / 1000;
    const progress = elapsed / duration;
    if (progress >= 1) { stop(); return; }

    const spread = 1 - (1 - progress) ** 3;
    const tail = 1 - (1 - Math.max(0, progress - 0.05)) ** 3;
    const fall = smooth(progress) * fallDistance;
    const opacity = smooth(Math.min(1, progress / 0.25)) * smooth(Math.min(1, (1 - progress) / 0.6));
    sparkMaterial.opacity = opacity * 0.7;
    trailMaterial.opacity = opacity * 0.3;

    particles.forEach(({ x, y, z }, index) => {
      sparkPositions.setXYZ(index, x * spread, y * spread - fall, z * spread);
      trailPositions.setXYZ(index * 2, x * tail, y * tail - fall, z * tail);
      trailPositions.setXYZ(index * 2 + 1, x * spread, y * spread - fall, z * spread);
    });
    sparkPositions.needsUpdate = trailPositions.needsUpdate = true;
    renderer.render(scene, camera);
  };

  canvas.addEventListener("webglcontextlost", stop);
  canvas.setAttribute("data-hero-burst-active", "");
  frame.update(draw, true);
  return stop;
}
