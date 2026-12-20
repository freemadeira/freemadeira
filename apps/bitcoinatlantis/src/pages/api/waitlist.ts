import { defaultLocale, isLocale } from "@freemadeira/i18n";
import type { APIRoute } from "astro";

import { routes } from "@/i18n/routes";
import { joinWaitlist } from "@/lib/listmonk";

export const prerender = false;

// What browsers take in type="email", roughly: something@something.tld.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

type Outcome = "failed" | "invalid" | "joined";

const isJson = (request: Request) =>
  request.headers.get("content-type")?.includes("application/json") ?? false;

async function fieldsOf(request: Request): Promise<Record<string, unknown>> {
  if (isJson(request)) {
    return (await request.json().catch(() => ({}))) as Record<string, unknown>;
  }
  const form = await request.formData().catch(() => new FormData());
  return Object.fromEntries(form);
}

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

/**
 * Adds an email, and a name or pseudonym if given, to the waitlist in the
 * language of the page it came from. The form posts JSON. Without JavaScript
 * the browser posts the form itself and is sent back to the page, where
 * #joined or #failed shows how it went.
 */
export const POST: APIRoute = async ({ request }) => {
  const fields = await fieldsOf(request);
  const locale = isLocale(fields.locale) ? fields.locale : defaultLocale;
  const email = text(fields.email);

  let outcome: Outcome;
  if (text(fields.website)) {
    // Only bots fill in the hidden field, and they're told it worked.
    outcome = "joined";
  } else if (email.length > 254 || !EMAIL.test(email)) {
    outcome = "invalid";
  } else {
    const name = text(fields.name).slice(0, 100);
    outcome = (await joinWaitlist(locale, email, name)) ? "joined" : "failed";
  }

  if (!isJson(request)) {
    const page = routes.waitlist[locale];
    const hash = outcome === "joined" ? "#joined" : "#failed";
    return Response.redirect(new URL(page + hash, request.url), 303);
  }
  const status = { failed: 503, invalid: 400, joined: 200 }[outcome];
  return Response.json({ outcome }, { status });
};
