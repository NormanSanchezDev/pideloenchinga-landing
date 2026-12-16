"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { duration } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Scene = "categories" | "experience" | "reveal";

const motionAllowed = "(prefers-reduced-motion: no-preference)";
const screenGap = 12;
const routeStep = 2;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function placePanel(panel: HTMLElement, offset: number) {
  panel.style.transform = `translateX(${offset * (100 + screenGap)}%)`;
}

function tellStory(root: HTMLElement) {
  const panels = root.querySelectorAll<HTMLElement>("[data-experience-panel]");
  const [, ...steps] = root.querySelectorAll<HTMLElement>("[data-experience-step]");
  const updateStoryLayout = (ready: boolean) => {
    const previousBottom = root.getBoundingClientRect().bottom;
    root.toggleAttribute("data-story-ready", ready);
    if (previousBottom <= 0) {
      const displacement = root.getBoundingClientRect().bottom - previousBottom;
      if (displacement) window.scrollBy(0, displacement);
    }
  };
  updateStoryLayout(true);
  const transitions = steps.map((step) => ScrollTrigger.create({
    trigger: step, start: "top 73%", end: "top 52%",
  }));

  const render = (scrollTop: number) => {
    let index = 0;
    let progress = 0;
    for (const transition of transitions) {
      if (scrollTop < transition.start) break;
      if (scrollTop < transition.end) {
        progress = (scrollTop - transition.start) / (transition.end - transition.start);
        break;
      }
      index++;
    }
    const dominant = progress >= 0.5 ? index + 1 : index;
    panels.forEach((panel, position) => {
      const leaving = position === index;
      const arriving = progress > 0 && position === index + 1;
      panel.toggleAttribute("data-active", position === dominant);
      panel.toggleAttribute("data-visible", leaving || arriving);
      if (leaving) placePanel(panel, -smooth(progress));
      if (arriving) placePanel(panel, 1 - smooth(progress));
    });

    const from = transitions[routeStep - 1];
    const to = transitions[routeStep];
    if (from && to) {
      root.style.setProperty("--route-progress", clamp((scrollTop - from.start) / (to.start - from.start)).toFixed(3));
    }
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
    root.style.removeProperty("--route-progress");
    for (const panel of panels) {
      panel.removeAttribute("data-active");
      panel.removeAttribute("data-visible");
      panel.style.removeProperty("transform");
    }
  };
}

function deliverProducts(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-drift]").forEach((layer, index) => {
    const drift = Number(layer.dataset.drift);
    gsap.fromTo(layer, { yPercent: drift * 2.4, rotation: index % 2 ? 7 : -7, scale: 0.92 }, {
      yPercent: 0,
      rotation: 0,
      scale: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: layer.closest("article"),
        start: `top ${100 - (index % 3) * 5}%`,
        end: "top 45%",
        scrub: 1.2,
      },
    });
  });
}

function revealSection(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
    const side = element.dataset.reveal;
    const x = side === "left" ? -48 : side === "right" ? 48 : 0;
    gsap.fromTo(element, { x, y: 40, opacity: 0 }, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: duration.slow,
      ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 86%", once: true },
    });
  });
  root.querySelectorAll<HTMLElement>("[data-parallax] img").forEach((image) => {
    gsap.fromTo(image, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5,
      scale: 1.12,
      ease: "none",
      scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: 1.2 },
    });
  });
}

export function ScrollController({ scene, scope }: {
  scene: Scene;
  scope: RefObject<HTMLDivElement | null>;
}) {
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia();

    if (scene === "experience") {
      media.add(`(min-width: 64rem) and (min-height: 40rem) and ${motionAllowed}`, () => tellStory(root));
    } else {
      const play = scene === "categories" ? deliverProducts : revealSection;
      media.add(motionAllowed, () => play(root));
    }

    return () => media.revert();
  }, { scope });

  return null;
}
