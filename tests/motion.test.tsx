import { readFileSync } from "node:fs";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Scene, OrthographicCamera } from "three/webgpu";
import { Reveal } from "@/components/landing/reveal";
import { SceneCanvas } from "@/components/landing/scene-canvas";
import { mountAmbient } from "@/lib/scenes/ambient";
import { mountBackdrop } from "@/lib/scenes/backdrop";
import { createShards, mountFox } from "@/lib/scenes/fox";
import { createStage } from "@/lib/scenes/stage";

const gpu = vi.hoisted(() => ({
  init: vi.fn(),
  render: vi.fn(),
  loop: vi.fn(),
  dispose: vi.fn(),
  set: vi.fn(),
  to: vi.fn(),
  batch: vi.fn(),
  motion: true,
}));

vi.mock("three/webgpu", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three/webgpu")>()),
  WebGPURenderer: class {
    domElement = document.createElement("canvas");
    init = gpu.init;
    render = gpu.render;
    setAnimationLoop = gpu.loop;
    dispose = gpu.dispose;
    setClearColor() {}
    setPixelRatio() {}
    setSize() {}
  },
}));
vi.mock("@gsap/react", async () => {
  const { useEffect } = await import("react");
  return { useGSAP: (callback: () => (() => void) | void) => useEffect(callback, [callback]) };
});
vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    set: gpu.set,
    to: gpu.to,
    matchMedia: () => ({
      add: (_query: string, run: () => void) => { if (gpu.motion) run(); },
      revert: vi.fn(),
    }),
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { batch: gpu.batch } }));

const fox = readFileSync("public/brand/fox.svg", "utf8");
type Intersect = (entries: Array<{ isIntersecting: boolean }>) => void;
let observers: Array<{ callback: Intersect; disconnect: ReturnType<typeof vi.fn> }>;
let media: EventTarget & { matches: boolean };

function intersect(index: number, isIntersecting = true) {
  observers[index].callback([{ isIntersecting }]);
}

beforeEach(() => {
  observers = [];
  media = Object.assign(new EventTarget(), { matches: false });
  gpu.motion = true;
  gpu.init.mockReset().mockResolvedValue(undefined);
  gpu.render.mockReset();
  gpu.loop.mockReset();
  gpu.dispose.mockReset();
  gpu.set.mockReset();
  gpu.to.mockReset();
  gpu.batch.mockReset();
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => fox }));
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: () => void) {}
    observe() { this.callback(); }
    disconnect() {}
  });
  vi.stubGlobal("IntersectionObserver", class {
    disconnect = vi.fn();
    constructor(private callback: Intersect) {}
    observe() { observers.push({ callback: this.callback, disconnect: this.disconnect }); }
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("GPU scenes", () => {
  it("renders only while visible and releases the canvas", async () => {
    const host = document.createElement("div");
    const stage = await createStage(host, new Scene(), new OrthographicCamera());
    const frame = vi.fn();
    stage.start(frame);
    intersect(0);
    const render = gpu.loop.mock.calls[0][0] as (time: number) => void;
    render(1000);
    render(1016);
    render(9000);
    expect(frame.mock.calls.map((call) => Number(call[0].toFixed(3)))).toEqual([0, 0.016, 0.066]);
    intersect(0, false);
    expect(gpu.loop).toHaveBeenLastCalledWith(null);
    stage.dispose();
    expect(host.querySelector("canvas")).toBeNull();
    expect(gpu.dispose).toHaveBeenCalledOnce();
  });

  it("mounts the ambient glow", async () => {
    const host = document.createElement("div");
    const dispose = await mountAmbient(host);
    expect(host.querySelector("canvas")).toBeTruthy();
    dispose();
    expect(host.querySelector("canvas")).toBeNull();
  });

  it.each(["products", "city", "network", "speed"] as const)("animates and releases the %s backdrop", async (variant) => {
    const host = document.createElement("div");
    const remove = vi.spyOn(window, "removeEventListener");
    const dispose = await mountBackdrop(host, variant);
    intersect(0);
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 10, clientY: 10 }));
    const render = gpu.loop.mock.calls[0][0] as (time: number) => void;
    render(0);
    render(40);
    expect(gpu.render).toHaveBeenCalledTimes(2);
    dispose();
    expect(remove).toHaveBeenCalledWith("pointermove", expect.any(Function));
    expect(host.querySelector("canvas")).toBeNull();
    expect(host.hasAttribute("data-active")).toBe(false);
  });

  it("breaks the mascot into colored shards", () => {
    const geometry = createShards(fox, () => 0.5);
    const vertices = geometry.getAttribute("position").count;
    expect(vertices % 3).toBe(0);
    expect(vertices).toBeGreaterThan(300);
    for (const name of ["tint", "center", "scatter", "delay"]) {
      expect(geometry.getAttribute(name).count).toBe(vertices);
    }
  });

  it("assembles the mascot once it is clearly visible", async () => {
    const host = document.createElement("div");
    const dispose = await mountFox(host);
    expect(host.hasAttribute("data-active")).toBe(true);
    intersect(0, false);
    expect(gpu.loop).not.toHaveBeenCalled();
    intersect(0);
    intersect(1);
    const render = gpu.loop.mock.calls[0][0] as (time: number) => void;
    render(0);
    render(40);
    expect(gpu.render).toHaveBeenCalledTimes(2);
    dispose();
    expect(host.hasAttribute("data-active")).toBe(false);
  });

  it("reports a missing mascot file", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(mountFox(document.createElement("div"))).rejects.toThrow("/brand/fox.svg");
  });
});

