"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

const scenes = {
  ambient: () => import("@/lib/scenes/ambient").then((module) => module.mountAmbient),
  fox: () => import("@/lib/scenes/fox").then((module) => module.mountFox),
};

export type SceneName = keyof typeof scenes;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Loads a decorative WebGPU scene when its host approaches the viewport.
 *
 * The static markup underneath stays as the fallback: with reduced motion, without GPU support,
 * or when the scene fails to load.
 */
export function SceneCanvas({ scene }: { scene: SceneName }) {
  const host = useRef<HTMLDivElement>(null);
  const reduceMotion = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches, () => true);

  useEffect(() => {
    const element = host.current;
    if (!element || reduceMotion) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    const load = async () => {
      try {
        const mount = await scenes[scene]();
        if (cancelled) return;
        const teardown = await mount(element);
        if (cancelled) teardown();
        else dispose = teardown;
      } catch {
        element.removeAttribute("data-active");
      }
    };

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void load();
    }, { rootMargin: "200px" });
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      dispose?.();
    };
  }, [scene, reduceMotion]);

  return <div ref={host} className="scene-canvas" aria-hidden="true" />;
}
