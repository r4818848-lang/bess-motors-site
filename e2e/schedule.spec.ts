import { expect, test } from "@playwright/test";

import { arrivalPreferences } from "../src/lib/arrival-preferences";

function weekday(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

function nextDate(targetWeekday: number): string {
  const start = new Date();
  for (let add = 2; add < 21; add += 1) {
    const day = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + add, 12));
    if (day.getUTCDay() === targetWeekday) return day.toISOString().slice(0, 10);
  }
  throw new Error(`no weekday ${targetWeekday}`);
}

test("unverified calendars never report free slots, even for long jobs", async ({ request }) => {
  for (const query of ["days=21", "days=21&duration=120"]) {
    const res = await request.get(`/api/appointments/availability?${query}`);
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["cache-control"]).toContain("no-store");
    const body = await res.json();
    expect(body).toMatchObject({ verified: false, slots: [], available: [] });
    expect(Array.isArray(body.preferences)).toBe(true);
    if (!body.kind) expect(body.preferences).toEqual([]);
    for (const row of body.preferences) {
      expect(Object.keys(row).sort()).toEqual(["date", "time"]);
      expect(weekday(row.date)).not.toBe(0);
    }
  }
});

const fixtureNow = new Date("2026-11-02T09:05:00Z");
test("arrival preferences follow the workshop clock and exclude held times", () => {
  const rows = arrivalPreferences(fixtureNow, 21, new Set(["2026-11-02|11:00"]));
  expect(rows[0]).toEqual({ date: "2026-11-02", time: "10:30" });
  expect(rows).not.toContainEqual({ date: "2026-11-02", time: "11:00" });
  const dates = [...new Set(rows.map((row) => row.date))];
  for (const date of dates) {
    expect(weekday(date)).not.toBe(0);
  }

  const saturday = [...dates].reverse().find((date) => weekday(date) === 6);
  const friday = [...dates].reverse().find((date) => weekday(date) === 5);
  expect(saturday).toBeTruthy();
  expect(friday).toBeTruthy();

  const saturdayTimes = rows.filter((row) => row.date === saturday).map((row) => row.time);
  expect(saturdayTimes[0]).toBe("09:00");
  expect(saturdayTimes.at(-1)).toBe("13:30");
  expect(saturdayTimes).not.toContain("14:00");

  const fridayTimes = rows.filter((row) => row.date === friday).map((row) => row.time);
  expect(fridayTimes[0]).toBe("09:00");
  expect(fridayTimes.at(-1)).toBe("17:30");
  expect(fridayTimes).not.toContain("18:00");
  expect(fridayTimes).toContain("13:30");
});

test("the last possible arrival is a preference, independent of job duration", () => {
  const rows = arrivalPreferences(fixtureNow, 21, new Set());
  const dates = [...new Set(rows.map((row) => row.date))];
  const monday = [...dates].reverse().find((date) => weekday(date) === 1);
  expect(monday).toBeTruthy();
  const weekdayTimes = rows.filter((row) => row.date === monday).map((row) => row.time);
  expect(weekdayTimes).toContain("17:30");
  expect(weekdayTimes).not.toContain("18:00");
});

test("API rejects closed and overrun times", async ({ request, baseURL }) => {
  expect(new URL(baseURL!).hostname).toMatch(/^(127\.0\.0\.1|localhost)$/);
  const monday = nextDate(1);
  const saturday = nextDate(6);
  const sunday = nextDate(0);

  const cases: { date: string; time: string; durationMinutes?: number; error: string }[] = [
    { date: monday, time: "08:00", error: "before_open" },
    { date: nextDate(5), time: "18:00", error: "after_close" },
    { date: saturday, time: "14:00", error: "after_close" },
    { date: sunday, time: "10:00", error: "closed_sunday" },
  ];

  for (const item of cases) {
    const res = await request.post("/api/appointments", {
      data: {
        id: `apt-schedule-reject-${item.date}-${item.time}`,
        date: item.date,
        time: item.time,
        durationMinutes: item.durationMinutes,
        clientPhone: "+48111222333",
        clientName: "Schedule test",
        serviceIds: ["diagnostic"],
        comment: "schedule rejection test",
      },
    });
    expect(res.status(), `${item.date} ${item.time}`).toBe(400);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toBe(item.error);
  }
});
