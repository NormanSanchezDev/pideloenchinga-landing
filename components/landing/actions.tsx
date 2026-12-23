import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Action({ href, children, secondary = false, id }: {
  href: string;
  id?: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <a className={cn("landing-action", secondary && "landing-action-secondary")} href={href} id={id}>
      {children}
      <ArrowRight aria-hidden="true" />
    </a>
  );
}
