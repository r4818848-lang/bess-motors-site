import { test, expect } from "@playwright/test";
import { publicSitemapPaths } from "../src/lib/seo";
import { seoLandingSlugs } from "../src/lib/seo-landing-pages";
import { allEnhancementSlugs } from "../src/lib/enhancement-services";
import { blogPosts } from "../src/lib/blog-posts";
import { preparePage } from "./helpers";
import { expectMobileLayout } from "./mobile-layout-helpers";

const core = [...new Set([
  ...publicSitemapPaths.map(({ path }) => path || "/"),
  "/privacy", "/referral", "/status", "/booking/thank-you",
])];
const landings = new Set(seoLandingSlugs.map(slug => "/" + slug));
const additional = [...new Set([
  ...core,
  ...allEnhancementSlugs.map(slug => "/" + slug),
  ...blogPosts.map(post => "/blog/" + post.slug),
])].filter(path => !landings.has(path));

test.describe("Public mobile page layouts", () => {
  test.use({ isMobile: true, hasTouch: true });
  test.beforeEach(async ({ page }, testInfo) => {
    if (testInfo.project.name === "chromium") {
      await page.setViewportSize({ width: 390, height: 700 });
    }
    await preparePage(page);
  });

  // SEO landing paths are already covered by landings.spec.ts, including noindex pages.
  for (const path of additional) {
    test(path + " has unobstructed content on mobile", async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.ok(), path).toBeTruthy();
      await expectMobileLayout(page);
    });
  }

  test("published workshop case pages from sitemap are unobstructed", async ({ page, request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.ok()).toBeTruthy();
    const xml = await response.text();
    const paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(m => new URL(m[1]).pathname)
      .filter(path => path === "/realizacje" || path.startsWith("/realizacje/")))];
    test.setTimeout(Math.max(60_000, paths.length * 20_000));
    for (const path of paths) {
      const res = await page.goto(path);
      expect(res?.ok(), path).toBeTruthy();
      await expectMobileLayout(page);
    }
  });
});

test.describe("Narrow phones and tall phones", () => {
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  test.beforeEach(async ({ page }) => {
    await preparePage(page);
  });
  for (const size of [{ width: 320, height: 568 }, { width: 360, height: 640 }, { width: 430, height: 932 }]) {
    for (const path of ["/", "/services", "/cennik", "/booking", "/gallery", "/contacts", "/blog", "/wymiana-oleju", "/gwiezdne-niebo-w-samochodzie-warszawa"]) {
      test(path + " fits " + size.width + "px mobile viewport", async ({ page }) => {
        await page.setViewportSize(size);
        await page.goto(path);
        await expectMobileLayout(page);
      });
    }
  }

  test("mobile menu scrolls within viewport and restores normal page scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    await page.getByTestId("mobile-nav-toggle").click();
    const panel = page.locator("#bess-nav-panel");
    await expect(panel).toBeVisible();
    await expect.poll(async () => {
      const b = await panel.boundingBox();
      return !!b && b.y >= 0 && b.y + b.height <= 570;
    }).toBe(true);
    await expect.poll(() => panel.evaluate(el => getComputedStyle(el).overflowY)).toBe("auto");
    await page.getByTestId("close-nav").click();
    await expect(page.getByTestId("nav-overlay")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await expectMobileLayout(page);
  });
});


test.describe("Mobile price and booking controls across browser engines", () => {
  test.use({ isMobile: true, hasTouch: true });
  test.beforeEach(async ({ page }, testInfo) => {
    if (testInfo.project.name === "chromium") {
      await page.setViewportSize({ width: 390, height: 700 });
    }
    await preparePage(page);
    // These are synthetic UI checks. Never send tracking requests to live collectors.
    await page.route(url => /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|facebook\.com|facebook\.net|mc\.yandex\.ru|mc\.yandex\.com)$/.test(url.hostname), route => route.abort());
  });

  test("price category picker remains compact and services stay reachable", async ({ page }) => {
    await page.goto("/cennik");
    const header = page.locator("[data-site-header]");
    const nav = page.getByTestId("price-category-navigation");
    const picker = page.getByTestId("mobile-price-category");
    const section = page.locator("#price-cat-maintenance");
    const dock = page.getByTestId("mobile-action-bar");

    await expect(picker).toBeVisible();
    await picker.scrollIntoViewIfNeeded();
    await picker.selectOption("maintenance");
    await expect.poll(async () => {
      const h = await header.boundingBox();
      const n = await nav.boundingBox();
      const s = await section.boundingBox();
      const d = await dock.boundingBox();
      return !!h && !!n && !!s && !!d && n.height < 80 &&
        n.y >= h.y + h.height - 2 && s.y >= n.y + n.height - 2 && s.y < d.y;
    }).toBe(true);
    await expect(section.getByText("Wymiana oleju i filtra oleju", { exact: true })).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollBy(0, 150);
    });
    await expect.poll(async () => (await nav.boundingBox())?.y ?? 999).toBeLessThan(110);
    await expect.poll(async () => (await nav.boundingBox())?.height ?? 999).toBeLessThan(80);
  });

  test("booking category, cart and contact step work on a touch viewport", async ({ page }) => {
    await page.goto("/booking");
    const intro = page.getByTestId("booking-intro");
    const nav = page.getByTestId("booking-category-nav");
    const picker = page.getByTestId("booking-mobile-category");
    const list = page.getByTestId("booking-service-list");
    const cart = page.getByTestId("booking-mobile-cart");
    const header = page.locator("[data-site-header]");

    await expect(intro).toBeVisible();
    await expect(picker).toBeVisible();
    await picker.scrollIntoViewIfNeeded();
    await picker.selectOption("brakes");
    await expect(picker).toHaveValue("brakes");
    await expect.poll(async () => {
      const h = await header.boundingBox();
      const n = await nav.boundingBox();
      const c = await list.locator(":scope > div").first().boundingBox();
      const b = await cart.boundingBox();
      return !!h && !!n && !!c && !!b && n.height < 80 && b.height < 100 &&
        n.y >= h.y + h.height - 2 && c.y >= n.y + n.height - 2 && c.y < b.y;
    }).toBe(true);
    await expect.poll(async () => (await intro.boundingBox())?.y ?? 0).toBeLessThan(0);
    await list.getByRole("button", { name: /Dodaj usługę/i }).first().tap();
    await expect(cart.getByText(/\(1\)/)).toBeVisible();
    await cart.getByRole("button", { name: /Dalej/i }).tap();
    const phone = page.getByTestId("booking-quote-flow").locator('input[type="tel"]').first();
    await expect(phone).toBeVisible();
    await expect(cart).toHaveCount(0);
    // Do not fill or submit contact details or create any booking.
  });
});
