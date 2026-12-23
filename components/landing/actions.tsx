import type { ReactNode } from "react";

export function Action({ href, children, id }: {
  href: string;
  id?: string;
  children: ReactNode;
}) {
  return <a className="landing-action" href={href} id={id}>{children}</a>;
}
