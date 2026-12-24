"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Dialog } from "radix-ui";
import { BrandFace } from "@/components/landing/brand-face";

const collapseAt = 96;
const expandAt = 32;
const releasePinAfter = 80;
const compactViewport = "(width < 64rem)";
const spring = { type: "spring", stiffness: 320, damping: 28, mass: 0.8 } as const;

type Links = Array<{ href: string; label: string }>;

/**
 * Tracks whether the bar should be collapsed for the current scroll position.
 *
 * `pin` keeps the bar expanded until the visitor scrolls away from that point.
 */
function useCollapsedBar() {
  const [collapsed, setCollapsed] = useState(false);
  const pinnedAt = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      const position = window.scrollY;
      if (pinnedAt.current !== null) {
        if (Math.abs(position - pinnedAt.current) < releasePinAfter) return;
        pinnedAt.current = null;
      }
      setCollapsed((current) => position > (current ? expandAt : collapseAt));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const pin = useCallback(() => {
    pinnedAt.current = window.scrollY;
    setCollapsed(false);
  }, []);

  return { collapsed, pin };
}

function MenuDialog({ open, onOpenChange, returnFocus, links, homeHref, homeLabel, menuLabel, navLabel, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocus: RefObject<HTMLButtonElement | null>;
  links: Links;
  homeHref: string;
  homeLabel: string;
  menuLabel: string;
  navLabel: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, rotateX: -70, y: -40, scale: 0.7 };
  const shown = { opacity: 1, rotateX: 0, y: 0, scale: 1 };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div className="menu-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              asChild
              aria-describedby={undefined}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                returnFocus.current?.focus({ preventScroll: true });
              }}
            >
              <motion.div
                className="menu-dialog"
                initial={hidden}
                animate={shown}
                exit={hidden}
                transition={spring}
                style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
                onClick={(event) => {
                  if ((event.target as Element).closest("a")) onOpenChange(false);
                }}
              >
                <Dialog.Title className="sr-only">{menuLabel}</Dialog.Title>
                <div className="menu-dialog-head">
                  <a id="menu-home" href={homeHref} className="site-home" aria-label={homeLabel}>
                    <BrandFace />
                  </a>
                  <Dialog.Close className="island-button" aria-label={menuLabel}>
                    <X className="size-5" aria-hidden="true" />
                  </Dialog.Close>
                </div>
                <nav className="menu-dialog-links" aria-label={navLabel}>
                  {links.map(({ href, label }, index) => (
                    <motion.a
                      key={href}
                      href={href}
                      initial={reduceMotion ? false : { opacity: 0, rotateX: -90 }}
                      animate={{ opacity: 1, rotateX: 0 }}
                      transition={{ ...spring, delay: 0.06 * (index + 1) }}
                      style={{ transformPerspective: 600 }}
                    >
                      {label}
                    </motion.a>
                  ))}
                  {children}
                </nav>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/**
 * Site header that folds into a floating island with the mascot once the page scrolls.
 *
 * Pressing the island opens a vertical menu dialog on compact screens and expands the bar on wide ones.
 */
export function IslandHeader({ brand, bar, links, homeHref, homeLabel, menuLabel, navLabel, children }: {
  brand: ReactNode;
  bar: ReactNode;
  links: Links;
  homeHref: string;
  homeLabel: string;
  menuLabel: string;
  navLabel: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const { collapsed, pin } = useCollapsedBar();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const barElement = useRef<HTMLDivElement>(null);
  const focusBar = useRef(false);

  useEffect(() => {
    if (collapsed || !focusBar.current) return;
    focusBar.current = false;
    barElement.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }, [collapsed]);

  const openMenu = (trigger: HTMLButtonElement) => {
    opener.current = trigger;
    setOpen(true);
  };

  const foldedBar = reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0% 46% 0% 46% round 999px)" };
  const foldedIsland = reduceMotion ? { opacity: 0 } : { opacity: 0, rotateX: -100, y: -32, scale: 0.4 };
  const unfolded = { opacity: 1, rotateX: 0, y: 0, scale: 1 };
  const openBar = reduceMotion ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 999px)" };

  return (
    <header className="site-header" data-collapsed={collapsed}>
      <motion.div
        ref={barElement}
        className="site-bar"
        inert={collapsed}
        initial={false}
        animate={collapsed ? foldedBar : openBar}
        transition={spring}
      >
        <div className="site-nav">
          {brand}
          {bar}
          <button
            id="mobile-menu-toggle"
            type="button"
            className="island-button menu-toggle"
            aria-label={menuLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={(event) => openMenu(event.currentTarget)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
      <motion.button
        id="site-island"
        type="button"
        className="site-island"
        aria-label={menuLabel}
        inert={!collapsed}
        initial={false}
        animate={collapsed ? unfolded : foldedIsland}
        whileHover={reduceMotion ? undefined : { rotateY: 18, scale: 1.08 }}
        whileTap={reduceMotion ? undefined : { rotateY: -18, scale: 0.92 }}
        transition={spring}
        style={{ transformPerspective: 600, x: "-50%" }}
        onClick={(event) => {
          if (window.matchMedia(compactViewport).matches) {
            openMenu(event.currentTarget);
            return;
          }
          focusBar.current = true;
          pin();
        }}
      >
        <BrandFace className="brand-face-island" />
      </motion.button>
      <MenuDialog
        open={open}
        onOpenChange={setOpen}
        returnFocus={opener}
        links={links}
        homeHref={homeHref}
        homeLabel={homeLabel}
        menuLabel={menuLabel}
        navLabel={navLabel}
      >
        {children}
      </MenuDialog>
    </header>
  );
}
