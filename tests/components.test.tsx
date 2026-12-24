import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeatureVideo } from "@/components/landing/feature-video";
import { IslandHeader } from "@/components/landing/island-header";
import { MapBoundary } from "@/components/landing/map-boundary";
import { MapBackdrop } from "@/components/landing/map-backdrop";
import { MapBackdropScene } from "@/components/landing/map-backdrop-scene";
import { RouteMap } from "@/components/landing/route-map";
import { RouteMapScene } from "@/components/landing/route-map-scene";
import { ThemeToggle } from "@/components/landing/theme-toggle";

const state = vi.hoisted(() => ({ reduceMotion: false, mapFails: false, progress: [] as number[] }));

vi.mock("motion/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("motion/react")>()),
  useReducedMotion: () => state.reduceMotion,
}));
vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));
vi.mock("next/dynamic", () => ({
  default: (load: () => Promise<unknown>, options: { loading: () => React.ReactNode }) => {
    void load();
    return function Scene({ moving }: { moving: boolean }) {
      if (state.mapFails) throw new Error("no WebGL");
      return <div data-testid="scene" data-moving={moving}>{options.loading?.()}</div>;
    };
  },
}));
vi.mock("@/components/ui/map", () => {
  const pass = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
  return {
    Map: pass,
    MapMarker: pass,
    MarkerContent: pass,
    RouteMarker: pass,
    RouteProgress: pass,
    MapRoute: ({ children, progress }: { children: React.ReactNode; progress: number }) => {
      state.progress.push(progress);
      return <>{children}</>;
    },
  };
});

type Intersect = (entries: Array<{ isIntersecting: boolean }>) => void;
let observers: Intersect[];
let media: EventTarget & { matches: boolean };

function intersect(index: number, isIntersecting: boolean) {
  act(() => observers[index]([{ isIntersecting }]));
}

beforeEach(() => {
  observers = [];
  media = Object.assign(new EventTarget(), { matches: false });
  Object.assign(state, { reduceMotion: false, mapFails: false, progress: [] });
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: Intersect) {
      observers.push(callback);
    }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("feature video", () => {
  it("plays only while on screen and tolerates a blocked autoplay", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new Error("blocked"));
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<FeatureVideo source="/clip.mp4" poster="/clip.jpg" />);
    intersect(0, true);
    expect(play).toHaveBeenCalledOnce();
    intersect(0, false);
    expect(pause).toHaveBeenCalledOnce();
  });

  it("keeps the poster with reduced motion", () => {
    media.matches = true;
    const { container } = render(<FeatureVideo source="/clip.mp4" poster="/clip.jpg" />);
    expect(observers).toHaveLength(0);
    expect(container.querySelector("video")?.getAttribute("poster")).toBe("/clip.jpg");
  });
});

describe("route map", () => {
  it("loads near the viewport and moves only while visible", () => {
    render(<RouteMap />);
    expect(screen.queryByTestId("scene")).toBeNull();
    intersect(0, false);
    expect(screen.queryByTestId("scene")).toBeNull();
    intersect(0, true);
    intersect(1, true);
    expect(screen.getByTestId("scene").dataset.moving).toBe("true");
    intersect(1, false);
    expect(screen.getByTestId("scene").dataset.moving).toBe("false");
  });

  it("keeps the pin when the map cannot start", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    state.mapFails = true;
    const { container } = render(<RouteMap />);
    intersect(0, true);
    expect(container.querySelector(".route-map-pin")).toBeTruthy();
  });

  it("advances the courier while moving", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const { unmount } = render(<RouteMapScene moving />);
    for (const now of [100, 110, 200]) act(() => frames.at(-1)!(now));
    expect(state.progress.at(-1)).toBeGreaterThan(0);
    expect(state.progress.at(-1)).toBeLessThan(0.1);
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });
});

describe("map backdrop", () => {
  it("loads near the viewport and moves only while visible", () => {
    render(<MapBackdrop />);
    expect(screen.queryByTestId("scene")).toBeNull();
    intersect(0, false);
    intersect(0, true);
    intersect(1, true);
    expect(screen.getByTestId("scene").dataset.moving).toBe("true");
    intersect(1, false);
    expect(screen.getByTestId("scene").dataset.moving).toBe("false");
  });

  it("advances the courier while moving", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const { unmount } = render(<MapBackdropScene moving />);
    for (const now of [100, 110, 200]) act(() => frames.at(-1)!(now));
    expect(state.progress.at(-1)).toBeGreaterThan(0);
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });
});

describe("map boundary", () => {
  it("keeps the page alive when a map cannot start", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Broken(): never {
      throw new Error("WebGL2 is required to display this map.");
    }
    render(<><MapBoundary fallback="fallback"><Broken /></MapBoundary><p>rest of the page</p></>);
    expect(screen.getByText("fallback")).toBeTruthy();
    expect(screen.getByText("rest of the page")).toBeTruthy();
  });
});

describe("theme toggle", () => {
  it("follows the system until the visitor chooses", () => {
    render(<ThemeToggle lightLabel="light" darkLabel="dark" />);
    media.matches = true;
    act(() => void media.dispatchEvent(new Event("change")));
    expect(document.documentElement.dataset.theme).toBe("light");
    media.matches = false;
    act(() => void media.dispatchEvent(new Event("change")));
    expect(document.documentElement.dataset.theme).toBe("dark");
    window.localStorage.setItem("pideloenchinga.theme", "dark");
    media.matches = true;
    act(() => void media.dispatchEvent(new Event("change")));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("still switches when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    render(<ThemeToggle lightLabel="light" darkLabel="dark" />);
    fireEvent.click(screen.getByRole("button", { name: "light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
    media.matches = false;
    act(() => void media.dispatchEvent(new Event("change")));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

describe("island header", () => {
  const header = () => (
    <IslandHeader
      brand={<span>brand</span>}
      bar={null}
      links={[{ href: "#join", label: "Join" }]}
      homeHref="/"
      homeLabel="Home"
      menuLabel="Menu"
      navLabel="Navigation"
    >
      {null}
    </IslandHeader>
  );

  function scrollTo(position: number) {
    vi.stubGlobal("scrollY", position);
    act(() => void window.dispatchEvent(new Event("scroll")));
  }

  it("folds on scroll and expands from the island on wide screens", () => {
    const { container } = render(header());
    const site = container.querySelector("header")!;
    const island = container.querySelector<HTMLButtonElement>("#site-island")!;
    scrollTo(200);
    expect(site.dataset.collapsed).toBe("true");
    fireEvent.click(island);
    expect(site.dataset.collapsed).toBe("false");
    scrollTo(230);
    expect(site.dataset.collapsed).toBe("false");
    scrollTo(400);
    expect(site.dataset.collapsed).toBe("true");
    scrollTo(0);
    expect(site.dataset.collapsed).toBe("false");
  });

  it("opens the menu from the island on compact screens and closes it", async () => {
    state.reduceMotion = true;
    media.matches = true;
    const { container } = render(header());
    scrollTo(200);
    fireEvent.click(container.querySelector("#site-island")!);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Menu", hidden: false }));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
