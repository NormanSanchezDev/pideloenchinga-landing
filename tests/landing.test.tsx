import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LandingPage } from "@/components/landing/page-content";
import { LocaleLink } from "@/components/landing/locale-link";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { Action } from "@/components/landing/actions";
import { PhoneScreen, Product } from "@/components/landing/visuals";
import { landingMetadata } from "@/app/document";
import SpanishLayout from "@/app/(es)/layout";
import SpanishPage from "@/app/(es)/page";
import EnglishLayout from "@/app/(en)/layout";
import EnglishPage from "@/app/(en)/en/page";
import { alternateLocale, localeHref, locales } from "@/lib/localizable";
import { destinations, getNavigation, steps } from "@/lib/landing-content";

vi.mock("next/font/google", () => {
  const font = () => ({ variable: "test-font" });
  return { Sofia_Sans: font, Sofia_Sans_Condensed: font, Staatliches: font };
});
vi.mock("next/image", () => ({
  default: ({ alt, src, loading, className }: { alt: string; src: string; loading?: "eager" | "lazy"; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} loading={loading} className={className} />
  ),
}));
vi.mock("@/components/landing/reveal", () => ({
  Reveal: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/components/landing/scene-canvas", () => ({ SceneCanvas: () => null }));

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
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(messages.hero.accent);
    expect(screen.getByRole("link", { name: messages.hero.how }).getAttribute("href")).toBe("#how-it-works");
    expect(screen.getAllByRole("link", { name: messages.labels.order })).toHaveLength(4);
    expect(screen.getByAltText(messages.street.alt)).toBeTruthy();
    const home = screen.getByRole("link", { name: messages.labels.home });
    expect(home.querySelector("img")?.getAttribute("src")).toBe("/brand/logo-horizontal.svg");
    expect(screen.getByAltText(messages.final.alt).getAttribute("src")).toBe("/brand/fox.svg");
    for (const area of ["header", "footer"]) {
      expect(container.querySelector(`${area} .locale-link`)?.getAttribute("hreflang")).toBe(alternateLocale(locale));
    }
    expect(container.querySelectorAll("main section")).toHaveLength(6);
    expect(container.querySelectorAll(".story-step .phone")).toHaveLength(steps.length);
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
      <Action href="#order" secondary>{copy.labels.order}</Action>
      <Product name="pizza" eager />
      <Product name="bebida" priority />
      <Product name="pizza" />
      {steps.map((step) => <PhoneScreen key={step} copy={copy} screen={step} />)}
    </>);
    expect(screen.getByRole("link").className).toContain("landing-action-secondary");
    expect(container.querySelector("source")?.getAttribute("srcset")).toBe("/landing/pizza-sm.webp");
    expect(container.querySelector('img[loading="eager"]')).toBeTruthy();
    expect(screen.getByText(copy.phone.delivered.description)).toBeTruthy();
  });
});
