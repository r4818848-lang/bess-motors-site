import { cloudMutateCrmStore } from "@/lib/server/crm-cloud-mutate";
import { sendTelegramMessage, editTelegramMessageDetailed, type InlineKeyboardMarkup } from "@/lib/server/telegram-api";
import { applyLeadAction, leadStatusLabel, formatLeadMessage, telegramText } from "@/lib/service-leads";
import type { LeadStatus, ServiceLead } from "@/lib/store";
import { loadCrmFromCloud } from "./crm-actions";
import { calendarAppUrl } from "./staff-calendar-bot";

const STATUSES: LeadStatus[] = ["new", "processing", "booked", "no_answer", "declined", "done"];

function isStatus(value: string): value is LeadStatus {
  return (STATUSES as string[]).includes(value);
}

function leadName(lead: ServiceLead): string {
  const name = [lead.firstName, lead.lastName].filter(Boolean).join(" ").trim();
  const car = [lead.make, lead.model].filter(Boolean).join(" ").trim();
  const person = /^(?:klient|клиент|client)?[ +()\d-]*$/i.test(name) ? "" : name;
  return Array.from(new Set([person, car, lead.phone].filter(Boolean))).join(" · ") || "Заявка";
}

function statusKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "Новые", callback_data: "leads:new" },
        { text: "В обработке", callback_data: "leads:processing" },
      ],
      [
        { text: "Записаны", callback_data: "leads:booked" },
        { text: "Не дозвонились", callback_data: "leads:no_answer" },
      ],
      [
        { text: "Отказались", callback_data: "leads:declined" },
        { text: "Обработанные", callback_data: "leads:done" },
      ],
    ],
  };
}

function leadKeyboard(lead: ServiceLead): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "Позвонил", callback_data: `lc:${lead.id}` },
        { text: "Написал SMS", callback_data: `ls:${lead.id}` },
      ],
      [
        { text: "Не отвечает", callback_data: `ln:${lead.id}` },
        { text: "Перезвонить позже", callback_data: `ll:${lead.id}` },
      ],
      [{ text: "Записать", web_app: { url: calendarAppUrl(undefined, { leadId: lead.id }) } }],
      [
        { text: "Отказ", callback_data: `lx:${lead.id}` },
        { text: "Обработана", callback_data: `ld:${lead.id}` },
      ],
      [
        { text: "Звонок был", callback_data: `ly:${lead.id}:call` },
        { text: "SMS отправлено", callback_data: `ly:${lead.id}:sms` },
      ],
      [{ text: "← К заявкам", callback_data: `leads:${lead.status}` }],
    ],
  };
}

function leadText(lead: ServiceLead): string {
  return formatLeadMessage(lead, "Заявка · " + leadStatusLabel(lead.status));
}

export async function sendLeadDemo(chatId: number): Promise<void> {
  const now = new Date().toISOString();
  const demo: ServiceLead = {
    id: "demo", createdAt: now, updatedAt: now, firstName: "Алексей", lastName: "",
    phone: "+48 XXX XXX XXX", make: "Toyota", model: "Prius 20", vin: "", plate: "",
    services: [{ label: "Замена масла и масляного фильтра", priceText: "80 zł" }],
    totalText: "80 zł", desiredDate: "", desiredTime: "11:00",
    comment: "Масло и фильтр привезу с собой.", siteLocale: "ru", source: "website",
    sourceUrl: "", status: "new", managerId: "", contacts: [], notifyStatus: "sent", notifyAttempts: 0,
  };
  await sendTelegramMessage(chatId, formatLeadMessage(demo, "ТЕСТ · Новая заявка"));
}

// Keep real incoming notifications separate from the interactive inbox.
async function screen(chatId: number, messageId: number | undefined, text: string, keyboard: InlineKeyboardMarkup) {
  if (!messageId) return sendTelegramMessage(chatId, text, keyboard);
  const edit = await editTelegramMessageDetailed(chatId, messageId, text, keyboard);
  if (!edit.ok) console.warn("Lead menu edit failed", messageId);
}

