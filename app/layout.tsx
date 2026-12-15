import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/landing-content";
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

const title = "PídeloEnChinga | Entregas locales de tu barrio";
const description =
  "Pide comida, abarrotes, herramientas y más. PídeloEnChinga conecta comercios locales, repartidores y vecinos en México.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "PídeloEnChinga",
    locale: "es_MX",
    url: "/",
    title,
    description,
    images: [{ url: "/brand/og.jpg", width: 1200, height: 630, alt: "PídeloEnChinga. Entregas locales de tu barrio." }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${slackey.variable} ${sofia.variable}`}>
      <body>{children}</body>
    </html>
  );
}
