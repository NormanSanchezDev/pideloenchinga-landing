"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { MapPin } from "lucide-react";
import { useReducedMotion } from "motion/react";

const RouteMapScene = dynamic(
  () => import("./route-map-scene").then((module) => module.RouteMapScene),
  { ssr: false, loading: () => <Placeholder /> },
);

function Placeholder() {
  return <MapPin className="route-map-pin" aria-hidden="true" />;
}

/**
 * Keeps the static pin when the map cannot start, for example without WebGL 2.
 */
class MapBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <Placeholder /> : this.props.children;
  }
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
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    loader.observe(element);
    watcher.observe(element);
    return () => {
      loader.disconnect();
      watcher.disconnect();
    };
  }, []);

  return (
    <div ref={host} className="mock-status route-map" data-status="tracking">
      {near ? <MapBoundary><RouteMapScene moving={visible && !reduceMotion} /></MapBoundary> : <Placeholder />}
    </div>
  );
}
