import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { HeroScene } from "@/components/landing/hero-scene";
import { playHeroBurst } from "@/components/landing/hero-burst";
import { LandingScrollState } from "@/components/landing/landing-scroll-state";
import { ScrollController } from "@/components/landing/scroll-controller";
import { ScrollEffects } from "@/components/landing/scroll-effects";
import { MenuOpenIcon } from "@/components/landing/menu-open-icon";

const mock = vi.hoisted(() => ({
  tick: undefined as ((frame: { delta: number }) => void) | undefined,
  gsapCleanup: [] as Array<() => void>,
  onScroll: undefined as ((trigger: { scroll: () => number }) => void) | undefined,
  triggers: 0,
  animate: vi.fn(() => ({ cancel: vi.fn() })),
  drift: vi.fn(),
  renderBurst: vi.fn(),
  disposeBurst: vi.fn(),
}));

vi.mock("three", async (load) => ({
  ...(await load<typeof import("three")>()),
  WebGLRenderer: class {
    setClearColor() {}
    setPixelRatio() {}
    setSize() {}
    clear() {}
    render = mock.renderBurst;
    dispose = mock.disposeBurst;
  },
}));
vi.mock("motion/mini", () => ({ animate: mock.animate }));
vi.mock("motion/react", async (load) => ({
  ...(await load<typeof import("motion/react")>()),
  frame: { update: (tick: typeof mock.tick) => { mock.tick = tick; } },
  cancelFrame: () => { mock.tick = undefined; },
}));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("@gsap/react", async () => {
  const { useEffect } = await import("react");
  return { useGSAP: (callback: () => void) => useEffect(callback, [callback]) };
});
vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    fromTo: mock.drift,
    matchMedia: () => ({
      add: (_query: string, run: () => (() => void) | void) => {
        const cleanup = run();
        if (cleanup) mock.gsapCleanup.push(cleanup);
      },
      revert: () => mock.gsapCleanup.splice(0).forEach((cleanup) => cleanup()),
    }),
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: (options: { onUpdate?: typeof mock.onScroll }) => {
      if (options.onUpdate) mock.onScroll = options.onUpdate;
      const start = ++mock.triggers * 100;
      return { start, end: start + 40, scroll: () => 0 };
    },
  },
}));

const observers: Array<(visible: boolean) => void> = [];
let resize: () => void;
let media: EventTarget & { matches: boolean };

beforeEach(() => {
  media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: (entries: Array<{ isIntersecting: boolean }>) => void) {
      observers.push((isIntersecting) => callback([{ isIntersecting }]));
    }
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
  });
  mock.triggers = 0;
  vi.spyOn(window, "scrollY", "get").mockReturnValue(0);
});

afterEach(() => {
  cleanup();
  observers.length = 0;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("compacts, restores and transfers focus before hiding navigation", () => {
  const { getByText, unmount } = render(<>
    <header className="site-header">
      <div className="site-nav">
        <a className="site-home" href="#home">Home</a>
        <nav className="desktop-nav"><a href="#categories">Categories</a></nav>
        <details open className="mobile-menu"><summary>Menu</summary></details>
        <div className="site-nav-actions"><a className="landing-action" href="#order">Order</a></div>
      </div>
    </header>
    <LandingScrollState />
  </>);
  getByText("Categories").focus();
  vi.spyOn(window, "scrollY", "get").mockReturnValue(90);
  fireEvent.scroll(window);
  expect(document.documentElement.hasAttribute("data-landing-scrolled")).toBe(true);
  expect(document.activeElement).toBe(getByText("Home"));
  expect(getByText("Menu").closest("details")?.open).toBe(false);
  expect(mock.animate).toHaveBeenCalled();
  fireEvent.scroll(window);
  vi.spyOn(window, "scrollY", "get").mockReturnValue(0);
  fireEvent(window, new Event("pageshow"));
  expect(document.documentElement.hasAttribute("data-landing-scrolled")).toBe(false);
  media.matches = true;
  media.dispatchEvent(new Event("change"));
  vi.spyOn(window, "scrollY", "get").mockReturnValue(90);
  fireEvent.scroll(window);
  unmount();
  expect(document.documentElement.hasAttribute("data-landing-scrolled")).toBe(false);
});

it("runs the orbit only near the phone and clears frame styles on exit", () => {
  media.matches = true;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 400, 400));
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
  const { container } = render(<HeroScene>
    <div data-orbit-target />
    <div data-orbit-product />
    <div data-orbit-product />
  </HeroScene>);
  const phone = container.querySelector("[data-orbit-target]")!;
  const product = container.querySelector<HTMLElement>("[data-orbit-product]")!;
  const approach = (pointerType: string) => {
    const event = new Event("pointerenter");
    Object.defineProperty(event, "pointerType", { value: pointerType });
    fireEvent(phone, event);
  };
  approach("touch");
  expect(mock.tick).toBeUndefined();
  approach("mouse");
  approach("mouse");
  mock.tick?.({ delta: 16 });
  expect(Number(product.style.getPropertyValue("--orbit-blend"))).toBeLessThan(0.01);
  expect(product.style.getPropertyValue("--orbit-visibility")).toBe("");
  for (let i = 0; i < 100; i++) mock.tick?.({ delta: 16 });
  expect(product.style.transform).toContain("scale");
  expect(product.style.getPropertyValue("--orbit-blend")).toBe("1.000");
  resize();
  fireEvent(phone, new Event("pointerleave"));
  for (let i = 0; i < 500; i++) mock.tick?.({ delta: 16 });
  expect(product.style.transform).toBe("");
  approach("mouse");
  observers[0](false);
  expect(container.querySelector(".hero-scene")?.hasAttribute("data-orbit-offscreen")).toBe(true);
  expect(mock.tick).toBeUndefined();
  observers[0](true);
  approach("mouse");
  fireEvent(document, new Event("visibilitychange"));
  expect(mock.tick).toBeUndefined();
});

