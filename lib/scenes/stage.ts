import * as THREE from "three/webgpu";

export type Stage = {
  /** Starts the render loop, which only runs while the host is on screen. */
  start: (frame?: (seconds: number) => void) => void;
  dispose: () => void;
};

/**
 * Creates a transparent renderer inside `host`, falling back to WebGL 2 without WebGPU.
 */
export async function createStage(host: HTMLElement, scene: THREE.Scene, camera: THREE.Camera): Promise<Stage> {
  const renderer = new THREE.WebGPURenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  await renderer.init();
  host.append(renderer.domElement);

  const resize = () => renderer.setSize(Math.max(host.clientWidth, 1), Math.max(host.clientHeight, 1), false);
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  let visibility: IntersectionObserver | undefined;

  return {
    start(frame) {
      let previous: number | undefined;
      let elapsed = 0;
      const render = (time: number) => {
        elapsed += previous === undefined ? 0 : Math.min(time - previous, 50) / 1000;
        previous = time;
        frame?.(elapsed);
        renderer.render(scene, camera);
      };
      visibility = new IntersectionObserver(([entry]) => {
        previous = undefined;
        void renderer.setAnimationLoop(entry.isIntersecting ? render : null);
      });
      visibility.observe(host);
    },
    dispose() {
      visibility?.disconnect();
      resizeObserver.disconnect();
      void renderer.setAnimationLoop(null);
      renderer.domElement.remove();
      renderer.dispose();
    },
  };
}
