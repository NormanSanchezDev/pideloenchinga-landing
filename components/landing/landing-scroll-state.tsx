"use client";

import { animate } from "motion/mini";
import { useLayoutEffect } from "react";

const transition = { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const };

export function LandingScrollState() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector(".site-header");
    const menu = header?.querySelector<HTMLDetailsElement>(".mobile-menu");
    const desktopNav = header?.querySelector(".desktop-nav");
    const home = header?.querySelector<HTMLAnchorElement>(".site-home");
    const action = header?.querySelector(".site-nav-actions .landing-action");
    const glass = header?.querySelector(".site-nav-glass");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const anchors = [home, action, glass].filter((element) => element !== null && element !== undefined);
    let animations: Array<{ cancel(): void }> = [];
    let compact: boolean | undefined;

    function cancelAnimations() {
      for (const animation of animations) animation.cancel();
      animations = [];
    }

    const update = () => {
      const nextCompact = window.scrollY > 24;
      if (nextCompact === compact) return;

      const previous = compact === undefined || reducedMotion.matches
        ? []
        : anchors.map((element) => element.getBoundingClientRect());
      cancelAnimations();
      compact = nextCompact;
      const focused = document.activeElement;
      if (compact && (menu?.contains(focused) || desktopNav?.contains(focused))) {
        home?.focus({ preventScroll: true });
      }
      if (compact && menu) menu.open = false;
      root.toggleAttribute("data-landing-scrolled", compact);

      previous.forEach((before, index) => {
        const element = anchors[index];
        const after = element.getBoundingClientRect();
        if (after.width === 0) return;
        const transform = element === glass
          ? `scaleX(${before.width / after.width})`
          : `translateX(${before.left - after.left}px)`;
        animations.push(animate(element, { transform: [transform, "none"] }, transition));
      });
      if (previous.length && !compact) {
        for (const control of [desktopNav, menu]) {
          if (control) animations.push(animate(control, { opacity: [0, 1] }, transition));
        }
      }
    };

    update();
    reducedMotion.addEventListener("change", cancelAnimations);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pageshow", update);
    return () => {
      cancelAnimations();
      reducedMotion.removeEventListener("change", cancelAnimations);
      window.removeEventListener("scroll", update);
      window.removeEventListener("pageshow", update);
      root.removeAttribute("data-landing-scrolled");
    };
  }, []);

  return null;
}
