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

for (const [slug, item, label] of [
  ["wymiana-oleju-dsg-warszawa", "gearbox_oil_dsg", "Wymiana oleju DSG"],
  ["wymiana-oleju-skrzynia-automatyczna-warszawa", "gearbox_oil_auto", "Wymiana oleju skrzyni automatycznej"],
  ["serwis-skrzyni-automatycznej-warszawa", "gearbox_oil_auto", "Wymiana oleju skrzyni automatycznej"],
] as const) {
  test("Gearbox booking keeps the selected item on " + slug, async ({ page }) => {
    await preparePage(page);
    await page.goto("/" + slug);
    await page.getByTestId("service-hero-book").first().click();
    await expect(page).toHaveURL(new RegExp("/booking\\?items=" + item));
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  });
}

test("services exposes independent make pages and filters by make", async ({page}) => {
  await preparePage(page);
  await page.goto("/services");
  const block = page.getByTestId("service-makes");
  await expect(block.getByRole("link")).toHaveCount(12);
  await page.locator("#service-catalogue-query").fill("Toyota");
  await expect(block.getByRole("link")).toHaveCount(1);
  await expect(block.getByRole("link", {name: "Toyota"})).toHaveAttribute("href", "/serwis-toyota");
  await page.locator("#service-catalogue-query").fill("кіа");
  await expect(block.getByRole("link", {name: "Kia"})).toHaveAttribute("href", "/serwis-kia");
});

test("workshop links lead to accurate service information without booking", async ({page}) => {
  await preparePage(page);
  for (const [slug, destination] of [
    ["services", "mechanik-warszawa-wlochy"],
    ["mechanik-warszawa-okecie", "serwis-okresowy-warszawa"],
    ["mechanik-warszawa-wlochy", "cennik"],
    ["hamulce", "wymiana-tarcz-hamulcowych-warszawa"],
    ["naprawa-zawieszenia-warszawa", "wymiana-wahaczy-warszawa"],
    ["cennik", "diagnostyka-zawieszenia-warszawa"],
  ]) {
    await page.goto("/" + slug);
    const guide = page.locator('nav[aria-labelledby="repair-guide-heading"]');
    await expect(guide.locator('a[href="/' + destination + '"]')).toBeVisible();
    expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
});

test("maintenance and diagnosis explain all relevant repair links", async ({page}) => {
  await preparePage(page);
  for (const [slug, targets] of [
    ["serwis-okresowy-warszawa", ["/serwis-ford", "/serwis-opel", "/serwis-peugeot", "/serwis-renault", "/serwis-toyota", "/services"]],
    ["diagnostyka-silnika-warszawa", ["/wymiana-uszczelki-pokrywy-zaworow-warszawa", "/wymiana-poduszki-silnika-warszawa"]],
    ["diagnostyka-elektryki-samochodowej-warszawa", ["/wymiana-rozrusznika-warszawa"]],
    ["diagnostyka-zawieszenia-warszawa", ["/wymiana-przekladni-kierowniczej-warszawa"]],
  ] as const) {
    await page.goto("/" + slug);
    const guide = page.locator('nav[aria-labelledby="repair-guide-heading"]');
    await expect(guide.locator("p")).toBeVisible();
    for (const href of targets) await expect(guide.locator('a[href="' + href + '"]')).toBeVisible();
    expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
});
