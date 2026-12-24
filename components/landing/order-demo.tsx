"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowRight, Check, MapPin, MousePointer2, Search } from "lucide-react";
import { Product } from "@/components/landing/visuals";
import type { LandingMessages } from "@/lib/localizable";

const tickMs = 120;
const loopTicks = 84;
/** Frame shown without JavaScript and with reduced motion: everything filled in, nothing covering it. */
const restingTick = 67;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const results = ["hamburguesa", "bebida", "herramientas"];

/**
 * Frame of the ordering story, read from one shared clock so both cards stay in sequence.
 *
 * Returns `null` while the card is off screen or motion is not wanted.
 */
function useDemoTick(element: RefObject<HTMLElement | null>) {
  const [tick, setTick] = useState<number | null>(null);

  useEffect(() => {
    const target = element.current;
    if (!target || typeof IntersectionObserver === "undefined" || window.matchMedia(reducedMotionQuery).matches) return;
    let timer: number | undefined;
    const update = () => setTick(Math.floor(performance.now() / tickMs) % loopTicks);
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry?.isIntersecting) return setTick(null);
      update();
      timer = window.setInterval(update, tickMs);
    });
    observer.observe(target);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [element]);

  return tick;
}

const typed = (text: string, tick: number, start: number) => text.slice(0, Math.max(0, tick - start));

function SearchStory({ copy, frame }: { copy: LandingMessages; frame: number }) {
  const { browse, order } = copy.phone;
  const query = typed(order.burger, frame, 2);
  return (
    <>
      <p className="mock-search" data-typing={frame < 15}>
        <Search aria-hidden="true" /> <span>{query || browse.search}</span>
      </p>
      <p className="mock-chips">
        <span>{copy.categories.items.comida.title}</span>
        <span>{copy.categories.items.bebidas.title}</span>
        <span>{browse.more}</span>
      </p>
      <div className="step-tiles">
        {results.map((name, index) => (
          <span
            key={name}
            data-shown={frame >= 14 + index * 2}
            data-selected={(index === 0 && frame >= 23) || (index === 1 && frame >= 31)}
          >
            <Product name={name} />
            <Check aria-hidden="true" />
          </span>
        ))}
      </div>
      <MousePointer2 className="demo-cursor" data-at={frame < 20 || frame >= 34 ? "away" : frame < 27 ? "first" : "second"} data-click={frame === 22 || frame === 30} aria-hidden="true" />
    </>
  );
}

function CheckoutStory({ copy, frame }: { copy: LandingMessages; frame: number }) {
  const { order } = copy.phone;
  const address = typed(order.sampleAddress, frame, 40);
  return (
    <>
      <p className="mock-line" data-shown={frame >= 33}><Product name="hamburguesa" /><span>{order.burger}</span><Check aria-hidden="true" /></p>
      <p className="mock-line" data-shown={frame >= 36}><Product name="bebida" /><span>{order.drink}</span><Check aria-hidden="true" /></p>
      <p className="step-address" data-typing={frame >= 40 && frame < 63}><MapPin aria-hidden="true" /> <span>{address || order.address}</span></p>
      <p className="mock-button" data-pressed={frame === 68 || frame === 69}>{order.confirm} <ArrowRight aria-hidden="true" /></p>
      <p className="demo-done" data-shown={frame >= 71}>
        <span><Check aria-hidden="true" /></span>
        {order.confirmed}
      </p>
      <MousePointer2 className="demo-cursor" data-at={frame < 64 || frame >= 71 ? "away" : "confirm"} data-click={frame === 68} aria-hidden="true" />
    </>
  );
}

/**
 * Looping card that acts out searching and picking products, then confirming the order.
 */
export function OrderDemo({ step, copy }: { step: "explora" | "pedido"; copy: LandingMessages }) {
  const element = useRef<HTMLDivElement>(null);
  const tick = useDemoTick(element);
  const Story = step === "explora" ? SearchStory : CheckoutStory;

  return (
    <div ref={element} className="step-visual" data-step={step} data-playing={tick !== null} role="img" aria-label={copy.phone.label}>
      <Story copy={copy} frame={tick ?? restingTick} />
    </div>
  );
}
