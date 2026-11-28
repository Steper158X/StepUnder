export type SleepTimeDraft = { hour: string; minute: string; period: "AM" | "PM" };

export function nextSleepTime(draft: SleepTimeDraft, now: number) {
  const { hour, minute, period } = draft;
  const hours = Number(hour);
  const minutes = Number(minute);
  if (!/^\d{1,2}$/.test(hour) || hours < 1 || hours > 12 ||
      !/^\d{1,2}$/.test(minute) || minutes > 59) {
    return { status: "invalid" } as const;
  }

  const hour24 = hours % 12 + (period === "PM" ? 12 : 0);
  const date = new Date(now);
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();

  for (const day of ["today", "tomorrow", "later"] as const) {
    const dayOfMonth = d + (day === "today" ? 0 : day === "tomorrow" ? 1 : 2);
    const start = new Date(y, m, dayOfMonth, hour24, minutes);
    if (start.getHours() !== hour24 || start.getMinutes() !== minutes) continue;
    if (+start > now) return { status: "ready", day, deadline: +start } as const;

    // A fall-back transition can repeat the same local time later that day.
    const nextDay = new Date(y, m, dayOfMonth + 1, hour24, minutes);
    const overlap = nextDay.getTimezoneOffset() - start.getTimezoneOffset();
    if (overlap > 0) {
      const second = new Date(+start + overlap * 60_000);
      if (+second > now && second.getDate() === start.getDate() &&
          second.getHours() === hour24 && second.getMinutes() === minutes) {
        return { status: "ready", day, deadline: +second } as const;
      }
    }
  }

  return { status: "unavailable" } as const;
}
