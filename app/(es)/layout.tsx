import type { ReactNode } from "react";
import { LandingDocument, landingMetadata } from "../document";

export const metadata = landingMetadata("es-MX");

export default function Layout({ children }: { children: ReactNode }) {
  return <LandingDocument locale="es-MX">{children}</LandingDocument>;
}
