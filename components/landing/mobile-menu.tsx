"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";

const MenuOpenIcon = dynamic(
  () => import("./menu-open-icon").then((module) => module.MenuOpenIcon),
  { ssr: false, loading: () => <Menu className="size-5" aria-hidden="true" /> },
);

export function MobileMenu({ links, menuLabel, navLabel, children }: {
  links: Array<{ href: string; label: string }>;
  menuLabel: string;
  navLabel: string;
  children?: ReactNode;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <details
      ref={details}
      className="mobile-menu"
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          trigger.current?.focus();
        }
      }}
    >
      <summary id="mobile-menu-toggle" ref={trigger} aria-label={menuLabel}>
        {open ? <MenuOpenIcon /> : <Menu className="size-5" aria-hidden="true" />}
      </summary>
      <nav
        className="mobile-menu-panel"
        aria-label={navLabel}
        onClick={(event) => {
          if (details.current && (event.target as Element).closest("a")) details.current.open = false;
        }}
      >
        {links.map(({ href, label }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        {children}
      </nav>
    </details>
  );
}