describe("scene loader", () => {
  it("waits for the viewport, then mounts and unmounts the scene", async () => {
    const { container, unmount } = render(<SceneCanvas scene="ambient" />);
    act(() => intersect(0, false));
    expect(container.querySelector("canvas")).toBeNull();
    act(() => intersect(0));
    await vi.waitFor(() => expect(container.querySelector("canvas")).toBeTruthy());
    unmount();
    expect(gpu.dispose).toHaveBeenCalledOnce();
  });

  it("keeps the static fallback when the GPU is unavailable", async () => {
    gpu.init.mockRejectedValue(new Error("no adapter"));
    const { container } = render(<SceneCanvas scene="fox" />);
    act(() => intersect(0));
    await vi.waitFor(() => expect(gpu.init).toHaveBeenCalled());
    expect(container.querySelector("[data-active]")).toBeNull();
  });

  it("discards a scene that finishes loading after unmount", async () => {
    let finish: () => void = () => {};
    gpu.init.mockReturnValue(new Promise<void>((resolve) => { finish = resolve; }));
    const { unmount } = render(<SceneCanvas scene="ambient" />);
    act(() => intersect(0));
    await vi.waitFor(() => expect(gpu.init).toHaveBeenCalled());
    unmount();
    finish();
    await vi.waitFor(() => expect(gpu.dispose).toHaveBeenCalledOnce());
  });

  it("stays static with reduced motion", () => {
    media.matches = true;
    render(<SceneCanvas scene="ambient" />);
    expect(observers).toHaveLength(0);
  });
});

describe("reveal", () => {
  it("animates only elements that start below the viewport", () => {
    const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 10, 10));
    render(<Reveal><p data-reveal>Visible</p></Reveal>);
    expect(gpu.batch).not.toHaveBeenCalled();
    cleanup();
    rect.mockReturnValue(new DOMRect(0, 5000, 10, 10));
    render(<Reveal><p data-reveal>Below</p></Reveal>);
    expect(gpu.set).toHaveBeenCalledOnce();
    const [elements, options] = gpu.batch.mock.calls[0];
    options.onEnter(elements);
    expect(gpu.to).toHaveBeenCalledWith(elements, expect.objectContaining({ opacity: 1, y: 0 }));
    cleanup();
    gpu.motion = false;
    render(<Reveal><p data-reveal>Still</p></Reveal>);
    expect(gpu.batch).toHaveBeenCalledOnce();
  });
});
