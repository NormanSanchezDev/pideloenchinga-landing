"use client";

import { cancelFrame, frame, type FrameData } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

const revolutionMs = 8000;
const transitionMs = 320;
const farScale = 0.64;
const nearScale = 1.22;
const phoneLayer = 100;
const fullTurn = 2 * Math.PI;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function halfExtents(width: number, height: number, rotation: number) {
  const cos = Math.abs(Math.cos(rotation));
  const sin = Math.abs(Math.sin(rotation));
  return { x: (width * cos + height * sin) / 2, y: (width * sin + height * cos) / 2 };
}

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
      const tilt = (parseFloat(getComputedStyle(art).getPropertyValue("--hero-phone-tilt")) || 0) * Math.PI / 180;
      const cos = Math.cos(tilt);
      const sin = Math.sin(tilt);
      const safety = Math.max(4, Math.min(width, height) * 0.035);
      const radiusX = width * 0.36;
      const radiusY = height * 0.19;
      const phoneHalfWidth = phone.offsetWidth / 2;

      const anchors = products.map((element) => {
        const x = element.offsetLeft + element.offsetWidth / 2;
        const y = element.offsetTop + element.offsetHeight / 2;
        const rotation = (parseFloat(getComputedStyle(element).getPropertyValue("--product-rotation")) || 0) * Math.PI / 180;
        const bounds = halfExtents(element.offsetWidth, element.offsetHeight, rotation);
        const phoneAxisHalfWidth = halfExtents(element.offsetWidth, element.offsetHeight, rotation - tilt).x;
        const dx = x - centerX;
        const dy = y - centerY;
        const phase = Math.atan2((-dx * sin + dy * cos) / radiusY, (dx * cos + dy * sin) / radiusX);

        return { element, x, y, phase, bounds, phoneAxisHalfWidth };
      });
      anchors.sort((a, b) => a.phase - b.phase);
      const separation = fullTurn / anchors.length;
      // Keep the resting order and spread the products evenly once in orbit.
      const phaseOffset = anchors.reduce((sum, item, index) => sum + item.phase - index * separation, 0) / anchors.length;

      return {
        width, height, centerX, centerY, radiusX, radiusY, cos, sin, safety, phoneHalfWidth,
        products: anchors.map((item, index) => ({ ...item, orbitPhase: phaseOffset + index * separation })),
      };
    };

    let geometry: ReturnType<typeof measure>;
    let nearPhone = false;
    let visible = true;
    let running = false;
    let progress = 0;
    let angle = 0;
    let inOrbit = false;

    const restorePositions = () => {
      for (const product of products) {
        product.style.removeProperty("transform");
        product.style.removeProperty("z-index");
        product.style.removeProperty("--orbit-recession");
      }
    };

    const reset = () => {
      running = false;
      progress = 0;
      angle = 0;
      inOrbit = false;
      cancelFrame(tick);
      restorePositions();
      for (const product of products) {
        product.style.removeProperty("--orbit-visibility");
      }
      art.removeAttribute("data-orbit-active");
    };

    const tick = ({ delta }: FrameData) => {
      if (!running) return;

      progress = clamp(progress + (nearPhone ? delta : -delta) / transitionMs, 0, 1);
      if (progress === 0) {
        reset();
        return;
      }

      const fade = smooth(Math.abs(2 * progress - 1));
      // Switch between the resting composition and the ellipse at zero opacity.
      const nextInOrbit = progress >= 0.5;
      if (nextInOrbit !== inOrbit) {
        inOrbit = nextInOrbit;
        art.toggleAttribute("data-orbit-active", inOrbit);
        if (!inOrbit) restorePositions();
      }
      for (const product of products) product.style.setProperty("--orbit-visibility", fade.toFixed(3));
      if (!inOrbit) return;

      angle = (angle + delta / revolutionMs * fullTurn) % fullTurn;
      const { width, height, centerX, centerY, radiusX, radiusY, cos, sin, safety, phoneHalfWidth, products: orbitProducts } = geometry;
      for (const product of orbitProducts) {
        const phase = product.orbitPhase + angle;
        const depth = Math.sin(phase);
        const localX = Math.cos(phase) * radiusX;
        const localY = depth * radiusY;
        const x = centerX + localX * cos - localY * sin;
        const y = centerY + localX * sin + localY * cos;
        const perspective = farScale + (nearScale - farScale) * (depth + 1) / 2;
        const fitX = (Math.min(x, width - x) - safety) / product.bounds.x;
        const fitY = (Math.min(y, height - y) - safety) / product.bounds.y;
        // At either layer crossing, the full image must clear the phone in its own local axes.
        const sideFit = Math.max(0, (Math.abs(localX) - phoneHalfWidth - safety) / product.phoneAxisHalfWidth);
        const sideBlend = smooth(clamp((Math.abs(depth) - 0.15) / 0.38, 0, 1));
        const sideScale = Math.min(sideFit, perspective);
        const scale = Math.max(0, Math.min(fitX, fitY, sideScale + (perspective - sideScale) * sideBlend));
        const layer = depth < 0 ? phoneLayer - 1 + Math.floor(depth * 98) : phoneLayer + 1 + Math.floor(depth * 98);

        product.element.style.transform = `translate(${x - product.x}px, ${y - product.y}px) scale(${scale})`;
        product.element.style.zIndex = String(layer);
        product.element.style.setProperty("--orbit-recession", Math.max(0, -depth).toFixed(3));
      }
    };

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
