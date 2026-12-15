import type { AppEvent } from "@/data/types";
import { addToCalendar } from "@/features/home/calendar";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";

/** Adds an event to the person's calendar, and says so when it can't. */
export function useAddToCalendar() {
  const locale = useLocale();
  return async (event: AppEvent) => {
    const result = await addToCalendar(event);
    if (result === "downloaded") {
      showToast(m.calendar_downloaded({}, { locale }), "success");
    } else if (result === "failed") {
      showToast(m.calendar_failed({}, { locale }), "error");
    }
  };
}
