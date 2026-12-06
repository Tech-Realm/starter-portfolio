// Contact form logic, kept free of the DOM so it can be tested with Node (see scripts/test.mjs).

// THE SEAM. Leave empty and the form runs as a demo: it validates, then shows the payload it would send.
// To go live, set this to the address of your form handler (your own endpoint or a form service).
// It receives a POST with a JSON body shaped like buildPayload() below and should answer with a 2xx status.
// A handler on another domain also needs that origin added to `connect-src` in assets/render.js (the CSP).
export const ENDPOINT = "";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Returns { ok, errors, values }. errors has one plain sentence per invalid field.
export function validate(fields) {
  const values = {
    name: String(fields.name ?? "").trim(),
    email: String(fields.email ?? "").trim(),
    topic: String(fields.topic ?? "").trim(),
    message: String(fields.message ?? "").trim(),
  };
  const errors = {};
  if (!values.name) errors.name = "Add your name so I know who is writing.";
  else if (values.name.length > 80) errors.name = "Keep the name under 80 characters.";
  if (!values.email) errors.email = "Add an email address so I can reply.";
  else if (!EMAIL.test(values.email) || values.email.length > 120) errors.email = "That email address looks incomplete. Check it for typos.";
  if (!values.message) errors.message = "Write a sentence or two about the project.";
  else if (values.message.length < 20) errors.message = "A little more detail helps. Aim for at least 20 characters.";
  else if (values.message.length > 2000) errors.message = "Keep the message under 2,000 characters.";
  return { ok: Object.keys(errors).length === 0, errors, values };
}

// The exact object that is posted to ENDPOINT.
export function buildPayload(values, now = new Date()) {
  return {
    name: values.name,
    email: values.email,
    topic: values.topic || "Not specified",
    message: values.message,
    source: "portfolio-contact-form",
    sentAt: now.toISOString(),
  };
}

// The same message as a mailto: link, for people who would rather use their own email app.
export function mailtoHref(to, payload) {
  const subject = `${payload.topic}: ${payload.name}`;
  const body = `${payload.message}\n\n${payload.name}\n${payload.email}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Sends the payload, or reports demo mode when no endpoint is set. Throws on a failed request.
export async function send(payload, endpoint = ENDPOINT, fetcher = globalThis.fetch) {
  if (!endpoint) return { mode: "demo" };
  const res = await fetcher(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`The server answered ${res.status}.`);
  return { mode: "sent" };
}
