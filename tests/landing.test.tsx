import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LandingPage } from "@/components/landing/page-content";
import { LocaleLink } from "@/components/landing/locale-link";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { Action, DiscoverLink } from "@/components/landing/actions";
import { HeroTitle } from "@/components/landing/hero-title";
import { Brand, PhoneScreen, Product } from "@/components/landing/visuals";
import { landingMetadata } from "@/app/document";
import SpanishLayout from "@/app/(es)/layout";
import SpanishPage from "@/app/(es)/page";
import EnglishLayout from "@/app/(en)/layout";
import EnglishPage from "@/app/(en)/en/page";
import { alternateLocale, localeHref, locales } from "@/lib/localizable";
import { destinations, getNavigation, steps } from "@/lib/landing-content";

const animation = vi.hoisted(() => ({ start: vi.fn(), cancel: vi.fn(), burst: vi.fn() }));
vi.mock("motion/mini", () => ({ animate: animation.start }));
vi.mock("@/components/landing/hero-burst", () => ({ playHeroBurst: animation.burst }));
vi.mock("next/font/local", () => ({ default: () => ({ variable: "test-font" }) }));
vi.mock("next/image", () => ({
  default: ({ alt, src, loading, className }: { alt: string; src: string; loading?: "eager" | "lazy"; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} loading={loading} className={className} />
  ),
}));
vi.mock("@/components/landing/hero-scene", () => ({
  HeroScene: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/components/landing/landing-scroll-state", () => ({ LandingScrollState: () => null }));
vi.mock("@/components/landing/scroll-effects", () => ({
  ScrollEffects: ({ children }: { children: React.ReactNode }) => children,
}));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: true }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  delete destinations.merchant;
  delete destinations.courier;
});

