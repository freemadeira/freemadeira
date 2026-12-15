import { useRef, useState } from "react";

import { useSendMessage } from "@/data/queries";
import type { Outgoing } from "@/features/messages/thread";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";

/** Drafts sent from this screen carry keys with this prefix. */
export const LOCAL = "local-";

const now = () => new Date().toISOString();

/**
 * Sending, optimistically: a message shows the moment it's sent, learns its
 * id once the source has it, and goes again with a toast if it fails.
 */
export function useOutbox(peer: string) {
  const locale = useLocale();
  const send = useSendMessage(peer);
  const [outbox, setOutbox] = useState<readonly Outgoing[]>([]);
  const drafts = useRef(0);

  const sendText = async (text: string) => {
    drafts.current += 1;
    const key = `${LOCAL}${drafts.current}`;
    setOutbox((current) => [...current, { at: now(), id: key, text }]);
    try {
      const message = await send.mutateAsync(text);
      setOutbox((current) =>
        current.map((each) =>
          each.id === key ? { ...each, sentId: message.id } : each
        )
      );
    } catch {
      setOutbox((current) => current.filter((each) => each.id !== key));
      showToast(m.msg_failed({}, { locale }), "error");
    }
  };

  return { outbox, send: sendText };
}
