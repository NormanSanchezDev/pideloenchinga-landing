"use client";

import { animate } from "motion/mini";
import { useLayoutEffect, useRef } from "react";
import { duration, ease } from "@/lib/motion";

const wordmarkDelay = 0.4;
const burstDelay = 650;

export function HeroTitle({ start, end, brand }: { start: string; end: string; brand: string }) {
  const question = useRef<HTMLSpanElement>(null);
  const wordmark = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const title = question.current;
    const name = wordmark.current;
    const surface = canvas.current;
    if (!title || !name || !surface) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bounds = title.getBoundingClientRect();
    if (reduced.matches || bounds.bottom < 0 || bounds.top > window.innerHeight) return;

    let active = true;
    let stopBurst: (() => void) | undefined;
    const burstModule = import("./hero-burst").catch(() => null);
    name.style.opacity = "0";

    const animations = [
      animate(title, { transform: ["translateY(1.25rem)", "none"], opacity: [0.2, 1] }, {
        duration: duration.slow, ease: ease.arrive,
      }),
      animate(name, { transform: ["translateY(1rem)", "none"], opacity: [0, 1] }, {
        duration: duration.slow, delay: wordmarkDelay, ease: ease.arrive,
      }),
    ];
    const departure = window.setTimeout(async () => {
      const renderer = await burstModule;
      if (active) stopBurst = renderer?.playHeroBurst(surface);
    }, burstDelay);

    const finish = () => {
      active = false;
      window.clearTimeout(departure);
      for (const animation of animations) animation.cancel();
      name.style.removeProperty("opacity");
      stopBurst?.();
    };
    const preferenceChanged = () => { if (reduced.matches) finish(); };
    const visibilityChanged = () => { if (document.hidden) finish(); };
    reduced.addEventListener("change", preferenceChanged);
    document.addEventListener("visibilitychange", visibilityChanged);

    return () => {
      finish();
      reduced.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, []);

  const [first, last] = brand.split("En");

  return (
    <h1 id="hero-title">
      <span className="hero-question" ref={question}>{start}<br className="hero-break" /> {end}</span>
      <span className="hero-wordmark">
        <canvas className="hero-wordmark-burst" ref={canvas} aria-hidden="true" />
        <span className="hero-wordmark-text" ref={wordmark}>{last ? <>{first}<span className="hero-wordmark-accent">En</span>{last}</> : brand}</span>
      </span>
    </h1>
  );
}
