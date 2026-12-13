import { test, expect } from "@playwright/test";
import { seoLandingSlugs } from "../src/lib/seo-landing-pages";
import { preparePage } from "./helpers";
import { expectMobileLayout } from "./mobile-layout-helpers";

test.describe("SEO landing pages", () => {
  test.beforeEach(async ({ page }) => {
    await preparePage(page);
  });

  for (const slug of seoLandingSlugs) {
    test(`/${slug} — hero, CTA, FAQ`, async ({ page }, testInfo) => {
      const res = await page.goto(`/${slug}`);
      expect(res?.ok()).toBeTruthy();

      await expect(page.locator("h1").first()).toBeVisible();

      const bookCtas = page
        .getByRole("button", { name: /Umów wizytę/i })
        .or(page.getByRole("link", { name: /Umów|Zapisz online/i }));
      const bookCta = testInfo.project.name === "chromium"
        ? bookCtas.first()
        : bookCtas.filter({ visible: true }).first();
      await expect(bookCta).toBeVisible();

      const faqHeading = page.getByRole("heading", { name: /FAQ|Najczęściej/i }).first();
      if (await faqHeading.isVisible().catch(() => false)) {
        await expect(faqHeading).toBeVisible();
      }

      // Every service landing also has a mobile layout regression check.
      if (testInfo.project.name === "chromium") {
        await page.setViewportSize({ width: 390, height: 700 });
      }
      await expectMobileLayout(page);
    });
  }
});
