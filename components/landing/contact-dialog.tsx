"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { AddressFields } from "@/components/landing/address-fields";
import { ContactField, ContactInput } from "@/components/landing/contact-field";
import { notifyFailed, notifySent } from "@/components/landing/contact-toast";
import { FeatureVideo } from "@/components/landing/feature-video";
import { contact, contactFields, emailPattern, fieldLimit, formatPhone, isOptional, phonePattern, type ContactField as FieldName, type ContactKind } from "@/lib/contact";
import type { LandingMessages } from "@/lib/localizable";

const autoComplete: Partial<Record<FieldName, string>> = {
  name: "given-name",
  paternal: "family-name",
  maternal: "off",
  phone: "tel-national",
  email: "email",
  business: "organization",
  area: "address-level3",
};

const sendTimeout = 15_000;

/**
 * Reformats the phone while keeping the caret after the same digit.
 */
function formatPhoneInput(input: HTMLInputElement) {
  const caret = input.selectionStart ?? input.value.length;
  const atEnd = caret >= input.value.length;
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, "").length;
  input.value = formatPhone(input.value);
  if (atEnd) return;
  let position = 0;
  for (let digits = 0; position < input.value.length && digits < digitsBefore; position += 1) {
    if (/\d/.test(input.value[position])) digits += 1;
  }
  input.setSelectionRange(position, position);
}

/**
 * Fits a textarea to its text, including browsers without `field-sizing`.
 */
function grow(area: HTMLTextAreaElement) {
  area.style.height = "auto";
  area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
}

function Field({ kind, field, form }: { kind: ContactKind; field: FieldName; form: LandingMessages["join"]["form"] }) {
  const required = !isOptional(kind, field);
  const label = required ? form.fields[field] : `${form.fields[field]} ${form.optional}`;
  const placeholder = field === "message" && kind === "merchant" ? form.placeholders.merchantMessage : form.placeholders[field];
  const shared = { field, label, required, placeholder, autoComplete: autoComplete[field] };

  if (field === "message") {
    return (
      <ContactField field={field} label={label}>
        <textarea id="contact-message" name={field} placeholder={placeholder} required={required} maxLength={fieldLimit(field)} rows={3} onInput={(event) => grow(event.currentTarget)} />
      </ContactField>
    );
  }
  if (field === "email") return <ContactInput {...shared} type="email" pattern={emailPattern} />;
  if (field === "phone") {
    return (
      <ContactInput
        {...shared}
        type="tel"
        inputMode="numeric"
        pattern={phonePattern}
        onInput={(event) => formatPhoneInput(event.currentTarget)}
      />
    );
  }
  return <ContactInput {...shared} />;
}

/**
 * Courier application, grouped as identity, contact, address and message.
 */
function CourierFields({ form }: { form: LandingMessages["join"]["form"] }) {
  const fields = (names: FieldName[]) => names.map((field) => <Field key={field} kind="courier" field={field} form={form} />);
  return (
    <>
      <p className="contact-group">{form.groups.identity}</p>
      {fields(["name", "paternal", "maternal"])}
      <p className="contact-group">{form.groups.contact}</p>
      {fields(["email", "phone"])}
      <p className="contact-group">{form.groups.address}</p>
      <AddressFields form={form} />
      {fields(["message"])}
    </>
  );
}

function ContactForm({ kind, form, onSent }: { kind: ContactKind; form: LandingMessages["join"]["form"]; onSent: () => void }) {
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const { website, ...values } = data;
    setSending(true);
    try {
      const response = await fetch(contact.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, values, website }),
        signal: AbortSignal.timeout(sendTimeout),
      });
      if (response.ok) {
        notifySent(form);
        onSent();
        return;
      }
      notifyFailed({ kind, values }, form);
    } catch {
      notifyFailed({ kind, values }, form);
    }
    setSending(false);
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      {kind === "courier" ? <CourierFields form={form} /> : contactFields[kind].map((field) => <Field key={field} kind={kind} field={field} form={form} />)}
      <input className="contact-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="contact-privacy">{form.privacy}</p>
      <button type="submit" className="landing-action" disabled={sending}>
        {sending ? form.sending : form.submit}
      </button>
    </form>
  );
}

/**
 * Using a toast must not count as leaving the dialog, or the typed data would be lost.
 */
function keepOpenOnToast(event: CustomEvent<{ originalEvent: Event }>) {
  const { target } = event.detail.originalEvent;
  if (target instanceof Element && target.closest("[data-sileo-viewport]")) event.preventDefault();
}

/**
 * Large button that opens the form for a business or a courier application.
 */
export function ContactDialog({ kind, title, description, action, icon, video, form }: {
  kind: ContactKind;
  title: string;
  description: string;
  action: string;
  icon: ReactNode;
  video: string;
  form: LandingMessages["join"]["form"];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="opportunity">
        <span className="opportunity-video"><FeatureVideo source={`/landing/${video}.mp4`} poster={`/landing/${video}-poster.jpg`} /></span>
        <span className="opportunity-icon">{icon}</span>
        <span className="opportunity-title">{title}</span>
        <span className="opportunity-description">{description}</span>
        <span className="landing-action">{action}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay" />
        <Dialog.Content className="contact-dialog" onInteractOutside={keepOpenOnToast}>
          <div className="contact-head">
            <Dialog.Title className="contact-title">{title}</Dialog.Title>
            <Dialog.Close className="island-button" aria-label={form.close}>
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="contact-intro">{description}</Dialog.Description>
          <ContactForm kind={kind} form={form} onSent={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
