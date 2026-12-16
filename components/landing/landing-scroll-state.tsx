"use client";

import { animate } from "motion/mini";
import { useLayoutEffect } from "react";
import { ease } from "@/lib/motion";

const transition = { duration: 0.45, ease: ease.arrive };

export function LandingScrollState() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector(".site-header");
    const menu = header?.querySelector<HTMLDetailsElement>(".mobile-menu");
    const desktopNav = header?.querySelector(".desktop-nav");
    const home = header?.querySelector<HTMLAnchorElement>(".site-home");
    const nav = header?.querySelector(".site-nav");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Array<{ cancel(): void }> = [];
    let compact: boolean | undefined;

    function cancelAnimations() {
      for (const animation of animations) animation.cancel();
      animations = [];
    }

    const update = () => {
      const nextCompact = window.scrollY > 24;
      if (nextCompact === compact) return;

      const shouldAnimate = compact !== undefined && !reducedMotion.matches;
      cancelAnimations();
      compact = nextCompact;
      const focused = document.activeElement;
      if (compact && (menu?.contains(focused) || desktopNav?.contains(focused))) {
        home?.focus({ preventScroll: true });
      }
      if (compact && menu) menu.open = false;
      root.toggleAttribute("data-landing-scrolled", compact);

      if (!shouldAnimate) return;
      if (compact && nav) {
        animations.push(animate(nav, { transform: ["scale(0.96)", "none"] }, transition));
      } else if (!compact) {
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
