"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ScrollController({ scene, scope }: {
  scene: "categories" | "experience";
  scope: RefObject<HTMLDivElement | null>;
}) {
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia();

    if (scene === "experience") {
      media.add("(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)", () => {
        const panels = root.querySelectorAll<HTMLElement>("[data-experience-panel]");
        const [, ...steps] = root.querySelectorAll<HTMLElement>("[data-experience-step]");
        const updateStoryLayout = (ready: boolean) => {
          const previousBottom = root.getBoundingClientRect().bottom;
          root.toggleAttribute("data-story-ready", ready);
          // Lazy initialization must not displace a section the visitor has already reached.
          if (previousBottom <= 0) {
            const displacement = root.getBoundingClientRect().bottom - previousBottom;
            if (displacement) window.scrollBy(0, displacement);
          }
        };
        updateStoryLayout(true);
        const transitions = steps.map((step) => ScrollTrigger.create({
          trigger: step, start: "top 73%", end: "top 52%",
        }));
        let active: HTMLElement | undefined;

        const render = (scrollTop: number) => {
          let index = 0;
          let opacity = 1;
          for (const transition of transitions) {
            if (scrollTop < transition.start) break;
            if (scrollTop < transition.end) {
              const progress = (scrollTop - transition.start) / (transition.end - transition.start);
              if (progress >= 0.5) index++;
              opacity = Math.abs(1 - 2 * progress);
              break;
            }
            index++;
          }
          const panel = panels[index];
          if (!panel) return;
          if (active !== panel) {
            active?.removeAttribute("data-active");
            panel.dataset.active = "";
            active = panel;
          }
          panel.style.opacity = String(opacity);
        };
        const story = ScrollTrigger.create({
          trigger: steps[0],
          start: "top 73%",
          endTrigger: steps.at(-1),
          end: "top 52%",
          onUpdate: (self) => render(self.scroll()),
          onRefresh: (self) => render(self.scroll()),
        });
        render(story.scroll());
        return () => {
          updateStoryLayout(false);
          for (const panel of panels) {
            panel.removeAttribute("data-active");
            panel.style.removeProperty("opacity");
          }
        };
      });
    } else {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((layer) => {
          gsap.fromTo(layer, { yPercent: Number(layer.dataset.drift) }, {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: layer.closest("article"),
              start: "top bottom",
              end: "top 52%",
              scrub: 0.5,
            },
          });
        });
      });
    }

    return () => media.revert();
  }, { scope });

  return null;
}
