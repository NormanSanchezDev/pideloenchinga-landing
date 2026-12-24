"use client";

import { useEffect } from "react";
import { stackChangeEvent } from "@/lib/on-screen";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
/** Time a page turn takes, and the silence that ends a trackpad's momentum. */
const turnMs = 700;
const quietMs = 180;
/** Smallest step that can start a new swipe, and the step of one mouse wheel notch. */
const swipeDelta = 12;
const notchDelta = 100;

/**
 * Turns the landing sections into full screens that slide over each other.
 *
 * Each section sticks once its bottom reaches the viewport, so tall ones can still be read in full.
 * Snapping is mandatory only while every section fits on screen, and then one wheel gesture turns
 * exactly one screen, because native snapping bounces short wheel steps back. Momentum only decays,
 * so a step that grows again, or a full wheel notch, counts as a new gesture without waiting for silence. Sticky sections cannot be reached
 * with native anchors, so in-page links and hash changes jump to the marker that precedes each one.
 * A section fully hidden by a later one is marked `data-covered`, which pauses its motion, and
 * moving focus into it scrolls it back. Nothing changes with reduced motion.
 */
export function ScreenStack() {
  useEffect(() => {
    const root = document.documentElement;
    const screens = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    if (typeof ResizeObserver === "undefined" || window.matchMedia(reducedMotionQuery).matches || !screens.length) return;

    const cover = () => {
      let covered = false;
      let changed = false;
      for (let index = screens.length - 1; index >= 0; index -= 1) {
        const screen = screens[index];
        if (screen.hasAttribute("data-covered") !== covered) {
          screen.toggleAttribute("data-covered", covered);
          changed = true;
        }
        const box = screen.getBoundingClientRect();
        covered ||= box.height > 0 && box.top <= 1 && box.bottom >= window.innerHeight - 1;
      }
      if (changed) document.dispatchEvent(new Event(stackChangeEvent));
    };

    const measure = () => {
      let fits = true;
      for (const screen of screens) {
        const overflow = screen.offsetHeight - window.innerHeight;
        if (overflow > 1) fits = false;
        screen.style.setProperty("--stack-top", `${Math.min(0, -overflow)}px`);
      }
      root.dataset.stack = fits ? "mandatory" : "proximity";
      cover();
    };

    const screenFor = (hash: string) => screens.find((screen) => `#${screen.id}` === hash);

    const scrollToScreen = (screen: HTMLElement, behavior: ScrollBehavior) => {
      const marker = screen.previousElementSibling ?? screen;
      window.scrollTo({ top: marker.getBoundingClientRect().top + window.scrollY, behavior });
    };

    let turnedAt = -turnMs;
    let wheeledAt = -quietMs;
    let turning = false;
    let wheeled = 0;
    const turn = (event: WheelEvent) => {
      if (root.dataset.stack !== "mandatory" || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if ((event.target as Element).closest?.('[role="dialog"], .route-map') || document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      const now = performance.now();
      const size = Math.abs(event.deltaY);
      const again = (size >= swipeDelta && size > wheeled * 1.5) || (size >= notchDelta && size >= wheeled);
      turning &&= now - turnedAt < turnMs || (now - wheeledAt < quietMs && !again);
      wheeledAt = now;
      wheeled = size;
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
      if (!link || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.getAttribute("href")!;
      const target = screenFor(hash);
      if (!target?.previousElementSibling) return;
      event.preventDefault();
      window.history.pushState(null, "", hash);
      scrollToScreen(target, "smooth");
      target.focus({ preventScroll: true });
    };

    const follow = () => {
      const target = screenFor(window.location.hash);
      if (target) scrollToScreen(target, "instant");
    };

    const reveal = (event: FocusEvent) => {
      const screen = (event.target as Element).closest?.<HTMLElement>("main > section[data-covered]");
      if (screen) scrollToScreen(screen, "instant");
    };

    const sizes = new ResizeObserver(measure);
    for (const screen of screens) {
      screen.tabIndex = -1;
      sizes.observe(screen);
    }
    measure();
    follow();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", cover, { passive: true });
    window.addEventListener("wheel", turn, { passive: false });
    window.addEventListener("hashchange", follow);
    document.addEventListener("click", jump);
    document.addEventListener("focusin", reveal);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", cover);
      window.removeEventListener("wheel", turn);
      window.removeEventListener("hashchange", follow);
      document.removeEventListener("click", jump);
      document.removeEventListener("focusin", reveal);
      for (const screen of screens) screen.removeAttribute("data-covered");
      delete root.dataset.stack;
    };
  }, []);

  return null;
}
