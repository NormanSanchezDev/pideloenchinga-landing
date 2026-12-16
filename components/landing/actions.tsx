"use client";

import { animate } from "motion/mini";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Action({ href, children, secondary = false, compact = false, id }: {
  href: string;
  id?: string;
  children: ReactNode;
  secondary?: boolean;
  compact?: boolean;
}) {
  const wave = useRef<HTMLSpanElement>(null);
  const animation = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => () => animation.current?.cancel(), []);

  return (
    <a
      className={cn("landing-action", secondary && "landing-action-secondary", compact && "landing-action-compact")}
      href={href}
      id={id}
      onClick={() => {
        if (!wave.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        animation.current?.cancel();
        animation.current = animate(wave.current, {
          opacity: [0, 0.85, 0],
          transform: [
            "rotateX(42deg) scale(0.08, 0.35)",
            "rotateX(27deg) scale(0.52, 0.85)",
            "rotateX(12deg) scale(1.45, 1.16)",
          ],
        }, { duration: 0.32, times: [0, 0.23, 1], ease: "easeOut" });
      }}
    >
      <span className="landing-action-effect" aria-hidden="true"><span ref={wave} /></span>
      <span className="landing-action-label">{children}</span>
    </a>
  );
}

export function DiscoverLink({ href, children }: { href: string; children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const target = link.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.65) return;
      target.setAttribute("data-discover-visible", "");
      observer.disconnect();
    }, { threshold: 0.65 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <a ref={link} href={href} className="hero-next"><span>{children}</span></a>;
}
