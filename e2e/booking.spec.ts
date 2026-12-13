import { test, expect } from "@playwright/test";
import { preparePage } from "./helpers";

test.beforeEach(async ({ page }) => {
  await preparePage(page);
});

test("booking page — add service to cart and open phone step", async ({ page }) => {
  await page.goto("/booking");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const addButtons = page.getByRole("button", { name: /Dodaj usługę/i });
  await expect(addButtons.first()).toBeVisible();
  await addButtons.first().click();

  await expect(page.getByText(/W koszyku/i).first()).toBeVisible({ timeout: 5000 });

  await page.getByRole("button", { name: /Dalej/i }).click();
  await expect(page.getByText(/Zostaw numer|telefon|potwierdzimy/i).first()).toBeVisible({
    timeout: 10_000,
  });
});

test("mobile booking intro scrolls normally and category and cart stay compact", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/booking");
  const intro = page.getByTestId("booking-intro");
  const header = page.locator("[data-site-header]");
  const nav = page.getByTestId("booking-category-nav");
  const picker = page.getByTestId("booking-mobile-category");
  const list = page.getByTestId("booking-service-list");
  const cart = page.getByTestId("booking-mobile-cart");

  await expect(intro).toBeVisible();
  expect(await intro.evaluate(el => getComputedStyle(el).position)).not.toMatch(/fixed|sticky/);
  const title = await intro.getByRole("heading", { level: 1 }).boundingBox();
  const top = await header.boundingBox();
  expect(title!.y).toBeGreaterThanOrEqual(top!.y + top!.height);
  await expect(picker).toBeVisible();
  await picker.scrollIntoViewIfNeeded();
  await picker.selectOption("brakes");
  await expect(picker).toHaveValue("brakes");
  await expect.poll(async () => {
    const n = await nav.boundingBox();
    const card = await list.locator(":scope > div").first().boundingBox();
    const bottom = await cart.boundingBox();
    return !!n && !!card && !!bottom && n.height < 80 && card.y >= n.y + n.height - 2 && card.y < bottom.y;
  }).toBe(true);
  await expect.poll(async () => (await intro.boundingBox())?.y ?? 0).toBeLessThan(0);
  await expect.poll(async () => (await cart.boundingBox())?.height ?? 999).toBeLessThan(100);
  await list.getByRole("button", { name: /Dodaj usługę/i }).first().click();
  await expect(cart.getByText(/\(1\)/)).toBeVisible();
  await expect.poll(async () => (await cart.boundingBox())?.height ?? 999).toBeLessThan(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("landing wymiana-oleju opens booking flow from CTA", async ({ page }) => {
  await page.goto("/wymiana-oleju");
  const modal = page.getByTestId("booking-modal");
  if (!(await modal.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: /Umów wizytę/i }).first().click();
  }
  await expect(modal).toBeVisible({ timeout: 8000 });
});
