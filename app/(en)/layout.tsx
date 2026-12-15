import type { ReactNode } from "react";
import { LandingDocument, landingMetadata } from "../document";

export const metadata = landingMetadata("en-US");

export default function Layout({ children }: { children: ReactNode }) {
  return <LandingDocument locale="en-US">{children}</LandingDocument>;
}
