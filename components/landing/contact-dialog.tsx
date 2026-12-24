"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { FeatureVideo } from "@/components/landing/feature-video";
import { contact, contactFields, fieldLimit, formatContactRequest, vehicles, type ContactField, type ContactKind, type ContactRequest } from "@/lib/contact";
import type { LandingMessages } from "@/lib/localizable";

type Status = "editing" | "sending" | "sent" | "failed";

const inputTypes: Partial<Record<ContactField, string>> = { email: "email", phone: "tel" };
const autoComplete: Partial<Record<ContactField, string>> = {
  name: "name",
  phone: "tel",
  email: "email",
  business: "organization",
  area: "address-level3",
};

/** * Fits a textarea to its text, including browsers without `field-sizing`. */ function grow(area: HTMLTextAreaElement) { area.style.height = "auto"; area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`; }  function Field({ field, form }: { field: ContactField; form: LandingMessages["join"]["form"] }) {
  const id = `contact-${field}`;
  const shared = { id, name: field, required: field !== "message", maxLength: fieldLimit(field) };
  return (
    <div className="contact-field" data-field={field}>
      <label htmlFor={id}>{form.fields[field]}</label>
      {field === "message" ? (
        <textarea {...shared} rows={3} onInput={(event) => grow(event.currentTarget)} />
      ) : field === "vehicle" ? (
        <span className="contact-select"> <select id={id} name={field} required defaultValue="">
          <option value="" disabled>{form.choose}</option>
          {vehicles.map((vehicle) => <option key={vehicle} value={form.vehicles[vehicle]}>{form.vehicles[vehicle]}</option>)}
        </select> <ChevronDown aria-hidden="true" /> </span>
      ) : (
        <input {...shared} type={inputTypes[field] ?? "text"} autoComplete={autoComplete[field]} />
      )}
    </div>
  );
}

/**
 * Email and WhatsApp links with the typed data, offered when the request cannot be sent.
 */
function Fallback({ request, form }: { request: ContactRequest; form: LandingMessages["join"]["form"] }) {
  const { subject, text } = formatContactRequest(request);
  return (
    <div className="contact-fallback" role="alert">
      <p>{form.failed}</p>
      <a href={`mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>{contact.email}</a>
      <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`${subject}\n${text}`)}`} target="_blank" rel="noreferrer">
        WhatsApp {contact.phoneLabel}
      </a>
    </div>
  );
}

function ContactForm({ kind, form }: { kind: ContactKind; form: LandingMessages["join"]["form"] }) {
  const [status, setStatus] = useState<Status>("editing");
  const [request, setRequest] = useState<ContactRequest>({ kind, values: {} });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const { website, ...values } = data;
    setRequest({ kind, values });
    setStatus("sending");
    try {
      const response = await fetch(contact.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, values, website }),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") return <p className="contact-sent" role="status">{form.sent}</p>;

  return (
    <form className="contact-form" onSubmit={submit}>
      {contactFields[kind].map((field) => <Field key={field} field={field} form={form} />)}
      <input className="contact-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="contact-privacy">{form.privacy}</p>
      {status === "failed" && <Fallback request={request} form={form} />}
      <button type="submit" className="landing-action" disabled={status === "sending"}>
        {status === "sending" ? form.sending : form.submit}
      </button>
    </form>
  );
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
  return (
    <Dialog.Root>
      <Dialog.Trigger className="opportunity">
        <span className="opportunity-video"><FeatureVideo source={`/landing/${video}.mp4`} poster={`/landing/${video}-poster.jpg`} /></span>
        <span className="opportunity-icon">{icon}</span>
        <span className="opportunity-title">{title}</span>
        <span className="opportunity-description">{description}</span>
        <span className="landing-action">{action}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay" />
        <Dialog.Content className="contact-dialog">
          <div className="contact-head">
            <Dialog.Title className="contact-title">{title}</Dialog.Title>
            <Dialog.Close className="island-button" aria-label={form.close}>
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="contact-intro">{description}</Dialog.Description>
          <ContactForm kind={kind} form={form} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
