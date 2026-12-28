import { test, expect } from "@playwright/test";

// Browser traffic is intercepted before the first navigation. Only static HTML
// and app bundles from the local test server may be fetched. No external calls.
test("analytics loads only after opt-in and keeps the original referring channel", async ({ browser, baseURL }) => {
  const local = new URL(baseURL!);
  expect(["localhost", "127.0.0.1"]).toContain(local.hostname);
  const localOrigin = local.origin;
  const site = "https://www.bess-motors.com";
  const ctx = await browser.newContext({ serviceWorkers: "block", locale: "pl-PL" });
  try {
    let tags = 0;
    await ctx.route("**/*", async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtag/js") {
        tags++;
        return route.fulfill({ contentType: "application/javascript", body: "/* inert stub */" });
      }
      if (url.origin !== site || req.method() !== "GET" ||
          !(url.pathname === "/services" || url.pathname.startsWith("/_next/static/"))) {
        return route.abort();
      }
      const response = await ctx.request.get(localOrigin + url.pathname + url.search, {maxRedirects: 0});
      return route.fulfill({ response });
    });
    const page = await ctx.newPage();
    page.on("pageerror", error => console.error("Synthetic page error:", error.message.slice(0, 200)));
    await page.goto(site + "/services", { referer: "https://www.cylex-polska.pl/" });
    const accept = page.locator("[data-cookie-dialog] button").first();
    await expect(accept).toBeVisible();
    // A hydrated filter is a reliable marker that React handlers are installed.
    await expect(async () => {
      const field = page.locator("#service-catalogue-query");
      await field.fill("");
      await field.fill("Toyota");
      await expect(page.getByTestId("service-makes").getByRole("link")).toHaveCount(1, {timeout: 1500});
    }).toPass({timeout: 15000});
    expect(tags).toBe(0);
    expect(await page.evaluate(() => sessionStorage.getItem("bess-motors-utm"))).toBeNull();
    await page.evaluate(() => history.pushState({}, "", "/booking"));
    await accept.click();
    await expect.poll(() => tags).toBe(1);
    await expect.poll(() => page.evaluate(() => {
      const w = window as Window & { dataLayer?: ArrayLike<unknown>[] };
      return (w.dataLayer ?? []).filter(e => e[0] === "config" && e[1] === "G-R9KGSMJJSG").length;
    })).toBe(1);
    const stored = await page.evaluate(() => JSON.parse(sessionStorage.getItem("bess-motors-utm") || "{}"));
    expect(stored).toMatchObject({utmSource: "cylex", utmMedium: "referral", landingPage: "/services"});
    expect(JSON.stringify(stored)).not.toContain("https://");
  } finally { await ctx.close(); }
});