describe("localized landing", () => {
  it.each(["es-MX", "en-US"] as const)("renders catalog content and metadata in %s", (locale) => {
    vi.spyOn(window.navigator, "languages", "get").mockReturnValue(["es-MX"]);
    const { messages, path } = locales[locale];
    const { container } = render(<LandingPage locale={locale} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(messages.hero.headingStart);
    expect(screen.getByRole("link", { name: messages.hero.discover }).getAttribute("href")).toBe("#categories");
    expect(screen.getAllByRole("link", { name: messages.labels.order })).toHaveLength(3);
    expect(screen.getByAltText(messages.street.alt)).toBeTruthy();
    const home = screen.getByRole("link", { name: messages.labels.home });
    expect(Array.from(home.querySelectorAll("img"), (image) => image.getAttribute("src"))).toEqual([
      "/brand/logotype.svg", "/brand/logotype-no-accent.svg",
    ]);
    expect(screen.getByAltText(messages.final.alt).getAttribute("src")).toBe("/brand/pet.svg");
    expect(container.querySelector("footer .footer-pet")?.getAttribute("src")).toBe("/brand/pet.svg");
    expect(container.querySelector("header .locale-link")).toBeNull();
    expect(container.querySelector("footer .locale-link")?.getAttribute("hreflang")).toBe(alternateLocale(locale));
    expect(container.querySelectorAll("main section")).toHaveLength(6);
    expect(landingMetadata(locale).alternates).toMatchObject({
      canonical: path,
      languages: { "es-MX": "/", "en-US": "/en/", "x-default": "/" },
    });
    expect(landingMetadata(locale).openGraph?.locale).toBe(locales[locale].openGraph);

    const documentElement = locale === "es-MX"
      ? SpanishLayout({ children: SpanishPage() })
      : EnglishLayout({ children: EnglishPage() });
    expect(documentElement.props.locale).toBe(locale);
  });

  it("keeps an allowlisted anchor in both locales", () => {
    expect(localeHref("en-US", "#categories")).toBe("/en/#categories");
    expect(localeHref("es-MX", "#join")).toBe("/#join");
    expect(localeHref("es-MX", "#not-a-section")).toBe("/");
    expect(alternateLocale(alternateLocale("es-MX"))).toBe("es-MX");
  });

  it("refreshes the language link after visiting an anchor", () => {
    render(<LocaleLink locale="es-MX" label="English" title="Cambiar idioma" />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/en/");
    window.history.replaceState(null, "", "/#how-it-works");
    fireEvent(window, new Event("hashchange"));
    expect(link.getAttribute("href")).toBe("/en/#how-it-works");
    expect(link.getAttribute("lang")).toBe("en-US");
    link.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(link);
    expect(window.localStorage.getItem("pideloenchinga.locale")).toBe("en-US");
  });

  it("renders configured opportunity actions in the current language", () => {
    destinations.merchant = "https://example.com/business";
    render(<LandingPage locale="en-US" />);
    expect(screen.getByRole("link", { name: "Add my business" }).getAttribute("href")).toBe(destinations.merchant);
  });
});

describe("landing components", () => {
  it("overlaps the three-part wordmark with the question and then releases the burst", async () => {
    vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: false }));
    animation.start.mockClear().mockReturnValue({ cancel: animation.cancel });
    const stop = vi.fn();
    animation.burst.mockClear().mockReturnValue(stop);
    const { unmount } = render(<HeroTitle start="¿Ocupas" end="algo?" brand="PídeloEnChinga" />);
    const heading = screen.getByRole("heading", { level: 1 });
    const wordmark = heading.querySelector<HTMLElement>(".hero-wordmark-text");

    expect(wordmark?.textContent).toBe("PídeloEnChinga");
    expect(wordmark?.querySelector(".hero-wordmark-accent")?.textContent).toBe("En");
    expect(wordmark?.style.opacity).toBe("0");
    expect(animation.burst).not.toHaveBeenCalled();
    expect(animation.start).toHaveBeenCalledTimes(2);
    await act(async () => {
      await vi.waitFor(() => expect(animation.burst).toHaveBeenCalledWith(heading.querySelector("canvas")), { timeout: 2000 });
    });
    unmount();
    expect(stop).toHaveBeenCalledOnce();
  });

  it("plays the wave on the activated action and restarts it on another click", () => {
    const media = { matches: false };
    vi.stubGlobal("matchMedia", () => media);
    animation.start.mockClear().mockReturnValue({ cancel: animation.cancel });
    animation.cancel.mockClear();
    render(<><Action href="#order">Order</Action><Action href="#story">Learn more</Action></>);
    const order = screen.getByRole("link", { name: "Order" });
    order.addEventListener("click", (event) => event.preventDefault());

    fireEvent.click(order);
    expect(animation.start.mock.calls[0][0]).toBe(order.querySelector(".landing-action-effect > span"));
    fireEvent.click(order);
    expect(animation.start).toHaveBeenCalledTimes(2);
    expect(animation.cancel).toHaveBeenCalledTimes(1);
    media.matches = true;
    fireEvent.click(order);
    expect(animation.start).toHaveBeenCalledTimes(2);
  });

  it("starts the discover bounce when the link is mostly in view", () => {
    let intersect: (entries: Array<{ intersectionRatio: number }>) => void = () => {
      throw new Error("Intersection observer was not created");
    };
    const disconnect = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: typeof intersect) { intersect = callback; }
      observe() {}
      disconnect = disconnect;
    });
    render(<DiscoverLink href="#categories">Discover more</DiscoverLink>);
    const link = screen.getByRole("link", { name: "Discover more" });

    intersect([{ intersectionRatio: 0.4 }]);
    expect(link.hasAttribute("data-discover-visible")).toBe(false);
    intersect([{ intersectionRatio: 0.7 }]);
    expect(link.hasAttribute("data-discover-visible")).toBe(true);
    expect(disconnect).toHaveBeenCalled();
  });

  it("handles Escape, menu navigation and focus leaving", () => {
    const copy = locales["es-MX"].messages;
    render(<MobileMenu links={getNavigation(copy.nav)} menuLabel={copy.labels.menu} navLabel={copy.labels.mobileNav} />);
    const summary = screen.getByLabelText(copy.labels.menu);
    const details = summary.closest("details")!;
    fireEvent.keyDown(summary, { key: "Escape" });
    details.open = true;
    fireEvent(details, new Event("toggle"));
    fireEvent.keyDown(summary, { key: "Escape" });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    details.open = true;
    fireEvent.click(screen.getByText(copy.nav.categories));
    expect(details.open).toBe(false);
    details.open = true;
    const menuItem = screen.getByText(copy.nav.categories);
    fireEvent.blur(summary, { relatedTarget: menuItem });
    expect(details.open).toBe(true);
    fireEvent.blur(menuItem, { relatedTarget: document.body });
    expect(details.open).toBe(false);
  });

  it("preserves visual variants and alternate image sources", () => {
    const copy = locales["en-US"].messages;
    const { container } = render(<>
      <Brand name={copy.brand} className="custom" />
      <Action href="#order" secondary compact>{copy.labels.order}</Action>
      <Product name="pizza" eager />
      <Product name="bebida" priority />
      <Product name="pizza" />
      {steps.map((step) => <PhoneScreen key={step} copy={copy} screen={step} />)}
    </>);
    expect(screen.getByRole("link").className).toContain("landing-action-secondary");
    expect(container.querySelector(".brand")?.className).toContain("custom");
    expect(container.querySelector('source')?.getAttribute("srcset")).toBe("/landing/pizza-sm.webp");
    expect(container.querySelector('img[loading="eager"]')).toBeTruthy();
    expect(screen.getByText(copy.phone.delivered.description)).toBeTruthy();
  });
});
