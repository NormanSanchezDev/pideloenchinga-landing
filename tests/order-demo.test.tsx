// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OrderDemo } from "@/components/landing/order-demo";
import { locales } from "@/lib/localizable";

const copy = locales["es-MX"].messages;
let intersect: (visible: boolean) => void;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function stubBrowser(reducedMotion: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: (entries: Array<{ isIntersecting: boolean }>) => void) {
      intersect = (visible) => callback([{ isIntersecting: visible }]);
    }
    observe() {}
    disconnect() {}
  });
}

describe("order demo", () => {
  it("types the search, selects products and confirms the order while visible", () => {
    stubBrowser(false);
    vi.useFakeTimers();
    const clock = vi.spyOn(performance, "now").mockReturnValue(0);
    const { container } = render(
      <>
        <OrderDemo step="explora" copy={copy} />
      </>,
    );
    act(() => intersect(true));
    const at = (tick: number) => {
      clock.mockReturnValue(tick * 120);
      act(() => vi.advanceTimersByTime(120));
    };
    at(6);
    expect(container.querySelector(".mock-search span")?.textContent).toBe("Hamb");
    at(32);
    expect(container.querySelectorAll('[data-selected="true"]')).toHaveLength(2);
    act(() => intersect(false));
    expect(container.querySelector(".step-visual")?.getAttribute("data-playing")).toBe("false");
    cleanup();

    const order = render(<OrderDemo step="pedido" copy={copy} />).container;
    act(() => intersect(true));
    at(75);
    expect(order.querySelector(".step-address")?.textContent).toContain(copy.phone.order.sampleAddress);
    expect(order.querySelector(".demo-done")?.getAttribute("data-shown")).toBe("true");
  });

  it("stays filled and still with reduced motion", () => {
    stubBrowser(true);
    const { container } = render(<OrderDemo step="pedido" copy={copy} />);
    expect(container.querySelector(".step-visual")?.getAttribute("data-playing")).toBe("false");
    expect(container.querySelector(".demo-done")?.getAttribute("data-shown")).toBe("false");
  });
});
