"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Scene } from "./scroll-controller";

const ScrollController = dynamic(
  () => import("./scroll-controller").then((module) => module.ScrollController),
  { ssr: false },
);

export function ScrollEffects({ scene, children }: {
  scene: Scene;
  children: ReactNode;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = scope.current;
    if (!element) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "320px 0px" });

    const observe = () => {
      observer.disconnect();
      if (motion.matches && document.readyState === "complete") observer.observe(element);
    };

    observe();
    window.addEventListener("load", observe, { once: true });
    motion.addEventListener("change", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", observe);
      motion.removeEventListener("change", observe);
    };
  }, []);

  return (
    <div ref={scope} className={scene === "experience" ? "story-layout" : undefined}>
      {children}
      {nearViewport && <ScrollController scene={scene} scope={scope} />}
    </div>
  );
}
