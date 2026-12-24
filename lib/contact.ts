export const contact = {
  email: "contacto@pideloenchinga.com",
  whatsapp: "525661518473",
  phoneLabel: "+52 56 6151 8473",
  endpoint: "/api/contact",
} as const;

export const contactFields = {
  merchant: ["business", "category", "name", "phone", "email", "area", "message"],
  courier: ["name", "phone", "email", "area", "vehicle", "message"],
} as const;

export const vehicles = ["motorcycle", "bicycle", "car", "walking"] as const;

export type ContactKind = keyof typeof contactFields;
export type ContactField = (typeof contactFields)[ContactKind][number];
export type ContactRequest = { kind: ContactKind; values: Partial<Record<ContactField, string>> };

export const fieldLimit = (field: ContactField) => (field === "message" ? 1000 : 120);

/**
 * Validates an untrusted payload and keeps only the known, trimmed fields.
 *
 * Every field except `message` is required. Returns `null` when the payload is not acceptable.
 */
export function parseContactRequest(payload: unknown): ContactRequest | null {
  const { kind, values } = (payload ?? {}) as { kind?: unknown; values?: Record<string, unknown> };
  if ((kind !== "merchant" && kind !== "courier") || typeof values !== "object" || values === null) return null;

  const clean: ContactRequest["values"] = {};
  for (const field of contactFields[kind]) {
    const raw = values[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > fieldLimit(field) || (!value && field !== "message")) return null;
    if (field !== "message" && /[\r\n]/.test(value)) return null;
    clean[field] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email!) || !/^\+?[\d\s()-]{8,20}$/.test(clean.phone!)) return null;
  return { kind, values: clean };
}

/**
 * Plain text version of a request, shared by the outgoing email and the fallback links.
 */
export function formatContactRequest({ kind, values }: ContactRequest) {
  const subject = kind === "merchant" ? `Nuevo negocio: ${values.business}` : `Solicitud de repartidor: ${values.name}`;
  const text = contactFields[kind].map((field) => `${field}: ${values[field] || "-"}`).join("\n");
  return { subject, text };
}