export async function sendLeadInbox(chatId: number, status: LeadStatus = "new", requestedPage = 0, messageId?: number): Promise<void> {
  const db = await loadCrmFromCloud();
  if (!db) {
    await screen(chatId, messageId, "☁️ CRM недоступна.", statusKeyboard());
    return;
  }
  const all = (db.leads ?? []).filter((lead) => lead.status === status).reverse();
  const size = 12;
  const pages = Math.max(1, Math.ceil(all.length / size));
  const page = Math.min(requestedPage, pages - 1);
  const rows = all.slice(page * size, (page + 1) * size);
  const lines = [`📥 <b>${leadStatusLabel(status)} · ${all.length}</b>`];
  if (pages > 1) lines.push(`Страница ${page + 1} из ${pages}`);
  if (!rows.length) lines.push("В этой категории заявок нет.");
  const keyboard = statusKeyboard();
  for (const lead of rows) {
    const service = lead.services?.find(item => item.label && item.label !== "Не указано")?.label;
    const label = [leadName(lead), service].filter(Boolean).join(" · ");
    keyboard.inline_keyboard.push([{ text: label.slice(0, 95), callback_data: `lo:${lead.id}` }]);
  }
  const nav = [];
  if (page > 0) nav.push({ text: "← Назад", callback_data: `leads:${status}:${page - 1}` });
  if (page + 1 < pages) nav.push({ text: "Далее →", callback_data: `leads:${status}:${page + 1}` });
  if (nav.length) keyboard.inline_keyboard.push(nav);
  await screen(chatId, messageId, lines.join("\n"), keyboard);
}

async function mutateLead(
  id: string,
  change: (lead: ServiceLead, now: Date) => void
): Promise<ServiceLead | null> {
  let saved: ServiceLead | null = null;
  const result = await cloudMutateCrmStore((db) => {
    const lead = (db.leads ?? []).find((item) => item.id === id);
    if (!lead) return;
    change(lead, new Date());
    lead.updatedAt = new Date().toISOString();
    saved = lead;
  });
  return result.ok ? saved : null;
}

export async function handleLeadCallback(chatId: number, data: string, messageId?: number): Promise<boolean> {
  const inbox = /^leads:([a-z_]+)(?::(\d{1,6}))?$/.exec(data);
  if (inbox && isStatus(inbox[1])) {
    await sendLeadInbox(chatId, inbox[1], Number(inbox[2] ?? 0), messageId);
    return true;
  }
  const open = /^lo:([A-Za-z0-9_-]{1,80})$/.exec(data);
  if (open) {
    const db = await loadCrmFromCloud();
    const lead = db?.leads?.find((item) => item.id === open[1]);
    if (!lead) {
      await screen(chatId, messageId, "Заявка не найдена.", statusKeyboard());
      return true;
    }
    await screen(chatId, messageId, leadText(lead), leadKeyboard(lead));
    return true;
  }
  const confirm = /^ly:([A-Za-z0-9_-]{1,64}):(call|sms)$/.exec(data);
  if (confirm) {
    const action = confirm[2] === "sms" ? "confirm_sms" : "confirm_call";
    const lead = await mutateLead(confirm[1], (item, now) => {
      applyLeadAction(item, action, now, String(chatId));
    });
    await screen(chatId, messageId, lead ? "✅ Контакт записан.\n" + leadText(lead) : "Не удалось сохранить.", lead ? leadKeyboard(lead) : statusKeyboard());
    return true;
  }
  const simple = /^l([nldx]):([A-Za-z0-9_-]{1,80})$/.exec(data);
  if (simple) {
    const code = simple[1];
    const lead = await mutateLead(simple[2], (item, now) => {
      const action = code === "n" ? "no_answer" : code === "l" ? "callback" : code === "x" ? "decline" : "done";
      applyLeadAction(item, action, now, String(chatId));
    });
    await screen(chatId, messageId, lead ? leadText(lead) : "Не удалось сохранить.", lead ? leadKeyboard(lead) : statusKeyboard());
    return true;
  }
  if (data.startsWith("lc:") || data.startsWith("ls:")) {
    const id = data.slice(3);
    const db = await loadCrmFromCloud();
    const lead = db?.leads?.find((item) => item.id === id);
    if (!lead) {
      await screen(chatId, messageId, "Заявка не найдена.", statusKeyboard());
      return true;
    }
    const phone = telegramText(lead.phone, 40);
    await screen(chatId, messageId,
      data.startsWith("lc:")
        ? `Позвоните: ${phone}\nНа телефоне нажмите номер. Затем подтвердите «Звонок был».`
        : `SMS: ${phone}\nОткройте сообщения на телефоне и подтвердите «SMS отправлено».`,
      leadKeyboard(lead)
    );
    return true;
  }
  return false;
}
