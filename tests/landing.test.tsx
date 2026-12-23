import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LandingPage } from "@/components/landing/page-content";
import { BrowserLocaleRedirect } from "@/components/landing/locale-redirect";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { Action } from "@/components/landing/actions";
import { PhoneScreen, Product } from "@/components/landing/visuals";
import { landingMetadata } from "@/app/document";
import SpanishLayout from "@/app/(es)/layout";
import SpanishPage from "@/app/(es)/page";
import EnglishLayout from "@/app/(en)/layout";
import EnglishPage from "@/app/(en)/en/page";
import { alternateLocale, localeHref, locales } from "@/lib/localizable";
import { destinations, steps } from "@/lib/landing-content";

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
    const title = screen.getByRole("heading", { level: 1 });
    expect(title.getAttribute("aria-label")).toBe(`${messages.hero.heading} ${messages.hero.accent}`);
    expect(title.textContent).toContain(messages.hero.accent);
    expect(screen.getAllByRole("link", { name: messages.labels.order })).toHaveLength(3);
    expect(screen.getByAltText(messages.street.alt)).toBeTruthy();
    const home = screen.getByRole("link", { name: messages.labels.home });
    expect(Array.from(home.querySelectorAll("img"), (image) => image.getAttribute("src"))).toEqual(["/brand/isotype.svg", "/brand/wordmark.svg"]);
    expect(screen.getByAltText(messages.final.alt).getAttribute("src")).toBe("/brand/fox.svg");
    for (const area of ["header", "footer"]) {
      expect(container.querySelector(`${area} .theme-toggle`)).toBeTruthy();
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

  it("does not redirect when the browser language matches or is unsupported", () => {
    const replace = vi.fn();
    vi.stubGlobal("location", { ...window.location, replace });
    vi.spyOn(window.navigator, "languages", "get").mockReturnValue(["fr-FR", "es-MX", "en-US"]);
    render(<BrowserLocaleRedirect locale="es-MX" />);
    expect(replace).not.toHaveBeenCalled();
  });

  it.each([["en-US", "es-MX", "/en/"], ["es-ES", "en-US", "/"]] as const)("redirects a %s browser from %s", (language, locale, path) => {
    const replace = vi.fn();
    vi.stubGlobal("location", { origin: "http://localhost", hash: "#join", search: "?a=1", replace });
    vi.spyOn(window.navigator, "languages", "get").mockReturnValue([language]);
    render(<BrowserLocaleRedirect locale={locale} />);
    expect(replace).toHaveBeenCalledWith(`http://localhost${path}?a=1#join`);
  });

  it("switches and remembers the color theme", async () => {
    render(<ThemeToggle lightLabel="light" darkLabel="dark" />);
    fireEvent.click(screen.getByRole("button", { name: "light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("pideloenchinga.theme")).toBe("light");
    fireEvent.click(await screen.findByRole("button", { name: "dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("renders configured opportunity actions in the current language", () => {
    destinations.merchant = "https://example.com/business";
    render(<LandingPage locale="en-US" />);
    expect(screen.getByRole("link", { name: "Add my business" }).getAttribute("href")).toBe(destinations.merchant);
  });
});

describe("landing components", () => {
  it("opens the vertical menu from the header and closes it on navigation", async () => {
    const copy = locales["es-MX"].messages;
    render(<LandingPage locale="es-MX" />);
    const toggle = screen.getByRole("button", { name: copy.labels.menu, expanded: false });
    fireEvent.click(toggle);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("navigation", { name: copy.labels.mobileNav })).toBeTruthy();
    fireEvent.click(within(dialog).getByText(copy.nav.categories));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("preserves visual variants and alternate image sources", () => {
    const copy = locales["en-US"].messages;
    const { container } = render(<>
      <Action href="#order">{copy.labels.order}</Action>
      <Product name="pizza" eager />
      <Product name="bebida" priority />
      <Product name="pizza" />
      {steps.map((step) => <PhoneScreen key={step} copy={copy} screen={step} />)}
    </>);
    expect(screen.getByRole("link").querySelector("svg")).toBeNull();
    expect(container.querySelector("source")?.getAttribute("srcset")).toBe("/landing/pizza-sm.webp");
    expect(container.querySelector('img[loading="eager"]')).toBeTruthy();
    expect(screen.getByText(copy.phone.delivered.description)).toBeTruthy();
  });
});
