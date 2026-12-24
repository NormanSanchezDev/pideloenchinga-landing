"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { lightThemeQuery, themeStorageKey, type Theme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function savedTheme() {
  try {
    return window.localStorage.getItem(themeStorageKey);
  } catch {
    return null;
  }
}

/**
 * Theme currently applied to the document.
 */
export function useTheme() {
  return useSyncExternalStore(subscribe, readTheme, () => "dark" as const);
}

/**
 * Switches between light and dark mode and follows the system until the visitor chooses one.
 */
export function ThemeToggle({ lightLabel, darkLabel }: { lightLabel: string; darkLabel: string }) {
  const theme = useTheme();
  const label = theme === "dark" ? lightLabel : darkLabel;

  useEffect(() => {
    const media = window.matchMedia(lightThemeQuery);
    const follow = () => {
      if (!savedTheme()) document.documentElement.dataset.theme = media.matches ? "light" : "dark";
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  const toggle = () => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(themeStorageKey, next);
    } catch {
      return;
    }
  };

  return (
    <button type="button" className="island-button theme-toggle" aria-label={label} title={label} onClick={toggle}>
      <Sun className="theme-sun size-5" aria-hidden="true" />
      <Moon className="theme-moon size-5" aria-hidden="true" />
    </button>
  );
}
