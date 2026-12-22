/** Initialise each destination once per document, including React remounts. */
export function configureGoogleMeasurement(
  send: (...args: unknown[]) => void,
  ga4Id: string | null,
  adsId: string,
  configured: Set<string>
): void {
  if (!configured.size) send("js", new Date());
  if (ga4Id && !configured.has(ga4Id)) {
    send("config", ga4Id, { send_page_view: true });
    configured.add(ga4Id);
  }
  if (!configured.has(adsId)) {
    send("config", adsId);
    configured.add(adsId);
  }
}
