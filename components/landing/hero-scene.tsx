"use client";

import { cancelFrame, frame, type FrameData } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

const revolutionMs = 11000;
const transitionMs = 540;
const nearScale = 1.26;
const cameraDepthRange = 2 - 1 / nearScale;
const phoneLayer = 100;
const fullTurn = 2 * Math.PI;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function HeroScene({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const art = scope.current;
    const phone = art?.querySelector<HTMLElement>("[data-orbit-target]");
    if (!art || !phone) return;

    const products = Array.from(art.querySelectorAll<HTMLElement>("[data-orbit-product]"));
    const canOrbit = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    const measure = () => {
      const { width, height } = art.getBoundingClientRect();
      const centerX = phone.offsetLeft + phone.offsetWidth / 2;
      const centerY = phone.offsetTop + phone.offsetHeight / 2;
      const orbitY = centerY - height * 0.04;
      const productInsets = products.map((element) => {
        const image = element.querySelector("picture");
        const transform = image ? getComputedStyle(image).transform : "none";
        const values = transform === "none" ? [1, 0, 0, 1] : transform.slice(transform.indexOf("(") + 1, -1).split(",").map(Number);
        const [a = 1, b = 0, c = 0, d = 1] = values;
        return {
          halfWidth: (Math.abs(a) * element.offsetWidth + Math.abs(c) * element.offsetHeight) / 2,
          halfHeight: (Math.abs(b) * element.offsetWidth + Math.abs(d) * element.offsetHeight) / 2,
        };
      });
      const widestProduct = Math.max(...productInsets.map(({ halfWidth }) => halfWidth));
      const tallestProduct = Math.max(...productInsets.map(({ halfHeight }) => halfHeight));
      const safety = Math.max(4, Math.min(width, height) * 0.035);
      const horizontalRoom = Math.min(centerX, width - centerX) - safety;
      const verticalRoom = Math.min(orbitY, height - orbitY) - safety;
      const radiusX = Math.max(1, Math.min(width * 0.55, Math.max(0, horizontalRoom / nearScale - widestProduct)));
      const radiusY = Math.max(1, Math.min(height * 0.21, Math.max(0, verticalRoom / nearScale - tallestProduct)));

      const anchors = products.map((element) => {
        const x = element.offsetLeft + element.offsetWidth / 2;
        const y = element.offsetTop + element.offsetHeight / 2;
        const phase = Math.atan2((y - centerY) / radiusY, (x - centerX) / (width * 0.55));

        return { element, x, y, phase };
      });
      anchors.sort((a, b) => a.phase - b.phase);
      const separation = fullTurn / anchors.length;
      // Keep the resting order and spread the products evenly once in orbit.
      const phaseOffset = anchors.reduce((sum, item, index) => sum + item.phase - index * separation, 0) / anchors.length;

      return {
        centerX, orbitY, radiusX, radiusY,
        products: anchors.map((item, index) => ({ ...item, orbitPhase: phaseOffset + index * separation })),
      };
    };

    let geometry: ReturnType<typeof measure>;
    let nearPhone = false;
    let visible = true;
    let running = false;
    let progress = 0;
    let angle = 0;

    const reset = () => {
      running = false;
      progress = 0;
      angle = 0;
      cancelFrame(tick);
      for (const product of products) {
        product.style.removeProperty("transform");
        product.style.removeProperty("z-index");
        product.style.removeProperty("--orbit-recession");
        product.style.removeProperty("--orbit-blend");
      }
    };

    function tick({ delta }: FrameData) {
      if (!running) return;

      progress = clamp(progress + (nearPhone ? delta : -delta) / transitionMs, 0, 1);
      if (progress === 0) {
        reset();
        return;
      }

      angle = (angle + delta / revolutionMs * fullTurn) % fullTurn;
      const blend = progress * progress * (3 - 2 * progress);

      const { centerX, orbitY, radiusX, radiusY, products } = geometry;
      for (const product of products) {
        const phase = product.orbitPhase + angle;
        const depth = (1 + Math.sin(phase)) / 2;
        const scale = 1 / (2 - cameraDepthRange * depth);
        const x = centerX + Math.cos(phase) * radiusX * scale;
        const y = orbitY + (2 * depth - 1) * radiusY * scale;
        const dx = (x - product.x) * blend;
        const dy = (y - product.y) * blend;
        const restingDepth = (1 + Math.sin(product.phase)) / 2;
        const layerDepth = restingDepth + (depth - restingDepth) * blend;
        const layer = Math.floor(layerDepth * 2 * (phoneLayer - 1)) + (layerDepth < 0.5 ? 1 : 2);

        product.element.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + (scale - 1) * blend})`;
        product.element.style.zIndex = String(layer);
        product.element.style.setProperty("--orbit-recession", ((1 - depth) * blend).toFixed(3));
        product.element.style.setProperty("--orbit-blend", blend.toFixed(3));
      }
    }

    const approach = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !canOrbit.matches || !visible || document.hidden) return;

      nearPhone = true;
      if (running) return;

      geometry = measure();
      running = true;
      frame.update(tick, true);
    };

    const leave = () => { nearPhone = false; };
    const stop = () => {
      leave();
      reset();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      art.toggleAttribute("data-orbit-offscreen", !visible);
      if (!visible) stop();
    });
    const resize = new ResizeObserver(() => {
      if (running) geometry = measure();
    });

    visibility.observe(art);
    resize.observe(art);
    phone.addEventListener("pointerenter", approach);
    phone.addEventListener("pointermove", approach);
    phone.addEventListener("pointerleave", leave);
    phone.addEventListener("pointercancel", leave);
    canOrbit.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);

    return () => {
      stop();
      visibility.disconnect();
      resize.disconnect();
      art.removeAttribute("data-orbit-offscreen");
      phone.removeEventListener("pointerenter", approach);
      phone.removeEventListener("pointermove", approach);
      phone.removeEventListener("pointerleave", leave);
      phone.removeEventListener("pointercancel", leave);
      canOrbit.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, []);

  return <div ref={scope} className="hero-scene">{children}</div>;
}
