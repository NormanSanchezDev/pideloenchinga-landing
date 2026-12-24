// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactDialog } from "@/components/landing/contact-dialog";
import { contact, parseContactRequest } from "@/lib/contact";
import { locales } from "@/lib/localizable";
import worker from "@/worker";

const form = locales["es-MX"].messages.join.form;
const courier = {
  kind: "courier",
  values: { name: "Ana", phone: "55 1234 5678", email: "ana@example.com", area: "Roma", vehicle: "Moto", message: "" },
};

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://site.test/api/contact", {
    method: "POST",
    headers: { origin: "https://site.test", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("contact request", () => {
  it("rejects unknown kinds, missing fields and malformed contacts", () => {
    expect(parseContactRequest(courier)?.values.name).toBe("Ana");
    expect(parseContactRequest(null)).toBeNull();
    expect(parseContactRequest({ kind: "other", values: {} })).toBeNull();
    for (const patch of [{ name: " " }, { name: "a\nb" }, { email: "nope" }, { phone: "abc" }, { message: "x".repeat(1001) }]) {
      expect(parseContactRequest({ kind: "courier", values: { ...courier.values, ...patch } })).toBeNull();
    }
  });
});

describe("contact worker", () => {
  const env = () => ({ EMAIL: { send: vi.fn().mockResolvedValue({}) } });

  it("emails a valid request to the business address", async () => {
    const bindings = env();
    expect((await worker.fetch(post(courier), bindings)).status).toBe(200);
    expect(bindings.EMAIL.send).toHaveBeenCalledWith(expect.objectContaining({ to: contact.email, replyTo: "ana@example.com" }));
  });

  it("refuses foreign, malformed, oversized and throttled requests without sending", async () => {
    const bindings = env();
    const status = async (request: Request, extra = {}) => (await worker.fetch(request, { ...bindings, ...extra })).status;
    expect(await status(new Request("https://site.test/api/other"))).toBe(404);
    expect(await status(new Request("https://site.test/api/contact"))).toBe(405);
    expect(await status(post(courier, { origin: "https://evil.test" }))).toBe(403);
    expect(await status(post(courier, { "content-type": "text/plain" }))).toBe(415);
    expect(await status(post(courier), { CONTACT_LIMIT: { limit: async () => ({ success: false }) } })).toBe(429);
    expect(await status(post("x".repeat(9000)))).toBe(413);
    expect(await status(post("{"))).toBe(400);
    expect(await status(post({ kind: "courier", values: {} }))).toBe(400);
    expect(await status(post({ ...courier, website: "spam" }))).toBe(200);
    expect(bindings.EMAIL.send).not.toHaveBeenCalled();
  });

  it("reports a delivery failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const bindings = { EMAIL: { send: vi.fn().mockRejectedValue(new Error("down")) } };
    expect((await worker.fetch(post(courier), bindings)).status).toBe(502);
  });
});

describe("contact dialog", () => {
  const open = (kind: "merchant" | "courier") => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<ContactDialog kind={kind} title="Title" description="Text" action="Open" icon={null} video="comercio" form={form} />);
    fireEvent.click(screen.getByRole("button", { name: /Open/ }));
  };

  it("asks for every courier field and confirms the delivery", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetcher);
    open("courier");
    for (const field of ["name", "phone", "email", "area", "vehicle"] as const) {
      expect((screen.getByLabelText(form.fields[field]) as HTMLInputElement).required).toBe(true);
    }
    fireEvent.submit(screen.getByRole("button", { name: form.submit }).closest("form")!);
    expect((await screen.findByRole("status")).textContent).toBe(form.sent);
    expect(fetcher).toHaveBeenCalledWith(contact.endpoint, expect.objectContaining({ method: "POST" }));
  });

  it("offers email and WhatsApp when sending fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    open("merchant");
    fireEvent.change(screen.getByLabelText(form.fields.business), { target: { value: "Tienda" } });
    fireEvent.submit(screen.getByRole("button", { name: form.submit }).closest("form")!);
    const alert = await screen.findByRole("alert");
    const links = [...alert.querySelectorAll("a")].map((link) => link.href);
    expect(links[0]).toContain(`mailto:${contact.email}`);
    expect(links[1]).toContain(`wa.me/${contact.whatsapp}`);
  });
});
