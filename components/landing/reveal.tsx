"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Slides up and fades in each `[data-reveal]` descendant as it enters the viewport.
 *
 * Only elements that start below the fold are hidden. Content stays visible without JavaScript
 * and with reduced motion.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const below = Array.from(scope.current?.querySelectorAll("[data-reveal]") ?? [])
        .filter((element) => element.getBoundingClientRect().top >= window.innerHeight);
      if (!below.length) return;
      gsap.set(below, { opacity: 0, y: 24 });
      ScrollTrigger.batch(below, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.08,
          overwrite: true,
          clearProps: "opacity,transform",
        }),
      });
    });
    return () => media.revert();
  }, { scope });

  return <div ref={scope}>{children}</div>;
}
