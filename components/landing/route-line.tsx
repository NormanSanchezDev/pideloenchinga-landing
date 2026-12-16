"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { buildRoutePath, type Point } from "@/lib/route-path";

const RouteController = dynamic(
  () => import("./route-controller").then((module) => module.RouteController),
  { ssr: false },
);

const wideLayout = 768;
const laneGap = 40;
const edge = 8;

type Route = { path: string; width: number; height: number };

function laneX(section: HTMLElement, side: string, width: number) {
  const shell = section.matches(".page-shell") ? section : section.querySelector<HTMLElement>(".page-shell");
  const margin = shell?.getBoundingClientRect().left ?? 0;
  const inset = Math.max(edge, margin > laneGap * 2 ? margin - laneGap : margin / 2);
  return side === "right" && width >= wideLayout ? width - inset : inset;
}

function measureRoute(main: HTMLElement): Route {
  const bounds = main.getBoundingClientRect();
  const points: Point[] = [];
  const origin = main.querySelector("[data-route-origin]")?.getBoundingClientRect();
  if (origin) points.push({ x: origin.left + origin.width / 2 - bounds.left, y: origin.bottom - bounds.top - edge });

  for (const section of main.querySelectorAll<HTMLElement>("[data-route-stop]")) {
    const x = laneX(section, section.dataset.routeStop ?? "left", bounds.width);
    const inset = (parseFloat(getComputedStyle(section).paddingTop) || 0) * 0.6;
    const { top, bottom } = section.getBoundingClientRect();
    points.push({ x, y: top - bounds.top + inset }, { x, y: bottom - bounds.top - inset });
  }

  const end = main.querySelector("[data-route-end]")?.getBoundingClientRect();
  if (end) {
    const arrival = { x: end.left + end.width / 2 - bounds.left, y: end.top - bounds.top + end.height * 0.55 };
    points.splice(0, points.length, ...points.filter((point) => point.y < arrival.y), arrival);
  }

  return { path: buildRoutePath(points), width: bounds.width, height: bounds.height };
}

/**
 * Decorative delivery route behind the landing content, from the hero phone to the mascot.
 * Also pauses the ambient background of sections that are off screen.
 */
export function RouteLine() {
  const svg = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState<Route>({ path: "", width: 0, height: 0 });
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const main = svg.current?.parentElement;
    if (!main || typeof ResizeObserver === "undefined" || typeof IntersectionObserver === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setAnimated(!reduced.matches);
    preference();
    reduced.addEventListener("change", preference);

    const resize = new ResizeObserver(() => setRoute(measureRoute(main)));
    resize.observe(main);

    const ambient = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-offscreen", !isIntersecting);
    });
    for (const section of main.querySelectorAll("[data-ambient]")) ambient.observe(section);

    return () => {
      reduced.removeEventListener("change", preference);
      resize.disconnect();
      ambient.disconnect();
    };
  }, []);

  return (
    <svg
      ref={svg}
      className="route-line"
      aria-hidden="true"
      data-motion={animated ? "" : undefined}
      width={route.width}
      height={route.height}
      viewBox={`0 0 ${route.width || 1} ${route.height || 1}`}
    >
      <defs>
        <linearGradient id="route-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={route.height || 1}>
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--highlight)" />
        </linearGradient>
      </defs>
      <path className="route-pending" d={route.path} />
      <path className="route-lit" d={route.path} data-route-lit />
      <g className="route-courier" data-route-courier>
        <circle className="route-courier-halo" r="14" />
        <circle className="route-courier-dot" r="5" />
      </g>
      {animated && route.path && <RouteController svg={svg} path={route.path} />}
    </svg>
  );
}
