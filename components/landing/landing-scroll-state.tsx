"use client";

import { useEffect } from "react";

export function LandingScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector(".site-header");
    const menu = header?.querySelector<HTMLDetailsElement>(".mobile-menu");
    const desktopNav = header?.querySelector(".desktop-nav");
    const home = header?.querySelector<HTMLAnchorElement>(".site-home");
    let compact: boolean | undefined;

    const update = () => {
      const nextCompact = window.scrollY > 24;
      if (nextCompact === compact) return;

      compact = nextCompact;
      const focused = document.activeElement;
      if (compact && (menu?.contains(focused) || desktopNav?.contains(focused))) {
        home?.focus({ preventScroll: true });
      }
      if (compact && menu) menu.open = false;
      root.toggleAttribute("data-landing-scrolled", compact);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("pageshow", update);
      root.removeAttribute("data-landing-scrolled");
    };
  }, []);

  return null;
}
