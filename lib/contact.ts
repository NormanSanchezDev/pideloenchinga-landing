export const contact = {
  email: "contacto@pideloenchinga.com",
  whatsapp: "525661518473",
  phoneLabel: "+52 56 6151 8473",
  endpoint: "/api/contact",
} as const;

export const contactFields = {
  merchant: ["business", "category", "name", "phone", "email", "area", "message"],
  courier: ["name", "paternal", "maternal", "email", "phone", "postalCode", "state", "municipality", "neighborhood", "street", "exterior", "interior", "message"],
} as const;

export type ContactKind = keyof typeof contactFields;
export type ContactField = (typeof contactFields)[ContactKind][number];
export type ContactRequest = { kind: ContactKind; values: Partial<Record<ContactField, string>> };

/**
 * Sources shared by the server check and the inputs' `pattern` attribute, so hyphens stay escaped
 * inside character classes as the `v` flag of `pattern` requires.
 */
export const emailPattern = "[A-Za-z0-9._%+\\-]+@[A-Za-z0-9](?:[A-Za-z0-9\\-]*[A-Za-z0-9])?(?:\\.[A-Za-z0-9\\-]+)*\\.[A-Za-z]{2,}";
export const phonePattern = "\\d{2} ?\\d{4} ?\\d{4}";
export const postalCodePattern = "\\d{5}";

const formats: Partial<Record<ContactField, RegExp>> = {
  email: new RegExp(`^${emailPattern}$`),
  phone: new RegExp(`^${phonePattern}$`),
  postalCode: new RegExp(`^${postalCodePattern}$`),
};

const labels: Record<ContactField, string> = {
  business: "Negocio",
  category: "Giro",
  name: "Nombre",
  paternal: "Apellido paterno",
  maternal: "Apellido materno",
  email: "Correo",
  phone: "Teléfono o WhatsApp",
  area: "Colonia o zona",
  postalCode: "Código postal",
  state: "Estado",
  municipality: "Municipio",
  neighborhood: "Colonia",
  street: "Calle",
  exterior: "Número exterior",
  interior: "Número interior",
  message: "Mensaje",
};

export const fieldLimit = (field: ContactField) => (field === "message" ? 1000 : 120);

export const isOptional = (kind: ContactKind, field: ContactField) =>
  field === "maternal" || field === "interior" || (kind === "merchant" && field === "message");

/**
 * Keeps up to ten digits, dropping a pasted `52` country code, and groups them as `56 1234 5678`.
 */
export function formatPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("52") ? digits.slice(2) : digits.slice(0, 10);
  return [local.slice(0, 2), local.slice(2, 6), local.slice(6)].filter(Boolean).join(" ");
}

/**
 * Validates an untrusted payload and keeps only the known, trimmed fields.
 *
 * Returns `null` when a required field is missing or any field is malformed.
 */
export function parseContactRequest(payload: unknown): ContactRequest | null {
  const { kind, values } = (payload ?? {}) as { kind?: unknown; values?: Record<string, unknown> };
  if ((kind !== "merchant" && kind !== "courier") || typeof values !== "object" || values === null) return null;

  const clean: ContactRequest["values"] = {};
  for (const field of contactFields[kind]) {
    const raw = values[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > fieldLimit(field) || (!value && !isOptional(kind, field))) return null;
    if (field !== "message" && /[\r\n]/.test(value)) return null;
    if (value && formats[field] && !formats[field].test(value)) return null;
    clean[field] = value;
  }
  return { kind, values: clean };
}

/**
 * Plain text version of a request, shared by the outgoing email and the fallback links.
 */
export function formatContactRequest({ kind, values }: ContactRequest) {
  const subject = kind === "merchant" ? `Nuevo negocio: ${values.business}` : `Solicitud de repartidor: ${values.name} ${values.paternal}`;
  const text = contactFields[kind].map((field) => `${labels[field]}: ${values[field] || "-"}`).join("\n");
  return { subject, text };
}
