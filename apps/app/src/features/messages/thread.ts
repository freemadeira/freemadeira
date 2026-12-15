/**
 * A chat's rows: a day label before each new day, and each message knowing
 * whether it starts or ends a run from the same sender, so bubbles can
 * hug and only the last of a run shows its time.
 */

export interface ThreadEntry {
  /** ISO date-time. */
  at: string;
  fromMe: boolean;
  /** Stable across sending: a sent message keeps its draft's key. */
  key: string;
  /** Still on its way. */
  pending: boolean;
  text: string;
}

export type ThreadItem =
  | { at: string; key: string; kind: "day" }
  | {
      entry: ThreadEntry;
      first: boolean;
      key: string;
      kind: "message";
      last: boolean;
    };

/** `entries` oldest first; `dayOf` names the day an ISO date falls on. */
export const threadItems = (
  entries: readonly ThreadEntry[],
  dayOf: (iso: string) => string
): ThreadItem[] => {
  const items: ThreadItem[] = [];
  for (const [index, entry] of entries.entries()) {
    const previous = entries[index - 1];
    const next = entries[index + 1];
    const day = dayOf(entry.at);
    const newDay = previous === undefined || dayOf(previous.at) !== day;
    if (newDay) {
      items.push({ at: entry.at, key: `day-${day}`, kind: "day" });
    }
    const continues = !newDay && previous?.fromMe === entry.fromMe;
    const continued =
      next !== undefined &&
      next.fromMe === entry.fromMe &&
      dayOf(next.at) === day;
    items.push({
      entry,
      first: !continues,
      key: entry.key,
      kind: "message",
      last: !continued,
    });
  }
  return items;
};

/** A message from the thread, as the data source has it. */
export interface ThreadMessage {
  at: string;
  fromMe: boolean;
  id: string;
  text: string;
}

/** A message sent from this screen, until the thread has it. */
export interface Outgoing {
  at: string;
  /** Its key, kept once it's sent. */
  id: string;
  /** The id the thread knows it by, once it's sent. */
  sentId?: string;
  text: string;
}

/**
 * The thread with what's been sent from this screen: drafts the thread
 * doesn't have yet follow it, and a sent one keeps its draft's key, so its
 * bubble stays put when the thread catches up.
 */
export const mergeThread = (
  thread: readonly ThreadMessage[],
  outbox: readonly Outgoing[]
): ThreadEntry[] => {
  const sentKeys = new Map(
    outbox.flatMap((each) =>
      each.sentId === undefined ? [] : [[each.sentId, each.id] as const]
    )
  );
  const known = new Set(thread.map((message) => message.id));
  return [
    ...thread.map((message) => ({
      at: message.at,
      fromMe: message.fromMe,
      key: sentKeys.get(message.id) ?? message.id,
      pending: false,
      text: message.text,
    })),
    ...outbox
      .filter((each) => each.sentId === undefined || !known.has(each.sentId))
      .map((each) => ({
        at: each.at,
        fromMe: true,
        key: each.id,
        pending: each.sentId === undefined,
        text: each.text,
      })),
  ];
};

/** Newest first, for a list that starts at the bottom. */
export const newestFirst = <T>(items: readonly T[]): T[] => {
  const out: T[] = [];
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];
    if (item !== undefined) {
      out.push(item);
    }
  }
  return out;
};
