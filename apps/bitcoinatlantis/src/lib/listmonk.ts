import type { Locale } from "@freemadeira/i18n";
import {
  LISTMONK_URL,
  LISTMONK_WAITLIST_EN,
  LISTMONK_WAITLIST_PT,
} from "astro:env/server";

// The waitlist lives in Listmonk on the VPS, one list per language, so the
// ticket email goes out in the language each person signed up in.
const waitlists: Record<Locale, string | undefined> = {
  en: LISTMONK_WAITLIST_EN,
  pt: LISTMONK_WAITLIST_PT,
};

/**
 * Adds someone to the waitlist through Listmonk's public subscription API,
 * which takes public lists only and needs no credentials. Someone already on
 * the list is added again without an error, so nothing tells the two apart.
 * Without a name, Listmonk takes the part of the email before the @.
 */
export async function joinWaitlist(
  locale: Locale,
  email: string,
  name: string
): Promise<boolean> {
  const list = waitlists[locale];
  if (!(LISTMONK_URL && list)) {
    console.error("LISTMONK_URL or the waitlist's list UUID is not set");
    return false;
  }
  try {
    const response = await fetch(
      new URL("/api/public/subscription", LISTMONK_URL),
      {
        body: JSON.stringify({ email, list_uuids: [list], name }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!response.ok) {
      console.error(
        "Listmonk refused a waitlist sign-up",
        response.status,
        await response.text()
      );
    }
    return response.ok;
  } catch (error) {
    console.error("Listmonk can't be reached", error);
    return false;
  }
}
