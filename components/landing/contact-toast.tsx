import { sileo } from "sileo";
import { contact, formatContactRequest, type ContactRequest } from "@/lib/contact";
import type { LandingMessages } from "@/lib/localizable";

type Form = LandingMessages["join"]["form"];

const readingTime = 20_000;

export function notifySent(form: Form) {
  sileo.success({ title: form.sentTitle, description: form.sent });
}

export function notifyUnknownPostalCode(form: Form) {
  sileo.warning({ title: form.notFoundTitle, description: form.notFound });
}

/**
 * Error toast that stays long enough to pick email or WhatsApp with the typed data.
 */
export function notifyFailed(request: ContactRequest, form: Form) {
  const { subject, text } = formatContactRequest(request);
  sileo.error({
    title: form.failedTitle,
    duration: readingTime,
    autopilot: { collapse: readingTime },
    description: (
      <div className="contact-fallback" onPointerDown={(event) => event.stopPropagation()}>
        <p>{form.failed}</p>
        <a href={`mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>{contact.email}</a>
        <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`${subject}\n${text}`)}`} target="_blank" rel="noreferrer">
          WhatsApp {contact.phoneLabel}
        </a>
      </div>
    ),
  });
}
