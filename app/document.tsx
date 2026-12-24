import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed, Staatliches } from "next/font/google";
import { siteUrl } from "@/lib/landing-content";
import { alternateLocale, locales, type Locale } from "@/lib/localizable";
import { themeScript } from "@/lib/theme";
import { LandingToaster } from "@/components/landing/toaster";
import "./globals.css";

const display = Staatliches({ subsets: ["latin"], weight: "400", variable: "--type-display" });
const text = Sofia_Sans({ subsets: ["latin"], variable: "--type-text" });
const numeral = Sofia_Sans_Condensed({ subsets: ["latin"], weight: "700", variable: "--type-numeral" });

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
    <html lang={locale} className={`${display.variable} ${text.variable} ${numeral.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <LandingToaster />
      </body>
    </html>
  );
}
