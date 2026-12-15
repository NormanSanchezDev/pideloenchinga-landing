import type { ReactNode } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/landing-content";
import { alternateLocale, locales, type Locale } from "@/lib/localizable";
import "./globals.css";

const slackey = localFont({
  src: "./fonts/Slackey-Regular.woff2",
  variable: "--type-display",
  weight: "400",
  display: "swap",
});

const sofia = localFont({
  src: "./fonts/SofiaSansCondensed-Latin.woff2",
  variable: "--type-text",
  weight: "400 600",
  display: "swap",
});

export function landingMetadata(locale: Locale): Metadata {
  const current = locales[locale];
  const other = locales[alternateLocale(locale)];
  const { title, description, image } = current.messages.meta;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: current.path,
      languages: { "es-MX": locales["es-MX"].path, "en-US": locales["en-US"].path, "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: current.messages.brand,
      locale: current.openGraph,
      alternateLocale: other.openGraph,
      url: current.path,
      title,
      description,
      images: [{ url: "/brand/og.jpg", width: 1200, height: 630, alt: image }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function LandingDocument({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <html lang={locale} className={`${slackey.variable} ${sofia.variable}`}>
      <body>{children}</body>
    </html>
  );
}
