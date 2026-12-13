import { notifyAdminTelegram } from "@/lib/server/telegram-api";
import type { Database } from "@/lib/store";
import { normalizePhone } from "@/lib/auth";
import { telegramText } from "@/lib/service-leads";

export async function runInactiveClientsReport(
  db: Database,
  months = 6
): Promise<{ count: number }> {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  const cutoffKey = cutoff.toISOString().slice(0, 10);

  const rows: string[] = [];
  for (const u of db.users.filter((x) => x.role === "client")) {
    const orders = db.workOrders
      .filter((o) => o.userId === u.id && o.status === "delivered" && o.completedAt)
      .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
    const last = orders[0];
    if (!last?.completedAt || last.completedAt >= cutoffKey) continue;
    rows.push(
      `• ${telegramText(u.name,80)} — ${telegramText(normalizePhone(u.phone) || u.phone,30)} — ${telegramText(last.completedAt,10)}`
    );
  }

  if (rows.length) {
    await notifyAdminTelegram(
      [
        `📭 <b>Klienci nieaktywni (${months}+ mies.)</b>`,
        `Liczba: <b>${rows.length}</b>`,
        "",
        ...rows.slice(0, 15),
        rows.length > 15 ? `… +${rows.length - 15}` : "",
      ].join("\n")
    );
  }

  return { count: rows.length };
}
