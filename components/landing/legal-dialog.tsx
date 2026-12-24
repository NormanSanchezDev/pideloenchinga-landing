"use client";

import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import type { LegalSection } from "@/lib/localizable/legal";

/**
 * Footer link that opens a legal text in a dialog.
 */
export function LegalDialog({ title, sections, close }: { title: string; sections: LegalSection[]; close: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="footer-link">{title}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay" />
        <Dialog.Content className="contact-dialog" aria-describedby={undefined}>
          <div className="contact-head">
            <Dialog.Title className="contact-title">{title}</Dialog.Title>
            <Dialog.Close className="island-button" aria-label={close}>
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="legal-body" lang="es-MX">
            {sections.map(({ heading, blocks }) => (
              <section key={heading ?? title}>
                {heading && <h3>{heading}</h3>}
                {blocks.map((block) => Array.isArray(block)
                  ? <ul key={block[0]}>{block.map((item) => <li key={item}>{item}</li>)}</ul>
                  : <p key={block}>{block}</p>)}
              </section>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
