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
  test.use({ viewport: { width: 390, height: 700 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  test.beforeEach(async ({ page }) => {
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
  for (const size of [{ width: 320, height: 568 }, { width: 430, height: 932 }]) {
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
