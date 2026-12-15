"use client";

import { useSyncExternalStore } from "react";
import { alternateLocale, localeHref, type Locale } from "@/lib/localizable";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function LocaleLink({ locale, label, title }: { locale: Locale; label: string; title: string }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const target = alternateLocale(locale);

  return <a className="locale-link" href={localeHref(target, hash)} hrefLang={target} lang={target} title={title}>{label}</a>;
}
