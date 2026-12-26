import { arrivalTimes } from "@/lib/arrival-window";
import { addDateKeyDays, formatWarsawDateKey } from "@/lib/date-key";

/** Possible requested arrivals only. This does not claim free capacity or a confirmed booking. */
export function arrivalPreferences(now: Date, days: number, blocked: ReadonlySet<string>) {
  const today = formatWarsawDateKey(now);
  const preferences: { date: string; time: string }[] = [];
  for (let d = 0; d < days; d++) {
    const date = addDateKeyDays(today, d);
    if (!date) continue;
    for (const time of arrivalTimes(date, now)) {
      if (!blocked.has(date + "|" + time)) preferences.push({ date, time });
    }
  }
  return preferences;
}
