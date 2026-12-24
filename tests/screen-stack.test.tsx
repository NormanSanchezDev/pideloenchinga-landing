// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScreenStack } from "@/components/landing/screen-stack";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function stub(reducedMotion: boolean, height: number) {
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", (run: () => void) => { run(); return 0; });
  vi.stubGlobal("scrollTo", vi.fn());
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
}

const page = (
  <>
    <a href="#two">Two</a>
    <main>
      <div /><section id="one" />
      <div /><section id="two" />
    </main>
    <ScreenStack />
  </>
);

describe("screen stack", () => {
  it("stacks fitting screens with mandatory snapping and jumps to in-page links", () => {
    stub(false, window.innerHeight);
    const { container, unmount } = render(page);
    expect(document.documentElement.dataset.stack).toBe("mandatory");
    act(() => { fireEvent.scroll(window); });
    expect(container.querySelector<HTMLElement>("#one")!.style.getPropertyValue("--covered")).toBe("1.000");
    fireEvent.click(container.querySelector("a")!);
    expect(window.scrollTo).toHaveBeenCalled();
    expect(window.location.hash).toBe("#two");
    unmount();
    expect(document.documentElement.dataset.stack).toBeUndefined();
  });

  it("turns one screen per wheel gesture", () => {
    stub(false, window.innerHeight);
    const clock = vi.spyOn(performance, "now").mockReturnValue(1000);
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(window.innerHeight * 3);
    render(page);
    fireEvent.wheel(window, { deltaY: 40 });
    fireEvent.wheel(window, { deltaY: 40 });
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    clock.mockReturnValue(3000);
    fireEvent.wheel(window, { deltaY: -40 });
    fireEvent.wheel(window, { deltaY: 40, ctrlKey: true });
    fireEvent.wheel(window, { deltaX: 90, deltaY: 1 });
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("lets tall screens scroll through before they stick", () => {
    stub(false, window.innerHeight + 200);
    const { container } = render(page);
    expect(document.documentElement.dataset.stack).toBe("proximity");
    expect(container.querySelector<HTMLElement>("#one")!.style.getPropertyValue("--stack-top")).toBe("-200px");
  });

  it("leaves scrolling alone with reduced motion", () => {
    stub(true, 100);
    render(page);
    expect(document.documentElement.dataset.stack).toBeUndefined();
  });
});
