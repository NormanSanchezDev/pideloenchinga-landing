// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { sileo } from "sileo";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactDialog } from "@/components/landing/contact-dialog";
import { contact, parseContactRequest } from "@/lib/contact";
import { locales } from "@/lib/localizable";
import worker from "@/worker";

vi.mock("sileo", () => ({ sileo: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

const form = locales["es-MX"].messages.join.form;
const courier = {
  kind: "courier",
  values: {
    name: "Ana", paternal: "López", maternal: "", email: "ana@example.com", phone: "55 1234 5678",
    postalCode: "56700", state: "México", municipality: "Tlalmanalco", neighborhood: "Magisterial",
    street: "Juárez", exterior: "12", interior: "", message: "Quiero repartir",
  },
};

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://site.test/api/contact", {
    method: "POST",
    headers: { origin: "https://site.test", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("contact request", () => {
  it("rejects unknown kinds, missing fields and malformed contacts", () => {
    expect(parseContactRequest(courier)?.values.name).toBe("Ana");
    expect(parseContactRequest(null)).toBeNull();
    expect(parseContactRequest({ kind: "other", values: {} })).toBeNull();
    for (const patch of [{ name: " " }, { name: "a\nb" }, { paternal: "" }, { email: "nope" }, { email: "a@b.c" }, { phone: "55 1234 567" }, { phone: "55 1234 56789" }, { postalCode: "5670" }, { message: "" }, { message: "x".repeat(1001) }]) {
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

  const type = (field: keyof typeof form.fields, value: string) =>
    fireEvent.change(screen.getByLabelText(form.fields[field]), { target: { value } });
  const stubCatalogue = () => {
    const fetcher = vi.fn(async (url: string) => ({
      ok: true,
      json: async () => (url === "/cp/56.json" ? { "56700": ["México", "Tlalmanalco", ["Magisterial"]] } : {}),
    }));
    vi.stubGlobal("fetch", fetcher);
    return fetcher;
  };

  it("fills the address from the postal code and sends the application", async () => {
    const fetcher = stubCatalogue();
    open("courier");
    expect(screen.queryByLabelText("Vehículo")).toBeNull();
    expect((screen.getByLabelText(`${form.fields.maternal} ${form.optional}`) as HTMLInputElement).required).toBe(false);
    expect((screen.getByLabelText(form.fields.message) as HTMLTextAreaElement).required).toBe(true);
    const phone = screen.getByLabelText(form.fields.phone) as HTMLInputElement;
    fireEvent.input(phone, { target: { value: "+52 56 6151 8473" } });
    expect(phone.value).toBe("56 6151 8473");
    fireEvent.input(phone, { target: { value: "56615184739999999" } });
    expect(phone.value).toBe("56 6151 8473");
    type("postalCode", "56700abc");
    expect(((await screen.findByLabelText(form.fields.state)) as HTMLInputElement).value).toBe("México");
    expect((screen.getByLabelText(form.fields.municipality) as HTMLInputElement).value).toBe("Tlalmanalco");
    expect(screen.queryByLabelText(form.fields.street)).toBeNull();
    for (const field of ["state", "municipality"] as const) {
      expect(screen.getByLabelText(form.fields[field]).hasAttribute("inert")).toBe(true);
    }
    expect(phone.placeholder).toBe(form.placeholders.phone);
    type("neighborhood", "Magisterial");
    expect(screen.getByLabelText(form.fields.street)).toBeTruthy();
    fireEvent.submit(screen.getByRole("button", { name: form.submit }).closest("form")!);
    await vi.waitFor(() => expect(sileo.success).toHaveBeenCalledWith({ title: form.sentTitle, description: form.sent }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(fetcher).toHaveBeenCalledWith(contact.endpoint, expect.objectContaining({ method: "POST" }));
  });

  it("lets the address be typed when the code or the neighborhood is not listed", async () => {
    stubCatalogue();
    open("courier");
    type("postalCode", "56700");
    await screen.findByLabelText(form.fields.state);
    type("neighborhood", "__other");
    expect(screen.getByLabelText(form.fields.neighborhood).tagName).toBe("INPUT");
    type("postalCode", "99999");
    await vi.waitFor(() => expect(sileo.warning).toHaveBeenCalledWith({ title: form.notFoundTitle, description: form.notFound }));
    expect((screen.getByLabelText(form.fields.state) as HTMLInputElement).readOnly).toBe(false);
  });

  it("offers email and WhatsApp when sending fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    open("merchant");
    fireEvent.change(screen.getByLabelText(form.fields.business), { target: { value: "Tienda" } });
    fireEvent.submit(screen.getByRole("button", { name: form.submit }).closest("form")!);
    await vi.waitFor(() => expect(sileo.error).toHaveBeenCalled());
    expect(screen.getByRole("dialog")).toBeTruthy();
    const { container: alert } = render(<>{vi.mocked(sileo.error).mock.calls[0][0].description}</>);
    const links = [...alert.querySelectorAll("a")].map((link) => link.href);
    expect(links[0]).toContain(`mailto:${contact.email}`);
    expect(links[1]).toContain(`wa.me/${contact.whatsapp}`);
  });
});
