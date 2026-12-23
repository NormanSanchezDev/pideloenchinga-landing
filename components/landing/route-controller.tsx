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

export function RouteController({ svg, stops }: {
  svg: RefObject<SVGSVGElement | null>;
  stops: { element: HTMLElement; y: number }[];
}) {
  const head = useRef<number | null>(null);

  useGSAP(() => {
    const root = svg.current;
    const lit = root?.querySelector<SVGPathElement>("[data-route-lit]");
    const courier = root?.querySelector<SVGGElement>("[data-route-courier]");
    const main = root?.parentElement;
    if (!root || !lit || !courier || !main) return;

    const total = lit.getTotalLength();
    const pointAt = (length: number) => lit.getPointAtLength(length);
    const firstTime = head.current === null;
    const position = { y: head.current ?? pointAt(0).y };
    lit.style.strokeDasharray = `${total}`;

    const draw = () => {
      const previousY = head.current ?? position.y;
      head.current = position.y;
      const length = lengthAtY(pointAt, total, position.y);
      const point = pointAt(length);
      lit.style.strokeDashoffset = `${total - length}`;
      courier.setAttribute("transform", `translate(${point.x} ${point.y})`);
      for (const { element, y } of stops) {
        if (position.y < y) element.removeAttribute("data-route-reached");
        else if (previousY < y || !element.hasAttribute("data-route-card")) element.setAttribute("data-route-reached", "");
      }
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
  }, { scope: svg, dependencies: [stops], revertOnUpdate: true });

  return null;
}
