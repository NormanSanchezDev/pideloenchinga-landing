import { contact, formatContactRequest, parseContactRequest } from "../lib/contact";

type Env = {
  EMAIL: { send(message: { to: string; from: string; replyTo: string; subject: string; text: string }): Promise<unknown> };
  CONTACT_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const sender = "web@pideloenchinga.com";
const bodyLimit = 8_000;

const reply = (status: number) => Response.json({ ok: status === 200 }, { status });

/**
 * Receives the business and courier forms and forwards them by email.
 *
 * Only same-origin JSON is accepted. A filled `website` honeypot is answered as a success and dropped.
 */
async function handleContact(request: Request, env: Env) {
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415);

  const limited = await env.CONTACT_LIMIT?.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" });
  if (limited && !limited.success) return reply(429);

  if (Number(request.headers.get("content-length")) > bodyLimit) return reply(413);

  const body = await request.text();
  if (body.length > bodyLimit) return reply(413);

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return reply(400);
  }
  if ((payload as { website?: unknown } | null)?.website) return reply(200);

  const parsed = parseContactRequest(payload);
  if (!parsed) return reply(400);

  try {
    await env.EMAIL.send({ to: contact.email, from: sender, replyTo: parsed.values.email!, ...formatContactRequest(parsed) });
  } catch (error) {
    console.error("contact email failed", error);
    return reply(502);
  }
  return reply(200);
}

const worker = {
  fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname !== contact.endpoint) return reply(404);
    return handleContact(request, env);
  },
};

export default worker;
