"use client";

import { useEffect, useSyncExternalStore } from "react";
import { alternateLocale, localeHref, type Locale } from "@/lib/localizable";

const preferenceKey = "pideloenchinga.locale";

export function BrowserLocaleRedirect() {
  useEffect(() => {
    let savedLocale: string | null;
    try {
      savedLocale = window.localStorage.getItem(preferenceKey);
    } catch {
      return;
    }

    const preferred = savedLocale === "en-US" || savedLocale === "es-MX"
      ? savedLocale
      : navigator.languages.map((tag) => tag.toLowerCase().split("-")[0])
        .find((language) => language === "en" || language === "es");

    if (preferred === "en-US" || preferred === "en") {
      const target = new URL(localeHref("en-US", window.location.hash), window.location.origin);
      target.search = window.location.search;
      window.location.replace(target.href);
    }
  }, []);

  return null;
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function LocaleLink({ locale, label, title }: { locale: Locale; label: string; title: string }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const target = alternateLocale(locale);

  return (
    <a
      className="locale-link"
      href={localeHref(target, hash)}
      hrefLang={target}
      lang={target}
      title={title}
      onClick={() => {
        try {
          window.localStorage.setItem(preferenceKey, target);
        } catch {
          // The link still works when browser storage is unavailable.
        }
      }}
    >{label}</a>
  );
}
