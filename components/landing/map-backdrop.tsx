"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { watchOnScreen } from "@/lib/on-screen";

const MapBackdropScene = dynamic(
  () => import("./map-backdrop-scene").then((module) => module.MapBackdropScene),
  { ssr: false },
);

/**
 * Street map behind a section. It loads when the section approaches the viewport and moves only
 * while visible; without WebGL the section keeps its plain background.
 */
export function MapBackdrop() {
  const host = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const loader = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      loader.disconnect();
    }, { rootMargin: "300px" });
    loader.observe(element);
    const unwatch = watchOnScreen(element, setVisible);
    return () => {
      loader.disconnect();
      unwatch();
    };
  }, []);

  return (
    <div ref={host} className="map-backdrop">
      {near ? <MapBackdropScene moving={visible && !reduceMotion} /> : null}
    </div>
  );
}
