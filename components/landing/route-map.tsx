"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { MapBoundary } from "@/components/landing/map-boundary";
import { watchOnScreen } from "@/lib/on-screen";

const RouteMapScene = dynamic(
  () => import("./route-map-scene").then((module) => module.RouteMapScene),
  { ssr: false, loading: () => <Placeholder /> },
);

function Placeholder() {
  return <MapPin className="route-map-pin" aria-hidden="true" />;
}

/**
 * Loads the map only when it approaches the viewport and animates it only while visible.
 */
export function RouteMap() {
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
    <div ref={host} className="mock-status route-map" data-status="tracking">
      {near ? <MapBoundary fallback={<Placeholder />}><RouteMapScene moving={visible && !reduceMotion} /></MapBoundary> : <Placeholder />}
    </div>
  );
}
