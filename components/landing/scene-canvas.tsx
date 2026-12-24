"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Backdrop } from "@/lib/scenes/backdrop";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

const backdrop = (variant: Backdrop) => () =>
  import("@/lib/scenes/backdrop").then((module) => (host: HTMLElement) => module.mountBackdrop(host, variant));

const scenes = {
  ambient: () => import("@/lib/scenes/ambient").then((module) => module.mountAmbient),
  fox: () => import("@/lib/scenes/fox").then((module) => module.mountFox),
  products: backdrop("products"),
  city: backdrop("city"),
  network: backdrop("network"),
  speed: backdrop("speed"),
};

export type SceneName = keyof typeof scenes;

/**
 * Runs `task` once the page is loaded and idle, and returns a function that cancels it.
 */
function whenIdle(task: () => void) {
  let cancel = () => {};
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(task, { timeout: 2000 });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(task);
      cancel = () => window.clearTimeout(id);
    }
  };
  if (document.readyState === "complete") schedule();
  else {
    window.addEventListener("load", schedule, { once: true });
    cancel = () => window.removeEventListener("load", schedule);
  }
  return () => cancel();
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Loads a decorative WebGPU scene when its host approaches the viewport, after the page has
 * finished loading and the main thread is idle, so the engine never competes with the first paint.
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
    let cancelIdle: (() => void) | undefined;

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
      cancelIdle = whenIdle(() => void load());
    }, { rootMargin: "200px" });
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelIdle?.();
      dispose?.();
    };
  }, [scene, reduceMotion]);

  return <div ref={host} className="scene-canvas" data-scene={scene} aria-hidden="true" />;
}
