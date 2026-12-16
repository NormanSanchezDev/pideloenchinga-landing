"use client";

import { cancelFrame, frame, type FrameData } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

const transitionSeconds = 1.2;
const orbitSpeed = (2 * Math.PI) / 18;
const orbitRamp = 1.6;
const returnSpring = 12;
const returnDamping = 7;
const maxReturnSpeed = 1.6;
const farScale = 0.72;
const nearScale = 1.14;
const phoneLayer = 100;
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
      const phoneHalfWidth = phone.offsetWidth / 2;

      const anchors = products.map((element) => {
        const x = element.offsetLeft + element.offsetWidth / 2;
        const y = element.offsetTop + element.offsetHeight / 2;
        const rotation = (parseFloat(getComputedStyle(element).getPropertyValue("--product-rotation")) || 0) * Math.PI / 180;
        const bounds = halfExtents(element.offsetWidth, element.offsetHeight, rotation);
        const phoneAxisHalfWidth = halfExtents(element.offsetWidth, element.offsetHeight, rotation - tilt).x;
        const dx = x - centerX;
        const dy = y - centerY;
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;
        const radiusX = width * 0.345 + Math.abs(localX) * 0.08;
        const radiusY = Math.min(height * 0.17 + Math.abs(localY) * 0.14, height * 0.33 - bounds.y * 0.75);
        const trackOffset = localY * 0.12 - Math.max(0, bounds.y - height * 0.16) * 0.72;
        const phase = Math.atan2((localY - trackOffset) / radiusY, localX / radiusX);

        return { element, x, y, phase, bounds, phoneAxisHalfWidth, radiusX, radiusY, trackOffset };
      });

      return {
        width, height, centerX, centerY, cos, sin, safety, phoneHalfWidth, products: anchors,
      };
    };

    let geometry: ReturnType<typeof measure>;
    let nearPhone = false;
    let visible = true;
    let running = false;
    let progress = 0;
    let angle = 0;
    let angularVelocity = 0;

    const restorePositions = () => {
      for (const product of products) {
        product.style.removeProperty("transform");
        product.style.removeProperty("z-index");
        product.style.removeProperty("--orbit-recession");
        product.style.removeProperty("--orbit-blend");
      }
    };

    const reset = () => {
      running = false;
      progress = 0;
      angle = 0;
      angularVelocity = 0;
      cancelFrame(tick);
      restorePositions();
      art.removeAttribute("data-orbit-active");
    };

    const tick = ({ delta }: FrameData) => {
      if (!running) return;

      const seconds = Math.min(delta / 1000, 0.04);
      if (nearPhone) {
        angularVelocity += (orbitSpeed - angularVelocity) * (1 - Math.exp(-seconds * orbitRamp));
      } else {
        const acceleration = -angle * returnSpring - angularVelocity * returnDamping;
        angularVelocity = clamp(angularVelocity + acceleration * seconds, -maxReturnSpeed, maxReturnSpeed);
      }
      angle += angularVelocity * seconds;
      angle = Math.atan2(Math.sin(angle), Math.cos(angle));

      const aligned = Math.abs(angle) < 0.12 && Math.abs(angularVelocity) < 0.7;
      if (nearPhone || aligned) {
        progress = clamp(progress + (nearPhone ? seconds : -seconds) / transitionSeconds, 0, 1);
      }
      if (progress === 0) {
        reset();
        return;
      }

      const { width, height, centerX, centerY, cos, sin, safety, phoneHalfWidth, products: orbitProducts } = geometry;
      for (const [index, product] of orbitProducts.entries()) {
        const delay = index * 0.025;
        const blend = smooth(clamp((progress - delay) / (1 - delay), 0, 1));
        const phase = product.phase + angle;
        const depth = Math.sin(phase);
        const localX = Math.cos(phase) * product.radiusX;
        const localY = depth * product.radiusY + product.trackOffset;
        const x = centerX + localX * cos - localY * sin;
        const y = centerY + localX * sin + localY * cos;
        const perspective = farScale + (nearScale - farScale) * (depth + 1) / 2;
        const sideFit = Math.max(0, (Math.abs(localX) - phoneHalfWidth - safety) / product.phoneAxisHalfWidth);
        const sideBlend = smooth(clamp((Math.abs(depth) - 0.18) / 0.35, 0, 1));
        const sideScale = Math.min(sideFit, perspective);
        const trackScale = sideScale + (perspective - sideScale) * sideBlend;
        const layer = depth < 0 ? phoneLayer - 1 + Math.floor(depth * 98) : phoneLayer + 1 + Math.floor(depth * 98);

        const dx = (x - product.x) * blend;
        const dy = (y - product.y) * blend;
        const currentX = product.x + dx;
        const currentY = product.y + dy;
        const fitX = (Math.min(currentX, width - currentX) - safety * blend) / product.bounds.x;
        const fitY = (Math.min(currentY, height - currentY) - safety * blend) / product.bounds.y;
        const scale = Math.max(0, Math.min(fitX, fitY, 1 + (trackScale - 1) * blend));
        product.element.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
        product.element.style.zIndex = String(layer);
        product.element.style.setProperty("--orbit-recession", (Math.max(0, -depth) * blend).toFixed(3));
        product.element.style.setProperty("--orbit-blend", blend.toFixed(3));
      }
    };

    const approach = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !canOrbit.matches || !visible || document.hidden) return;

      nearPhone = true;
      if (running) return;

      geometry = measure();
      running = true;
      art.setAttribute("data-orbit-active", "");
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
