// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScreenStack } from "@/components/landing/screen-stack";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", window.location.pathname);
});

function stub(reducedMotion: boolean, height: number) {
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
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

  it("turns again on a new swipe while the previous momentum is still arriving", () => {
    stub(false, window.innerHeight);
    const clock = vi.spyOn(performance, "now");
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(window.innerHeight * 3);
    render(page);
    const swipe = (time: number, deltaY: number) => {
      clock.mockReturnValue(time);
      fireEvent.wheel(window, { deltaY });
    };
    swipe(1000, 60);
    for (let step = 1; step <= 60; step += 1) swipe(1000 + step * 16, Math.max(2, 60 - step));
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    swipe(1976, 6);
    swipe(1992, 30);
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("lets tall screens scroll through before they stick", () => {
    stub(false, window.innerHeight + 200);
    const { container } = render(page);
    expect(document.documentElement.dataset.stack).toBe("proximity");
    expect(container.querySelector<HTMLElement>("#one")!.style.getPropertyValue("--stack-top")).toBe("-200px");
  });

  it("marks covered screens and brings them back on focus or hash change", () => {
    stub(false, window.innerHeight);
    const box = (top: number) => ({ top, bottom: top + window.innerHeight, height: window.innerHeight }) as DOMRect;
    const rects = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return box(this.id === "one" ? -window.innerHeight : 0);
    });
    const { container } = render(page);
    const [first, second] = Array.from(container.querySelectorAll("section"));
    window.history.replaceState(null, "", "#one");
    expect(first.hasAttribute("data-covered")).toBe(true);
    expect(second.hasAttribute("data-covered")).toBe(false);
    fireEvent.focusIn(first);
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
    rects.mockImplementation(() => box(window.innerHeight));
    fireEvent.scroll(window);
    expect(first.hasAttribute("data-covered")).toBe(false);
  });

  it("does not turn the page behind an open dialog", () => {
    stub(false, window.innerHeight);
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(window.innerHeight * 3);
    render(<>{page}<div role="dialog" /></>);
    fireEvent.wheel(window, { deltaY: 40 });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("lands on the linked screen when the page loads with a hash", () => {
    stub(false, window.innerHeight);
    window.history.replaceState(null, "", "#two");
    render(page);
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "instant" }));
  });

  it("leaves scrolling alone with reduced motion", () => {
    stub(true, 100);
    render(page);
    expect(document.documentElement.dataset.stack).toBeUndefined();
  });
});