it("renders and releases the 3D burst and skips it without WebGL", () => {
  mock.renderBurst.mockClear();
  mock.disposeBurst.mockClear();
  const canvas = document.createElement("canvas");
  const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  expect(playHeroBurst(canvas)).toBeUndefined();

  const gradient = { addColorStop: vi.fn() };
  context.mockImplementation((type) => type === "webgl2"
    ? {} as WebGL2RenderingContext
    : { createRadialGradient: () => gradient, fillRect: vi.fn() } as unknown as CanvasRenderingContext2D);
  canvas.style.setProperty("--foreground", "white");
  canvas.style.setProperty("--primary", "red");
  canvas.style.setProperty("--highlight", "yellow");
  const stop = playHeroBurst(canvas);
  expect(canvas.hasAttribute("data-hero-burst-active")).toBe(true);
  resize();
  mock.tick?.({ delta: 16 });
  expect(mock.renderBurst).toHaveBeenCalledOnce();
  mock.tick?.({ delta: 3000 });
  expect(canvas.hasAttribute("data-hero-burst-active")).toBe(false);
  expect(mock.tick).toBeUndefined();
  stop?.();
  expect(mock.disposeBurst).toHaveBeenCalledOnce();
});

it("uses one story display when crossing each boundary in both directions", () => {
  const root = document.createElement("div");
  root.innerHTML = Array.from({ length: 4 }, () => "<div data-experience-step></div><div data-experience-panel></div>").join("");
  render(<ScrollController scene="experience" scope={{ current: root }} />);
  const panels = [...root.querySelectorAll("[data-experience-panel]")];
  for (const [position, current] of [[0, 0], [104, 0], [122, 1], [350, 3], [0, 0]]) {
    mock.onScroll?.({ scroll: () => position });
    expect(root.querySelectorAll("[data-active]")).toHaveLength(1);
    expect(panels[current].hasAttribute("data-active")).toBe(true);
  }
});

it("preserves the reader’s position when a story above the viewport changes height", () => {
  const root = document.createElement("div");
  vi.spyOn(root, "getBoundingClientRect").mockImplementation(() =>
    new DOMRect(0, -900, 500, root.hasAttribute("data-story-ready") ? 600 : 700),
  );
  const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  const { unmount } = render(<ScrollController scene="experience" scope={{ current: root }} />);
  expect(scrollBy).toHaveBeenLastCalledWith(0, -100);
  unmount();
  expect(scrollBy).toHaveBeenLastCalledWith(0, 100);
});

it("sets up the category drift and waits until effects are near the viewport", () => {
  const root = document.createElement("div");
  root.innerHTML = '<article><div data-drift="12"></div></article>';
  render(<ScrollController scene="categories" scope={{ current: root }} />);
  expect(mock.drift).toHaveBeenCalled();
  media.matches = true;
  const { container } = render(<ScrollEffects scene="experience"><p>Story</p></ScrollEffects>);
  expect(container.firstElementChild?.className).toBe("story-layout");
  act(() => observers[0](false));
  act(() => observers[0](true));
  fireEvent.load(window);
});

it("renders a decorative close icon", () => {
  const { container } = render(<MenuOpenIcon />);
  expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
});
