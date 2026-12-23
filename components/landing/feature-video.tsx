"use client";

import { useEffect, useRef } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/**
 * Silent looping clip that only plays while on screen.
 *
 * The poster stays in place with reduced motion or when the browser blocks playback.
 */
export function FeatureVideo({ source, poster }: { source: string; poster: string }) {
  const element = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = element.current;
    if (!video || window.matchMedia(reducedMotionQuery).matches) return;
    video.muted = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={element} src={source} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />
  );
}
