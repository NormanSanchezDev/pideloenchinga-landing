import { sections } from "../landing-content";
import { enUS } from "./en-US";
import { esMX } from "./es-MX";

export type { LandingMessages } from "./es-MX";
export const locales = {
  "es-MX": { path: "/", openGraph: "es_MX", messages: esMX },
  "en-US": { path: "/en/", openGraph: "en_US", messages: enUS },
} as const;
export type Locale = keyof typeof locales;

const anchors: ReadonlySet<string> = new Set(Object.values(sections).map((section) => `#${section}`));

export function alternateLocale(locale: Locale): Locale {
  return locale === "es-MX" ? "en-US" : "es-MX";
}

export function localeHref(locale: Locale, hash = "") {
  return locales[locale].path + (anchors.has(hash) ? hash : "");
}
