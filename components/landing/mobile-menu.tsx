"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Menu } from "lucide-react";
import { navigation } from "@/lib/landing-content";

const MenuOpenIcon = dynamic(
  () => import("./menu-open-icon").then((module) => module.MenuOpenIcon),
  { ssr: false, loading: () => <Menu className="size-5" aria-hidden="true" /> },
);

export function MobileMenu() {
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
      <summary ref={trigger} aria-label="Menú de navegación">
        {open ? <MenuOpenIcon /> : <Menu className="size-5" aria-hidden="true" />}
      </summary>
      <nav className="mobile-menu-panel" aria-label="Navegación móvil">
        {navigation.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            onClick={() => {
              if (details.current) details.current.open = false;
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}
