import type { WorkOrder } from "./store";
import { formatWarsawDateKey } from "./date-key";

export const FOLLOWUP_STAGES = [
  { days:3, field:"postFollowup3dSentAt", cb:"cl:fu:ok:3" },
  { days:7, field:"postFollowup7dSentAt", cb:"cl:fu:ok:7" },
  { days:14, field:"postFollowup14dSentAt", cb:"cl:fu:ok:14" },
] as const;
export type FollowupStage = typeof FOLLOWUP_STAGES[number];

/** No historical backlog or renewed notifications after editing an old order. */
export function duePostServiceStage(order: WorkOrder, now: Date): FollowupStage | null {
  if (order.status !== "delivered" || !order.completedAt) return null;
  const date = order.completedAt.slice(0,10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const completed = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(completed) || new Date(completed).toISOString().slice(0,10)!==date) return null;
  const today = Date.parse(formatWarsawDateKey(now)+"T00:00:00Z");
  const elapsed = Math.floor((today-completed)/86400000);
  return FOLLOWUP_STAGES.find(stage => elapsed>=stage.days && elapsed<stage.days+3 && !order[stage.field]) ?? null;
}

export const FOLLOWUP_LEASE_PREFIX = "post-service-followup:";
export function reserveFollowupInSettings(
  settings: {cronHoldUntil?:Record<string,string>},
  order: Pick<WorkOrder,"id"|"userId">,
  stage: FollowupStage,
  now: Date
): boolean {
  const date = formatWarsawDateKey(now);
  const stageKey = FOLLOWUP_LEASE_PREFIX+"order:"+order.id+":"+stage.days;
  const userKey = FOLLOWUP_LEASE_PREFIX+"user:"+order.userId+":"+date;
  const holds = {...settings.cronHoldUntil};
  for (const [key,until] of Object.entries(holds)) {
    if (key.startsWith(FOLLOWUP_LEASE_PREFIX) && !(Date.parse(until)>now.getTime())) delete holds[key];
  }
  if ([stageKey,userKey].some(k=>Date.parse(holds[k]??"")>now.getTime())) return false;
  // Holds outlive the catch-up window even if Telegram returns an ambiguous error.
  holds[stageKey]=new Date(now.getTime()+4*86400000).toISOString();
  holds[userKey]=new Date(now.getTime()+2*86400000).toISOString();
  settings.cronHoldUntil=holds;
  return true;
}
