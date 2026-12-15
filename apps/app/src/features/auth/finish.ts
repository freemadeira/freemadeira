import { useRouter } from "expo-router";

import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { celebrate, showToast } from "@/stores/feedback";

/**
 * After signing in with a signer app or a pasted key: say so, a little
 * confetti, and back to where the sign-in started.
 */
export function useFinishSignIn() {
  const router = useRouter();
  const locale = useLocale();
  return (name: string) => {
    showToast(m.auth_signed_in({ name }, { locale }), "success");
    celebrate("small");
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/personal");
    }
  };
}
