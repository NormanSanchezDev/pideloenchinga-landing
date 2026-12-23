"use client";

import { useEffect } from "react";
import { localeHref, type Locale } from "@/lib/localizable";

const localesByLanguage: Record<string, Locale> = { es: "es-MX", en: "en-US" };

/**
 * Sends the visitor to the page that matches the first supported browser language.
 */
export function BrowserLocaleRedirect({ locale }: { locale: Locale }) {
  useEffect(() => {
    const language = navigator.languages
      .map((tag) => tag.toLowerCase().split("-")[0])
      .find((candidate) => candidate in localesByLanguage);
    const preferred = language ? localesByLanguage[language] : locale;
    if (preferred === locale) return;
    const target = new URL(localeHref(preferred, window.location.hash), window.location.origin);
    target.search = window.location.search;
    window.location.replace(target.href);
  }, [locale]);

  return null;
}
