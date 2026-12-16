"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { duration } from "@/lib/motion";
import { lengthAtY } from "@/lib/route-path";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const focusLine = 0.65;
const departureDelay = 1.4;

export function RouteController({ svg, path }: { svg: RefObject<SVGSVGElement | null>; path: string }) {
  const head = useRef<number | null>(null);

  useGSAP(() => {
    const root = svg.current;
    const lit = root?.querySelector<SVGPathElement>("[data-route-lit]");
    const courier = root?.querySelector<SVGGElement>("[data-route-courier]");
    const main = root?.parentElement;
    if (!root || !lit || !courier || !main || !path) return;

    const total = lit.getTotalLength();
    const pointAt = (length: number) => lit.getPointAtLength(length);
    const mainTop = main.getBoundingClientRect().top;
    const stops = Array.from(main.querySelectorAll<HTMLElement>("[data-route-stop], [data-route-end]"), (element) => ({
      element,
      top: element.getBoundingClientRect().top - mainTop,
    }));
    const firstTime = head.current === null;
    const position = { y: head.current ?? pointAt(0).y };
    lit.style.strokeDasharray = `${total}`;

    const draw = () => {
      head.current = position.y;
      const length = lengthAtY(pointAt, total, position.y);
      const point = pointAt(length);
      lit.style.strokeDashoffset = `${total - length}`;
      courier.setAttribute("transform", `translate(${point.x} ${point.y})`);
      for (const { element, top } of stops) element.toggleAttribute("data-route-reached", point.y >= top);
    };
    const target = () => {
      const scrolledOut = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      return scrolledOut ? pointAt(total).y : window.innerHeight * focusLine - main.getBoundingClientRect().top;
    };

    draw();
    root.setAttribute("data-ready", "");
    const follow = gsap.quickTo(position, "y", { duration: duration.slow, ease: "power3.out", onUpdate: draw });
    const travel = () => { follow(target()); };
    let trigger: ScrollTrigger | undefined;
    const departure = gsap.delayedCall(firstTime ? departureDelay : 0, () => {
      travel();
      trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: travel, onRefresh: travel });
    });

    return () => {
      departure.kill();
      trigger?.kill();
      root.removeAttribute("data-ready");
      for (const { element } of stops) element.removeAttribute("data-route-reached");
    };
  }, { dependencies: [path], revertOnUpdate: true });

  return null;
}
