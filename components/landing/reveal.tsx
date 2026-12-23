"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Fades in every `[data-reveal]` descendant the first time the group scrolls into view.
 *
 * Content stays visible without JavaScript and with reduced motion.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const root = scope.current;
      if (!root || root.getBoundingClientRect().top < window.innerHeight) return;
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 48,
        z: -120,
        rotationX: -35,
        transformPerspective: 900,
        transformOrigin: "50% 0%",
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform",
        scrollTrigger: { trigger: root, start: "top 85%", once: true },
      });
    });
    return () => media.revert();
  }, { scope });

  return <div ref={scope}>{children}</div>;
}
