"use client";

import { Toaster } from "sileo";
import { useTheme } from "@/components/landing/theme-toggle";

/**
 * Sileo viewport that follows the page theme.
 */
export function LandingToaster() {
  return <Toaster position="top-right" theme={useTheme()} />;
}
