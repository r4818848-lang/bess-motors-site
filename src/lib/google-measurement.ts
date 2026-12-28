/** Restore explicit campaign labels after opt-in on a later screen. Never pass
 * referral guesses, client fields or click IDs as GA4 campaign overrides. */
export function explicitCampaign(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  if ([...params.keys()].some(k => /^(?:gclid|gbraid|wbraid|dclid|gad_source|msclkid|fbclid|ttclid)$/i.test(k))) return {};
  const safe = (key: string) => {
    const value = params.get(key) ?? "";
    return /^[a-zA-Z][a-zA-Z0-9._+-]{0,62}$/.test(value) && !/\d{7,}|^[A-HJ-NPR-Z0-9]{17}$/i.test(value) ? value : "";
  };
  const source = safe("utm_source"), medium = safe("utm_medium"), name = safe("utm_campaign");
  if (!source || !medium) return {};
  if (!/^(google|google-gmb|google_maps|google_ads|bing|bing_places|apple_maps|cylex|terazotwarte|dobrymechanik|biznes_top|polecamyfirmy|katalog_firm|mechanikbezsciemy|pkt|facebook|instagram|meta|booksy|chatgpt|perplexity|gemini)$/i.test(source)) return {};
  if (!/^(organic|referral|social|cpc|paid_social|paid|maps)$/i.test(medium)) return {};
  return { campaign_source: source, campaign_medium: medium, ...(name === "wlochy_mechanika" ? {campaign_name: name} : {}) };
}

/** Initialise each destination once per document, including React remounts. */
export function configureGoogleMeasurement(
  send: (...args: unknown[]) => void,
  ga4Id: string | null,
  adsId: string,
  configured: Set<string>,
  campaign?: ReturnType<typeof explicitCampaign>
): void {
  if (!configured.size) send("js", new Date());
  if (ga4Id && !configured.has(ga4Id)) {
    send("config", ga4Id, { send_page_view: true, ...campaign });
    configured.add(ga4Id);
  }
  if (!configured.has(adsId)) {
    send("config", adsId);
    configured.add(adsId);
  }
}
