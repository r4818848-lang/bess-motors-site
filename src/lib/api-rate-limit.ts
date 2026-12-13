const hits = new Map<string, { count: number; reset: number }>();
const MAX_KEYS = 20_000;

/** Per-process mitigation only. Never imply shared, durable WAF protection. */
export function rateLimit(key: string, limit = 60, windowMs = 60_000): boolean {
  const now = Date.now();
  key = key.slice(0, 256);
  const row = hits.get(key);
  if (!row || now >= row.reset) {
    if (hits.size >= MAX_KEYS && !row) {
      for (const [stored, value] of hits) {
        if (value.reset <= now) hits.delete(stored);
      }
      // Fail closed rather than let random keys grow memory without bound.
      if (hits.size >= MAX_KEYS) return false;
    }
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (row.count >= limit) return false;
  row.count++;
  return true;
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  ).slice(0,128);
}
