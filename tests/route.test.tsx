import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RouteController } from "@/components/landing/route-controller";
import { RouteLine } from "@/components/landing/route-line";
import { ScrollController } from "@/components/landing/scroll-controller";

const mock = vi.hoisted(() => ({
  reveal: vi.fn(),
  follow: vi.fn(),
  depart: undefined as (() => void) | undefined,
  update: undefined as (() => void) | undefined,
  kill: vi.fn(),
}));

vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("@gsap/react", async () => {
  const { useEffect } = await import("react");
  return { useGSAP: (callback: () => (() => void) | void) => useEffect(callback, [callback]) };
});
vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    fromTo: mock.reveal,
    matchMedia: () => ({ add: (_query: string, run: () => void) => run(), revert: vi.fn() }),
    quickTo: (target: { y: number }, _property: string, options: { onUpdate: () => void }) => (value: number) => {
      mock.follow(value);
      target.y = value;
      options.onUpdate();
    },
    delayedCall: (_seconds: number, run: () => void) => {
      mock.depart = run;
      return { kill: mock.kill };
    },
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: (options: { onUpdate: () => void }) => {
      mock.update = options.onUpdate;
      return { kill: mock.kill };
    },
  },
}));

let resize: () => void;
let media: EventTarget & { matches: boolean };

beforeEach(() => {
  media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("routes through cards sharing a row in sequence and keeps the static path with reduced motion", () => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const { left = "100", top = "0", width = "800" } = (this as HTMLElement).dataset ?? {};
    return new DOMRect(Number(left), Number(top), Number(width), 200);
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200);
  const { container, unmount } = render(<main>
    <RouteLine />
    <div data-route-origin data-top="100" />
    <section data-route-cards>
      <article data-route-card data-top="400" data-left="100" data-width="300" />
      <article data-route-card data-top="400" data-left="500" data-width="300" />
    </section>
    <div data-route-end data-top="1000" />
  </main>);
  act(() => resize());
  const path = container.querySelector("[data-route-lit]")?.getAttribute("d");
  expect(path?.startsWith("M 480 300")).toBe(true);
  expect(path).toContain(" 150 466.7 C ");
  expect(path).toContain(" 550 533.3 C ");
  expect(path?.endsWith(" 400 1110")).toBe(true);
  expect(container.querySelector("svg")?.hasAttribute("data-motion")).toBe(true);
  act(() => {
    media.matches = true;
    media.dispatchEvent(new Event("change"));
  });
  expect(container.querySelector("svg")?.hasAttribute("data-motion")).toBe(false);
  expect(container.querySelector("[data-route-lit]")?.getAttribute("d")).toBe(path);
  unmount();
});

it("draws the route as the courier follows the reader and lights each stop", () => {
  const { container } = render(<main>
    <svg>
      <path data-route-lit />
      <g data-route-courier />
    </svg>
    <article data-route-card />
    <article data-route-card />
  </main>);
  const lit = container.querySelector("[data-route-lit]") as SVGPathElement;
  lit.getTotalLength = () => 2000;
  lit.getPointAtLength = (length) => ({ x: 0, y: length / 2 }) as DOMPoint;
  const svg = container.querySelector("svg")!;
  const [first, second] = container.querySelectorAll("article");
  const stops = [{ element: first, y: 200 }, { element: second, y: 300 }];
  const { unmount } = render(<RouteController svg={{ current: svg }} stops={stops} />);
  expect(svg.hasAttribute("data-ready")).toBe(true);
  expect(lit.style.strokeDashoffset).toBe("2000");
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(400);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(4000);
  mock.depart?.();
  expect(mock.follow).toHaveBeenLastCalledWith(260);
  expect(first.hasAttribute("data-route-reached")).toBe(true);
  expect(second.hasAttribute("data-route-reached")).toBe(false);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(400);
  mock.update?.();
  expect(mock.follow).toHaveBeenLastCalledWith(1000);
  expect(second.hasAttribute("data-route-reached")).toBe(true);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(4000);
  mock.update?.();
  expect(first.hasAttribute("data-route-reached")).toBe(true);
  expect(second.hasAttribute("data-route-reached")).toBe(false);
  unmount();
  expect(svg.hasAttribute("data-ready")).toBe(false);
  expect(first.hasAttribute("data-route-reached")).toBe(false);
});

it("reveals each side from its own direction and drifts the photos", () => {
  const root = document.createElement("div");
  root.innerHTML = '<div data-reveal="left"></div><div data-reveal="right"></div><div data-reveal=""></div><div data-parallax><img></div>';
  render(<ScrollController scene="reveal" scope={{ current: root }} />);
  expect(mock.reveal.mock.calls.map((call) => call[1].x)).toEqual([-48, 48, 0, undefined]);
});
