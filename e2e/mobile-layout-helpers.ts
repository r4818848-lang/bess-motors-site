import { expect, type Page } from "@playwright/test";

/** Read-only geometry checks; no booking submission, login or analytics opt-in. */
async function layoutProblems(page: Page, atTop: boolean): Promise<string[]> {
  return page.evaluate(({ atTop }) => {
    const problems: string[] = [];
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return r.width > 1 && r.height > 1 && style.display !== "none" &&
        style.visibility !== "hidden" && Number(style.opacity) > 0.05;
    };
    const name = (el: Element) => el.getAttribute("data-testid") ||
      el.id || el.getAttribute("aria-label") || el.tagName.toLowerCase();
    const header = document.querySelector("[data-site-header]");
    const heading = document.querySelector("main h1");
    if (header && visible(header)) {
      const r = header.getBoundingClientRect();
      if (r.height > Math.min(120, viewport.height * 0.25)) {
        problems.push("Site header takes too much vertical space: " + r.height);
      }
      if (atTop && heading && visible(heading)) {
        const h = heading.getBoundingClientRect();
        if (h.top < r.bottom - 2 && h.bottom > r.top) {
          problems.push("Page heading overlaps the site header");
        }
      }
    }

    // Ordinary content headers must never be fixed/sticky as the navigation is.
    for (const el of document.querySelectorAll("main header")) {
      if (visible(el) && /^(fixed|sticky)$/.test(getComputedStyle(el).position)) {
        problems.push("Unexpected pinned content header: " + name(el));
      }
    }

    // Unopened menus and ordinary fixed/sticky controls must not consume the screen.
    // Narrow floating buttons and decorative, noninteractive background layers are allowed.
    for (const el of document.querySelectorAll("header, nav, aside, section, div, form, [role='dialog']")) {
      const style = getComputedStyle(el);
      if (style.position !== "fixed" && style.position !== "sticky") continue;
      if (!visible(el) || style.pointerEvents === "none" || el.closest("[aria-hidden='true']")) continue;
      const r = el.getBoundingClientRect();
      const shownHeight = Math.max(0, Math.min(viewport.height, r.bottom) - Math.max(0, r.top));
      const shownWidth = Math.max(0, Math.min(viewport.width, r.right) - Math.max(0, r.left));
      if (shownWidth < viewport.width * 0.65 || shownHeight <= Math.max(132, viewport.height * 0.25)) continue;
      if (!el.matches("header,nav,aside,form,[role='dialog']") &&
          !el.querySelector("a[href],button,input,select,textarea,[role='button']")) continue;
      problems.push("Oversized pinned panel " + name(el) + ": " + Math.round(shownHeight) + "px");
    }

    if (document.documentElement.scrollWidth > viewport.width + 2) {
      problems.push("Horizontal document overflow: " + document.documentElement.scrollWidth);
    }
    return problems;
  }, { atTop });
}

export async function expectMobileLayout(page: Page) {
  const heading = page.locator("main h1").first();
  await expect(heading, "Page must have a visible heading").toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
  });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
  await expect.poll(() => layoutProblems(page, true), {
    message: "Initial mobile layout: " + page.url(),
  }).toEqual([]);

  const before = await heading.boundingBox();
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  if (maxScroll >= 200) {
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(180);
    if (before) {
      await expect.poll(async () => (await heading.boundingBox())?.y ?? before.y).toBeLessThan(before.y - 150);
    }
    await expect.poll(() => layoutProblems(page, false), {
      message: "Mobile layout while scrolling: " + page.url(),
    }).toEqual([]);
  }

  await page.evaluate(() => window.scrollTo(0, Math.min(900, document.documentElement.scrollHeight - window.innerHeight)));
  await expect.poll(() => layoutProblems(page, false), {
    message: "Mobile layout further down the page: " + page.url(),
  }).toEqual([]);
}
