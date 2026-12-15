"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ScrollController({ scene, scope }: {
  scene: "hero" | "categories" | "experience";
  scope: RefObject<HTMLDivElement | null>;
}) {
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia();

    if (scene === "experience") {
      media.add("(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)", () => {
        const panels = root.querySelectorAll("[data-experience-panel]");
        const steps = root.querySelectorAll("[data-experience-step]");
        root.dataset.storyReady = "";
        steps.forEach((step, index) => {
          if (index === 0 || !panels[index]) return;
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: step, start: "top 73%", end: "top 52%", scrub: 0.45 },
            defaults: { ease: "none" },
          });
          timeline.fromTo(panels[index], { opacity: 0, y: 14 }, {
            opacity: 1,
            y: 0,
          });
          timeline.fromTo(step.firstElementChild, { y: 12 }, { y: 0 }, 0);
        });
        return () => { delete root.dataset.storyReady; };
      });
    } else {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((layer) => {
          const trigger = scene === "hero" ? root : layer.closest("article");
          gsap.fromTo(layer, { yPercent: Number(layer.dataset.drift) }, {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger,
              start: scene === "hero" ? "top top" : "top bottom",
              end: scene === "hero" ? "bottom top" : "top 52%",
              scrub: 0.5,
            },
          });
        });
      });

      if (scene === "hero") {
        media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
          const art = root.querySelector<HTMLElement>("[data-pointer-art]");
          if (!art) return;
          const moveX = gsap.quickTo(art, "x", { duration: 0.65, ease: "power2.out" });
          const moveY = gsap.quickTo(art, "y", { duration: 0.65, ease: "power2.out" });

          const move = (event: PointerEvent) => {
            const bounds = root.getBoundingClientRect();
            moveX((event.clientX - bounds.left - bounds.width / 2) / bounds.width * 16);
            moveY((event.clientY - bounds.top - bounds.height / 2) / bounds.height * 12);
          };
          const reset = () => { moveX(0); moveY(0); };

          root.addEventListener("pointermove", move);
          root.addEventListener("pointerleave", reset);
          return () => {
            root.removeEventListener("pointermove", move);
            root.removeEventListener("pointerleave", reset);
          };
        });
      }
    }

    return () => media.revert();
  }, { scope });

  return null;
}
