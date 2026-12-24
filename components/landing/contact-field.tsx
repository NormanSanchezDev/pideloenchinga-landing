import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { fieldLimit, type ContactField as Name } from "@/lib/contact";

type Props = { field: Name; label: string; hint?: ReactNode };

/**
 * Label, control and optional hint of one form field.
 */
export function ContactField({ field, label, hint, children }: Props & { children: ReactNode }) {
  return (
    <div className="contact-field" data-field={field}>
      <label htmlFor={`contact-${field}`}>{label}</label>
      {children}
      {hint && <p className="contact-hint" aria-live="polite">{hint}</p>}
    </div>
  );
}

export function ContactInput({ field, label, hint, ...input }: Props & ComponentProps<"input">) {
  return (
    <ContactField field={field} label={label} hint={hint}>
      <input id={`contact-${field}`} name={field} maxLength={fieldLimit(field)} {...input} />
    </ContactField>
  );
}

export function ContactSelect({ field, label, hint, children, ...select }: Props & ComponentProps<"select">) {
  return (
    <ContactField field={field} label={label} hint={hint}>
      <span className="contact-select">
        <select id={`contact-${field}`} name={field} {...select}>{children}</select>
        <ChevronDown aria-hidden="true" />
      </span>
    </ContactField>
  );
}
