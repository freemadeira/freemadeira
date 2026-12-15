import { useRouter } from "expo-router";

import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";

/**
 * Opens the sign-in sheet, saying what signing in unlocks ("Sign in to
 * message sellers"): by default, messaging sellers and posting listings.
 */
export function useOpenSignIn() {
  const router = useRouter();
  const locale = useLocale();
  return (action: string = m.ts_sign_in_reason({}, { locale })) =>
    router.push({
      params: { reason: m.common_sign_in_to({ action }, { locale }) },
      pathname: "/sign-in",
    });
}
