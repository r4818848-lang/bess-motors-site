import { cloudMutateCrmStore } from "@/lib/server/crm-cloud-mutate";
import { sendTelegramMessage } from "@/lib/server/telegram-api";
import { canSendBotNotify } from "@/lib/server/telegram-bot/bot-notify-guard";
import { getClientBotLabels, type BotLocale } from "@/lib/server/telegram-bot/client-i18n";
import { isQuietHours } from "@/lib/quiet-hours";
import { duePostServiceStage, reserveFollowupInSettings, type FollowupStage } from "@/lib/post-service-followup-plan";
import { telegramText } from "@/lib/service-leads";
import type { Database, User, WorkOrder } from "@/lib/store";

function followupText(locale: BotLocale, order: WorkOrder): string {
  const L = getClientBotLabels(locale);
  const number=telegramText(order.number,100);
  const q = locale==="pl" ? "Jak samochód po odbiorze <b>"+number+"</b>? Wszystko OK?"
    : locale==="en" ? "How is your car after picking up <b>"+number+"</b>? Everything OK?"
    : locale==="uk" ? "Як автомобіль після видачі <b>"+number+"</b>? Усе гаразд?"
    : "Как автомобиль после выдачи <b>"+number+"</b>? Всё в порядке?";
  return "🔧 <b>"+L.postFollowupTitle+"</b>\n\n"+q;
}
function followupKeyboard(locale: BotLocale, stageCb: string, orderId: string) {
  const L = getClientBotLabels(locale);
  return { inline_keyboard: [
    [{text:L.postFollowupOk,callback_data:stageCb},{text:L.postFollowupIssue,callback_data:"cl:fu:issue:"+orderId}],
    [{text:L.menu,callback_data:"cl:menu"}],
  ]};
}
function allowed(user: User|undefined, now:Date): user is User & {telegramChatId:string} {
  return !!user?.telegramChatId && user.role==="client" && canSendBotNotify(user,"status") && !isQuietHours(now,user.botQuietHours!==false);
}

export async function runPostServiceFollowups(db: Database): Promise<number> {
  const now=new Date();
  let sent=0;
  for(const candidate of db.workOrders) {
    if(!duePostServiceStage(candidate,now) || !allowed(db.users.find(u=>u.id===candidate.userId),now)) continue;
    const claimed:{value?:{order:WorkOrder;user:User & {telegramChatId:string};stage:FollowupStage}}={};
    const claim=await cloudMutateCrmStore(live=>{
      claimed.value=undefined;
      const order=live.workOrders.find(o=>o.id===candidate.id);
      if(!order) return "skip";
      const user=live.users.find(u=>u.id===order.userId);
      const stage=duePostServiceStage(order,now);
      if(!stage || !allowed(user,now) || !reserveFollowupInSettings(live.settings,order,stage,now)) return "skip";
      claimed.value={order,user,stage};
      return "claimed";
    },{skipAutomation:true});
    const entry=claimed.value;
    if(!claim.ok || claim.result!=="claimed" || !entry) continue;
    const loc=entry.user.telegramLocale??"pl";
    const id=await sendTelegramMessage(entry.user.telegramChatId,followupText(loc,entry.order),
      followupKeyboard(loc,entry.stage.cb+":"+entry.order.id,entry.order.id));
    if(id===null) continue;
    sent++;
    await cloudMutateCrmStore(live=>{
      const row=live.workOrders.find(o=>o.id===entry.order.id);
      if(!row || row[entry.stage.field]) return "skip";
      row[entry.stage.field]=now.toISOString();
      const stamp=Date.parse(row.updatedAt);
      row.updatedAt=new Date(Math.max(now.getTime(),Number.isFinite(stamp)?stamp:0)+1).toISOString();
      return "saved";
    },{skipAutomation:true});
  }
  return sent;
}
