"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { buildRoutePath, type Point } from "@/lib/route-path";

const RouteController = dynamic(
  () => import("./route-controller").then((module) => module.RouteController),
  { ssr: false },
);

type RouteStop = { element: HTMLElement; y: number };
type Route = { path: string; width: number; height: number; stops: RouteStop[] };
const emptyRoute: Route = { path: "", width: 0, height: 0, stops: [] };

function measureCardRows(group: HTMLElement) {
  const rows: { top: number; cards: { element: HTMLElement; x: number; height: number }[] }[] = [];
  for (const element of group.querySelectorAll<HTMLElement>("[data-route-card]")) {
    const rect = element.getBoundingClientRect();
    // A pulse scales around the center. Recover the layout top from that stable center.
    const height = element.offsetHeight;
    const top = rect.top + (rect.height - height) / 2;
    const card = { element, x: rect.left + rect.width / 2, height };
    const row = rows.at(-1);
    if (row && Math.abs(row.top - top) < 1) row.cards.push(card);
    else rows.push({ top, cards: [card] });
  }
  return rows;
}

function measureRoute(main: HTMLElement): Route {
  const bounds = main.getBoundingClientRect();
  const points: Point[] = [];
  const stops: RouteStop[] = [];
  const origin = main.querySelector("[data-route-origin]")?.getBoundingClientRect();
  if (origin) points.push({ x: origin.left + origin.width * 0.6 - bounds.left, y: origin.bottom - bounds.top });

  for (const group of main.querySelectorAll<HTMLElement>("[data-route-cards], [data-route-lane]")) {
    if (group.hasAttribute("data-route-lane")) {
      const shell = group.querySelector(".page-shell")?.getBoundingClientRect();
      if (shell) {
        const x = (shell.left - bounds.left) / 2;
        points.push({ x, y: shell.top - bounds.top }, { x, y: shell.bottom - bounds.top });
      }
      continue;
    }

    const rows = measureCardRows(group);
    const bypass = group.querySelector("[data-route-bypass]")?.getBoundingClientRect();
    if (bypass && rows[0] && bypass.bottom <= rows[0].top) {
      const x = (bypass.left - bounds.left) / 2;
      points.push({ x, y: bypass.top - bounds.top }, { x, y: bypass.bottom - bounds.top });
    }

    for (const { top, cards } of rows) {
      // Stagger the points down a shared row so each card has its own arrival.
      cards.forEach(({ element, x, height }, index) => {
        const y = top - bounds.top + height * (index + 1) / (cards.length + 1);
        points.push({ x: x - bounds.left, y });
        stops.push({ element, y });
      });
    }
  }

  const end = main.querySelector<HTMLElement>("[data-route-end]");
  if (end) {
    const rect = end.getBoundingClientRect();
    const y = rect.top - bounds.top + rect.height * 0.55;
    points.push({ x: rect.left + rect.width / 2 - bounds.left, y });
    stops.push({ element: end, y });
  }

  return { path: buildRoutePath(points), width: bounds.width, height: bounds.height, stops };
}

/** Decorative delivery route from the hero phone through the cards to the mascot. */
export function RouteLine() {
  const svg = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState(emptyRoute);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const main = svg.current?.parentElement;
    if (!main || typeof ResizeObserver === "undefined") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setAnimated(!reduced.matches);
    preference();
    reduced.addEventListener("change", preference);

    const resize = new ResizeObserver(() => {
      const next = measureRoute(main);
      setRoute((current) => (
        current.path === next.path && current.width === next.width && current.height === next.height ? current : next
      ));
    });
    resize.observe(main);
    for (const target of main.querySelectorAll("[data-route-origin], [data-route-cards], [data-route-lane], [data-route-end]")) {
      resize.observe(target);
    }

    return () => {
      reduced.removeEventListener("change", preference);
      resize.disconnect();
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
      {animated && route.path && <RouteController svg={svg} stops={route.stops} />}
    </svg>
  );
}
