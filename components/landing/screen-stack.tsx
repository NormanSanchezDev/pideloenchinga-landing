"use client";

import { useEffect } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
/** Time a page turn takes, and the silence that ends a trackpad's momentum. */
const turnMs = 700;
const quietMs = 180;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Turns the landing sections into full screens that slide over each other.
 *
 * Each section sticks once its bottom reaches the viewport, so tall ones can still be read in full.
 * Snapping is mandatory only while every section fits on screen, and then one wheel gesture turns
 * exactly one screen, because native snapping bounces short wheel steps back. Sticky sections cannot be reached
 * with native anchors, so in-page links jump to the marker that precedes each one. Nothing changes
 * with reduced motion.
 */
export function ScreenStack() {
  useEffect(() => {
    const root = document.documentElement;
    const screens = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    if (typeof ResizeObserver === "undefined" || window.matchMedia(reducedMotionQuery).matches || !screens.length) return;
    let frame = 0;

    const cover = () => {
      frame = 0;
      screens.forEach((screen, index) => {
        const next = screens[index + 1];
        const covered = next ? clamp(1 - next.getBoundingClientRect().top / window.innerHeight) : 0;
        screen.style.setProperty("--covered", covered.toFixed(3));
      });
    };
    const schedule = () => {
      frame ||= window.requestAnimationFrame(cover);
    };
    const measure = () => {
      let fits = true;
      for (const screen of screens) {
        const overflow = screen.offsetHeight - window.innerHeight;
        if (overflow > 1) fits = false;
        screen.style.setProperty("--stack-top", `${Math.min(0, -overflow)}px`);
      }
      root.dataset.stack = fits ? "mandatory" : "proximity";
      schedule();
    };

    let turnedAt = -turnMs;
    let wheeledAt = -quietMs;
    let turning = false;
    const turn = (event: WheelEvent) => {
      if (root.dataset.stack !== "mandatory" || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if ((event.target as Element).closest?.('[role="dialog"], .route-map')) return;
      event.preventDefault();
      const now = performance.now();
      turning &&= now - turnedAt < turnMs || now - wheeledAt < quietMs;
      wheeledAt = now;
      if (turning) return;
      const stops = screens.map((screen) => (screen.previousElementSibling ?? screen).getBoundingClientRect().top + window.scrollY);
      stops.push(root.scrollHeight - window.innerHeight);
      const next = event.deltaY > 0
        ? stops.find((stop) => stop > window.scrollY + 2)
        : [...stops].reverse().find((stop) => stop < window.scrollY - 2);
      if (next === undefined) return;
      turning = true;
      turnedAt = now;
      window.scrollTo({ top: Math.max(0, next), behavior: "smooth" });
    };

    const jump = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const hash = link.getAttribute("href")!;
      const target = screens.find((screen) => `#${screen.id}` === hash);
      const marker = target?.previousElementSibling;
      if (!target || !marker) return;
      event.preventDefault();
      window.history.pushState(null, "", hash);
      window.scrollTo({ top: marker.getBoundingClientRect().top + window.scrollY, behavior: "smooth" });
      target.focus({ preventScroll: true });
    };

    const sizes = new ResizeObserver(measure);
    for (const screen of screens) {
      screen.tabIndex = -1;
      sizes.observe(screen);
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("click", jump);
    window.addEventListener("wheel", turn, { passive: false });
    return () => {
      window.cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("click", jump);
      window.removeEventListener("wheel", turn);
      delete root.dataset.stack;
    };
  }, []);

  return null;
}
