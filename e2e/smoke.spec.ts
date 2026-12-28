import { test, expect } from "@playwright/test";
import { preparePage } from "./helpers";
import { temporaryServicePhotos } from "../src/lib/temporary-service-photos";

const googleConsentTest = "optional analytics load after consent";
const googleLocalTest = "local test visits cannot configure Google even with consent";

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title === googleConsentTest || testInfo.title === googleLocalTest) {
    await page.addInitScript(() => localStorage.setItem("bess-locale", "pl"));
    return;
  }
  await preparePage(page);
});

test("health API returns ok", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body).toHaveProperty("ok");
  expect(body).toHaveProperty("ts");
});

test("home page loads with brand and booking CTA", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/BESS MOTORS/i);
  await expect(page.getByRole("link", { name: /Umów|Zapisz|booking/i }).first()).toBeVisible();
});

test("optional analytics stay unloaded when consent is denied", async ({ page }) => {
  await page.goto("/");
  const html = await page.content();
  expect(html).not.toMatch(/mc\.yandex\.ru\/metrika\/tag\.js/);
  expect(html).not.toMatch(/googletagmanager\.com\/gtm\.js/);
  expect(html).not.toMatch(/fbevents\.js/);
});

test(googleLocalTest, async ({ page, baseURL }) => {
  test.skip(!baseURL || !["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname));
  await page.route(url => url.origin !== new URL(baseURL!).origin, route => route.abort());
  await page.addInitScript(() => localStorage.setItem("bess-cookie-consent", "granted"));
  await page.goto("/");
  await expect.poll(async () => page.content()).toMatch(/mc\.yandex\.ru\/metrika\/tag\.js/);
  await expect(page.locator('script#bess-google-gtag-loader')).toHaveCount(0);
  expect(await page.evaluate(() => {
    const queue = (window as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
    return queue.some(args => args[0] === "config");
  })).toBe(false);
});

test(googleConsentTest, async ({ page, baseURL }) => {
  // Synthetic visits must not send requests to live analytics/advertising accounts.
  // Serve the CI build locally with the public hostname. Never contact the real site or collectors.
  const local = new URL(baseURL!);
  test.skip(!["127.0.0.1", "localhost"].includes(local.hostname));
  page.on("pageerror", error => console.error("Synthetic consent page error:", error.message.slice(0, 200)));
  const origin = "https://www.bess-motors.com";
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtag/js") {
      return route.fulfill({ status: 200, contentType: "application/javascript", body: "/* offline */" });
    }
    if (url.origin !== origin || route.request().method() !== "GET") return route.abort();
    const response = await page.request.get(local.origin + url.pathname + url.search, { maxRedirects: 0 });
    return route.fulfill({ response });
  });
  await page.goto(origin + "/", { referer: "https://www.google.pl/" });
  expect(await page.evaluate(() => sessionStorage.getItem("bess-motors-utm"))).toBeNull();
  await expect(page.getByTestId("hero-quick-actions")).toBeVisible();
  await expect(page.locator("script#bess-google-gtag-loader")).toHaveCount(0);
  const consent = page.locator("[data-cookie-dialog]");
  await expect(consent).toBeVisible();
  await consent.locator("button").first().click();
  await expect(consent).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("bess-cookie-consent"))).toBe("granted");
  await expect.poll(async () => page.content()).toMatch(/mc\.yandex\.ru\/metrika\/tag\.js/);
  const html = await page.content();
  expect(html).toMatch(/109683484/);
  await expect(page.locator('script#bess-google-gtag-loader')).toHaveCount(1);
  const commands = await page.evaluate(() => {
    const queue = (window as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
    return queue.filter(args => args[0] === "config").map(args => String(args[1]));
  });
  const source = await page.evaluate(() => JSON.parse(sessionStorage.getItem("bess-motors-utm") || "{}"));
  expect(source).toMatchObject({ utmSource: "google", utmMedium: "referral" });
  expect(source.landingPage).toBe("/");
  expect(Object.keys(source).sort()).toEqual(["capturedAt", "landingPage", "utmMedium", "utmSource"]);
  expect(commands.filter(id => id.startsWith("AW-"))).toHaveLength(1);
  expect(commands.filter(id => id.startsWith("G-"))).toEqual(["G-R9KGSMJJSG"]);
  expect(new Set(commands).size).toBe(commands.length);
  const tagUrl = await page.locator("script#bess-google-gtag-loader").getAttribute("src");
  expect(commands).toContain(new URL(tagUrl!).searchParams.get("id"));
  await expect(page.locator('script#google-ads-gtag')).toHaveCount(0);
  await expect(page.locator('script#ga4')).toHaveCount(0);
  // A real UI click must enqueue the canonical event even with external collectors blocked.
  const link = page.getByTestId("hero-quick-actions").locator('a[href^="tel:"][data-fbq-track="Contact"]');
  await expect(link).toBeVisible();
  await link.evaluate(el => el.addEventListener("click", event => event.preventDefault(), { once: true }));
  await link.click();
  await expect.poll(() => page.evaluate(() => {
    const layer = (window as Window & { dataLayer?: unknown[] }).dataLayer ?? [];
    return layer.some(entry => {
      if (!entry || typeof entry !== "object") return false;
      const args = entry as ArrayLike<unknown>;
      return args[0] === "event" && args[1] === "click_phone";
    });
  })).toBe(true);
});

test("main navigation pages respond 200", async ({ page }) => {
  const paths = [
    "/",
    "/services",
    "/cennik",
    "/gallery",
    "/booking",
    "/cabinet",
    "/about",
    "/contacts",
    "/faq",
  ];
  for (const path of paths) {
    const res = await page.goto(path);
    expect(res?.ok(), `${path} should load`).toBeTruthy();
    await expect(page.locator("body")).toBeVisible();
  }
});

test("mobile price list keeps a compact sticky category picker and hides the hourly rate", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cennik");
  await expect(page.getByText(/Norma-godzina|250 zł\/h/i)).toHaveCount(0);
  const navigation = page.getByTestId("price-category-navigation");
  const picker = page.getByTestId("mobile-price-category");
  await expect(picker).toBeVisible();
  await expect.poll(async () => (await navigation.boundingBox())?.height ?? 999).toBeLessThan(80);
  await picker.selectOption("maintenance");
  const section = page.locator("#price-cat-maintenance");
  await expect.poll(async () => {
    const nav = await navigation.boundingBox();
    const target = await section.boundingBox();
    return !!nav && !!target && target.y >= nav.y + nav.height - 2 && target.y < 400;
  }).toBe(true);
  await expect(section.getByText("Wymiana oleju i filtra oleju", { exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollBy(0, 250));
  await expect.poll(async () => (await navigation.boundingBox())?.y ?? 999).toBeLessThan(100);
  await expect.poll(async () => (await navigation.boundingBox())?.y ?? -999).toBeGreaterThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("public booking does not advertise an hourly rate", async ({ page }) => {
  await page.goto("/booking");
  await expect(page.getByTestId("booking-quote-flow")).toBeVisible();
  await expect(page.getByText(/Norma-godzina|250 zł\/h/i)).toHaveCount(0);
});

test("homepage preloads the approved hero poster, not the legacy banner", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const imagePreloads = [...html.matchAll(/<link rel="preload" as="image"[^>]*>/g)].map((m) => m[0]);
  expect(imagePreloads.some((tag) => tag.includes("bess-motors-hero-poster.webp"))).toBeTruthy();
  expect(imagePreloads.some((tag) => tag.includes("banner.png"))).toBeFalsy();
  expect(imagePreloads.some((tag) => tag.includes("exterior.png"))).toBeFalsy();
  expect(imagePreloads.some((tag) => tag.includes("tire-audi"))).toBeFalsy();
  expect(html).not.toContain("Orbitron");
  expect(html).not.toMatch(/<link rel="preload" as="image"[^>]*logo\.png/);
});

test("approved homepage film has its static assets and accessible poster", async ({ page, request }) => {
  await page.goto("/");
  const video = page.locator('video[poster="/images/bess-motors-hero-poster.webp"]');
  await expect(video).toHaveCount(1);
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).toHaveAttribute("loop", "");
  const [film, poster] = await Promise.all([
    request.get("/videos/bess-motors-hero-2026.mp4"),
    request.get("/images/bess-motors-hero-poster.webp"),
  ]);
  expect(film.status()).toBe(200);
  expect(film.headers()["content-type"]).toContain("video/mp4");
  expect(poster.status()).toBe(200);
  expect(poster.headers()["content-type"]).toContain("image/webp");
});

test("tyre landing heading is visible in the first HTML", async ({ request }) => {
  const html = await (await request.get("/wulkanizacja-warszawa")).text();
  expect(html).toContain("Wulkanizacja");
  expect(html).not.toContain("opacity:0");
  expect(html).toContain("tire-audi-q5-bess.jpg");
  expect(html).toContain('id="zapis-opony"');
});

test("tyre landing preloads only the primary image and defers the promo gallery", async ({ page, request }) => {
  for (const path of ["/wulkanizacja-warszawa", "/wymiana-opon-warszawa", "/sezonowa-wymiana-opon-warszawa"]) {
    const html = await (await request.get(path)).text();
    const imagePreloads = [...html.matchAll(/<link rel="preload" as="image"[^>]*>/g)].map(m => m[0]);
    expect(imagePreloads.filter(tag => tag.includes("tire-audi-q5-bess.jpg"))).toHaveLength(1);
    expect(imagePreloads.some(tag => tag.includes("tire-bmw-7-g70-bess.jpg") || tag.includes("tire-bmw-front-bess.jpg"))).toBeFalsy();
    const response = await page.goto(path);
    expect(response?.ok(), path).toBeTruthy();
    const gallery = page.getByTestId("tire-promo-photo-strip");
    await expect(gallery.locator("img")).toHaveCount(3);
    for (const photo of await gallery.locator("img").all()) {
      await expect(photo).toHaveAttribute("loading", "lazy");
      await expect(photo).toHaveAttribute("fetchpriority", "low");
      await expect(photo).toHaveAttribute("decoding", "async");
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(
        () => photo.evaluate((img: HTMLImageElement) => img.complete ? img.naturalWidth : 0),
        { timeout: 20000, message: path + " static workshop photo did not decode" },
      ).toBeGreaterThan(0);
      expect(await photo.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname)).toMatch(/^\/generated\/workshop-media\//);
    }
    await expect(page.getByTestId("service-hero-book")).toBeVisible();
  }
});

test("saved cookie choice keeps the dialog closed", async ({ page, request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toContain("cookie-consent-layer");
  expect(html).toContain("data-cookie-dialog");
  expect(html).toContain("We use cookies");
  expect(html).toContain("/fonts/inter-latin.woff2");
  expect(html).toContain("/fonts/inter-polish.woff2");
  expect(html).not.toMatch(/rel="preload"[^>]*inter-cyrillic/);
  await page.goto("/");
  await expect(page.locator("[data-cookie-dialog]")).toHaveCount(0);
});

test("mobile booking works before a cookie choice", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, locale: "pl-PL" });
  try {
    await page.goto("/");
    const banner = page.locator("[data-cookie-dialog]");
    await expect(banner).toBeVisible();
    await expect(banner).not.toHaveAttribute("aria-modal", "true");
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await expect(page.locator("script#bess-google-gtag-loader")).toHaveCount(0);
    await page.getByTestId("mobile-action-bar").getByRole("link", { name: "Umów wizytę" }).click();
    await expect(page).toHaveURL(/\/booking$/);
    await banner.getByRole("button", { name: "Tylko niezbędne" }).click();
    await expect(banner).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test("seo panel and unpublished cases stay private", async ({ page, request }) => {
  const api = await request.get("/api/internal/seo");
  expect(api.status()).toBe(401);
  const body = await api.text();
  expect(body).not.toMatch(/791/);
  const missing = await request.get("/realizacje");
  expect(missing.status()).toBe(404);
  await page.goto("/crm/seo");
  await expect(page.getByRole("heading", { name: "Konto klienta" })).toBeVisible();
  await expect(page.getByText("Logowanie do CRM")).toBeVisible();
});

test("tyre catalog paints the cookie choice in the first HTML", async ({ request }) => {
  const html = await (await request.get("/opony")).text();
  expect(html).toContain("data-cookie-dialog");
  expect(html).toContain("We use cookies");
  const bannerTag = html.match(/<section[^>]*data-cookie-dialog[^>]*>/)?.[0] ?? "";
  expect(bannerTag).toContain("aria-labelledby");
  expect(bannerTag).not.toContain("inset-0");
});

// SEO/CRO sprint: keep strong organic service URLs visible and canonicalized.
test("homepage premium cards link to primary tyre, oil and brake landings", async ({ page }) => {
  await page.goto("/");
  const services = page.locator('section[aria-labelledby="popular-services-heading"]');
  await expect(services.locator("#popular-services-heading")).toBeVisible();
  await expect(services.locator('a[href="/wymiana-opon-warszawa"]')).toBeVisible();
  await expect(services.locator('a[href="/wymiana-oleju"]')).toBeVisible();
  await expect(services.locator('a[href="/hamulce"]')).toBeVisible();
});

test("legacy brake page redirects to the canonical service", async ({ request }) => {
  const response = await request.get("/hamulce-warszawa?utm_source=google-gmb", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toMatch(/\/hamulce\?utm_source=google-gmb$/);
  const main = await request.get("/hamulce");
  expect(main.ok()).toBeTruthy();
  expect(await main.text()).toMatch(/rel="canonical" href="[^"]+\/hamulce"/);
});

test("brake labour prices use one table on the canonical landing", async ({ page }) => {
  await page.goto("/hamulce");
  const pricing = page.locator("#cena-uslugi");
  const rows = [
    ["Klocki przednie", 100],
    ["Tarcze + klocki przód", 180],
    ["Klocki tylne", 140],
    ["Tarcze + klocki tył", 230],
  ] as const;
  for (const [label, amount] of rows) {
    const row = pricing.getByRole("row").filter({ has: page.getByRole("cell", { name: label, exact: true }) });
    await expect(row).toContainText(new RegExp(`teraz\\s+${amount} zł`, "i"));
  }
  await expect(page.getByText("Ceny robocizny z kodem BessMotors znajdziesz w tabeli", { exact: false })).toBeVisible();
  await expect(page.getByText("zestaw na jedną oś od 220 zł", { exact: false })).toHaveCount(0);
  await expect(pricing).not.toContainText("olej, filtry");
  await expect(page.getByRole("link", { name: "Sprawdź ceny robocizny w tabeli" })).toHaveAttribute("href", "#cena-uslugi");
});

test("legacy oil landing shares the canonical URL of the primary oil page", async ({ request }) => {
  const [main, alternate] = await Promise.all([
    request.get("/wymiana-oleju"),
    request.get("/wymiana-oleju-warszawa"),
  ]);
  expect(main.ok()).toBeTruthy();
  expect(alternate.ok()).toBeTruthy();
  const extractCanonical = (html: string) =>
    html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const primaryCanonical = extractCanonical(await main.text());
  const alternateCanonical = extractCanonical(await alternate.text());
  expect(primaryCanonical).toMatch(/\/wymiana-oleju$/);
  expect(alternateCanonical).toBe(primaryCanonical);
});

test("high-intent service descriptions stay concise and location-specific", async ({ request }) => {
  for (const path of ["/wymiana-opon-warszawa", "/wymiana-oleju", "/hamulce", "/zawieszenie"]) {
    const response = await request.get(path);
    expect(response.ok(), path).toBeTruthy();
    const html = await response.text();
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? "";
    expect(description.length, path).toBeGreaterThan(70);
    expect(description.length, path).toBeLessThanOrEqual(160);
    expect(description, path).toMatch(/Warszawa/);
  }
});


test("redesigned service finder filters by service and closes on Escape", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("header-service-search").click();
  const panel = page.getByTestId("nav-overlay");
  await expect(panel).toBeVisible();
  const input = page.getByTestId("service-finder-input");
  await expect(input).toBeFocused();
  await input.fill("hamulce");
  await expect(panel.locator('a[href="/hamulce"]')).toBeVisible();
  await expect(panel.locator('a[href="/wymiana-opon-warszawa"]')).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("mobile navigation searches Polish and Russian symptoms and exposes booking", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByTestId("mobile-action-bar")).toBeVisible();
  await expect(page.getByTestId("mobile-action-bar").locator('a[href="/booking"]')).toBeVisible();
  await page.getByTestId("mobile-nav-toggle").click();
  const input = page.getByTestId("service-finder-input");
  await expect(input).toBeFocused();
  await input.fill("масло");
  await expect(page.getByTestId("nav-overlay").locator('a[href="/wymiana-oleju"]')).toBeVisible();
  await input.fill("stuki");
  await expect(page.getByTestId("nav-overlay").locator('a[href="/naprawa-zawieszenia-warszawa"]')).toBeVisible();
  await page.getByTestId("close-nav").click();
  await expect(page.getByTestId("nav-overlay")).toHaveCount(0);
});


test("homepage provides four immediate customer actions and eleven service cards", async ({ page }) => {
  await page.goto("/");
  const actions = page.getByTestId("hero-quick-actions");
  await expect(actions.locator("a")).toHaveCount(4);
  await expect(actions.locator('a[href="/booking"]')).toBeVisible();
  await expect(actions.locator('a[href^="tel:"]')).toBeVisible();
  await expect(actions.locator('a[href="#wyceń-po-vin"]')).toBeVisible();
  await expect(actions.locator('a[href="/services"]')).toBeVisible();
  const services = page.getByTestId("services-visual-grid");
  await expect(services.getByTestId("visual-service-card")).toHaveCount(11);
  for (const href of ["/wymiana-oleju", "/wymiana-opon-warszawa", "/hamulce", "/klimatyzacja", "/diagnostyka-komputerowa-warszawa", "/naprawa-zawieszenia-warszawa"]) {
    await expect(services.locator('a[href="' + href + '"]')).toBeVisible();
  }
  await expect(page.locator("#objawy")).toHaveCount(1);
});

test("service catalogue lets visitors filter repairs without a long unstructured list", async ({ page }) => {
  await page.goto("/services");
  const catalog = page.getByTestId("service-catalogue");
  await expect(catalog).toBeVisible();
  const search = page.getByTestId("catalogue-search");
  await search.fill("dsg");
  await expect(catalog.getByTestId("service-result")).toHaveCount(1);
  await expect(catalog.locator('a[href="/wymiana-oleju-skrzynia-automatyczna-warszawa"]')).toBeVisible();
  await search.fill("");
  await catalog.locator('button[aria-pressed="false"]').filter({ hasText: /Naprawy|Ремонт|Mechanical/i }).first().click();
  await expect(catalog.locator('article[data-testid="service-result"] a[href="/wymiana-rozrzadu-warszawa"]')).toBeVisible();
  await expect(catalog.locator('article[data-testid="service-result"] a[href="/wymiana-opon-warszawa"]')).toHaveCount(0);
});


test("service landing photos load successfully instead of displaying broken placeholders", async ({ page }) => {
  for (const path of ["/wymiana-opon-warszawa", "/wymiana-oleju", "/hamulce"]) {
    const response = await page.goto(path);
    expect(response?.ok(), path).toBeTruthy();
    const media = page.getByTestId("service-landing-hero-media");
    await expect(media, path).toBeVisible();
    await expect(page.getByTestId("service-hero-book"), path).toBeVisible();
    const heroPhoto = media.locator("img");
    await expect.poll(
      () => heroPhoto.evaluate((img: HTMLImageElement) => img.complete ? img.naturalWidth : 0),
      { timeout: 20000, message: path + " hero image is missing or failed to decode" },
    ).toBeGreaterThan(0);

    const gallery = page.locator('section[aria-labelledby="landing-photos-hero-heading"]');
    await expect(gallery, path).toBeVisible();
    const galleryPhoto = gallery.locator("img").first();
    await galleryPhoto.scrollIntoViewIfNeeded();
    await expect.poll(
      () => galleryPhoto.evaluate((img: HTMLImageElement) => img.complete ? img.naturalWidth : 0),
      { timeout: 20000, message: path + " work photo is missing or cannot be optimized" },
    ).toBeGreaterThan(0);
    await expect(galleryPhoto).not.toHaveAttribute("src", /[?&]q=55(?:&|$)/);
  }
});


test("mobile tyre page prioritizes booking above the large photo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/wymiana-opon-warszawa");
  expect(response?.ok()).toBeTruthy();
  const action = page.getByTestId("service-hero-book");
  const photo = page.getByTestId("service-landing-hero-media");
  await expect(action).toBeVisible();
  await expect(photo).toBeVisible();
  const [buttonBox, photoBox] = await Promise.all([action.boundingBox(), photo.boundingBox()]);
  expect(buttonBox && photoBox && buttonBox.y < photoBox.y).toBeTruthy();
});



test("approved three BMWs remain uncropped on phone and desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.getByTestId("home-hero");
  await expect(hero).toHaveAttribute("data-hero-layout", "full-bleed");
  const media = page.getByTestId("hero-background-film");
  await expect(media).toHaveAttribute("data-cars-visible", "three");
  await expect(hero.locator('[data-hero-background="true"]')).toHaveCount(1);
  await expect(hero.locator('video[poster="/images/bess-motors-hero-poster.webp"]')).toHaveCount(1);
  const image = media.locator("img");
  const video = media.locator("video");
  await expect.poll(() => image.evaluate(el => getComputedStyle(el).objectFit)).toBe("contain");
  await expect.poll(() => video.evaluate(el => getComputedStyle(el).objectFit)).toBe("contain");

  for (const width of [360, 390, 428, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await media.boundingBox();
    expect(box && box.width > width * (width >= 1024 ? 0.5 : 0.9)).toBeTruthy();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete ? el.naturalWidth : 0)).toBeGreaterThan(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "overflow at " + width).toBeLessThanOrEqual(1);
  }
});

test("BESS 3.0 portfolio shows real before and after work photos", async ({ page }) => {
  await page.goto("/");
  const cases = page.getByTestId("home-case-studies");
  await expect(cases).toBeVisible();
  await expect(cases.getByTestId("work-case-card")).toHaveCount(2);
  const photos = cases.getByTestId("work-case-card").first().locator("img");
  await expect(photos).toHaveCount(2);
  await photos.first().scrollIntoViewIfNeeded();
  await expect.poll(
    () => photos.first().evaluate((img: HTMLImageElement) => img.complete ? img.naturalWidth : 0),
    { timeout: 20000 },
  ).toBeGreaterThan(0);
  await expect(cases.locator('a[href="/gallery?tab=repairs"]').first()).toBeVisible();
});

test("documented gallery work is present in HTML and linked to existing public service galleries", async ({ page, request }) => {
  const cases = [
    { title: "BMW X7", image: "/media/bmw-x7/front.webp", target: "/hamulce#bmw-x7" },
    { title: "Audi A6", image: "/images/works/before-after/audi-a6-suspension/after/01.jpg", target: "/naprawa-zawieszenia-warszawa#landing-photos-heading" },
    { title: "Mercedes-AMG G 63", image: "/media/g63/headliner.webp", target: "/gwiezdne-niebo-w-samochodzie-warszawa#mercedes-amg-g63" },
  ];
  const response = await request.get("/gallery");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  for (const work of cases) {
    expect(html).toContain(work.title);
    expect(html).toContain('href="' + work.target + '"');
    expect((await request.get(work.image)).ok(), work.image).toBeTruthy();
    const [url, anchor] = work.target.split("#");
    const landing = await request.get(url);
    expect(landing.ok(), url).toBeTruthy();
    expect(await landing.text()).toContain('id="' + anchor + '"');
  }
  await page.goto("/gallery");
  const section = page.getByTestId("gallery-documented-work");
  await expect(section.getByTestId("documented-work-card")).toHaveCount(3);
  for (const card of await section.getByTestId("documented-work-card").all()) {
    await expect(card.locator("img")).toHaveAttribute("loading", "lazy");
    await expect(card.getByRole("link")).toHaveCount(1);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toMatch(/\/gallery<\/loc>\s*<lastmod>2026-12-13/);
});

test("portfolio repairs tab has usable before-after images and expandable detail", async ({ page }) => {
  await page.goto("/gallery?tab=repairs");
  const cases = page.getByTestId("repair-portfolio-case");
  await expect(cases.first()).toBeVisible();
  const comparison = cases.first().getByTestId("before-after-comparison");
  await expect(comparison.locator("img")).toHaveCount(2);
  const detail = cases.first().locator("details");
  await expect(detail).toHaveCount(1);
  await detail.locator("summary").click();
  await expect(detail).toHaveAttribute("open", "");
  await cases.first().getByTestId("before-after-comparison").locator("button").first().click();
  await expect(page.getByRole("dialog", { name: /Wymiana|Замена|Brake/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: /Wymiana|Замена|Brake/i })).toHaveCount(0);
});

test("booking includes quick service paths and retains existing booking flow", async ({ page }) => {
  await page.goto("/booking");
  const quickStart = page.getByTestId("booking-quick-start");
  await expect(quickStart).toBeVisible();
  await expect(quickStart.locator('a[href*="items=oil_filter"]').first()).toBeVisible();
  const brakes = quickStart.locator('a[href*="category=brakes"]');
  await expect(brakes).toHaveAttribute("href", "/booking?category=brakes#wybor-uslug");
  await expect(quickStart.locator('a[href*="/sezonowa-wymiana-opon-warszawa"]').first()).toBeVisible();
  await expect(page.getByTestId("booking-quote-flow")).toBeVisible();
  const steps = page.getByTestId("booking-quote-flow").locator('ol[aria-label]');
  await expect(steps.locator("li")).toHaveCount(3);
  await brakes.click();
  await expect(page.getByTestId("booking-mobile-category")).toHaveValue("brakes");
});

test("service process uses readable cards rather than horizontal scrolling table", async ({ page }) => {
  await page.goto("/wymiana-opon-warszawa");
  const steps = page.getByTestId("service-process-steps");
  await expect(steps).toBeVisible();
  await expect(steps.locator("li").first()).toBeVisible();
  await expect(steps.locator("table")).toHaveCount(0);
});

test("new homepage remains usable at small mobile widths", async ({ page }) => {
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 840 });
    // Landing content should be usable without waiting for heavy hero media to
    // finish loading. Still assert both links and zero horizontal overflow.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("home-hero").locator('a[href="/booking"]').first()).toBeVisible();
    await expect(page.getByTestId("home-hero").locator('a[href="/services"]').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "horizontal overflow at " + width).toBeLessThanOrEqual(1);
  }
});

test("desktop header becomes compact after scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const header = page.locator('[data-site-header] > div > div').first();
  const initial = (await header.boundingBox())?.height ?? 0;
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await expect.poll(async () => (await header.boundingBox())?.height ?? 0).toBeLessThan(initial);
});



test("BESS hero matches the approved premium automotive design", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByTestId("home-hero");
  await expect(hero).toHaveAttribute("data-hero-design", "automotive-showcase-2026");
  await expect(hero.getByRole("heading", { level: 1 })).toContainText("Mechanik samochodowy Warszawa Włochy");
  const headline = hero.getByTestId("hero-editorial-headline");
  await expect(headline).toContainText("Kompleksowy serwis");
  await expect(headline).toContainText("Twojego samochodu.");
  await expect(headline).toContainText("Szybko i bez stresu.");
  await expect(hero.getByTestId("hero-quick-actions").locator("a")).toHaveCount(4);
  const nextSection = await hero.evaluate(section => section.nextElementSibling?.getAttribute("aria-labelledby"));
  expect(nextSection).toBe("popular-services-heading");
  await expect(page.getByTestId("home-trust-summary")).toBeVisible();
  await expect(page.getByTestId("home-google-ribbon")).toBeVisible();
  await expect(page.getByText("Ponad 500 opinii w Google")).toHaveCount(0);
});


test("mobile homepage has four large actions and app-like five-item navigation", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/");
  const hero = page.getByTestId("home-hero");
  await expect(hero.getByTestId("hero-editorial-headline")).toBeVisible();
  await expect(hero.getByTestId("hero-quick-actions").locator("a")).toHaveCount(4);
  const bar = page.getByTestId("mobile-action-bar");
  await expect(bar).toBeVisible();
  await expect(bar.locator('a[href="/"]')).toBeVisible();
  await expect(bar.locator('a[href="/services"]')).toBeVisible();
  await expect(bar.locator('a[href="/booking"]')).toBeVisible();
  await expect(bar.locator('a[href="/cennik"]')).toBeVisible();
  await bar.getByTestId("mobile-bottom-menu").click();
  await expect(page.getByTestId("nav-overlay")).toBeVisible();
  await page.getByTestId("close-nav").click();
  await expect(page.getByTestId("nav-overlay")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("automotive headline uses a distinct condensed display face while the body stays readable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const headline = page.getByTestId("hero-editorial-headline");
  await expect(headline).toBeVisible();
  const typography = await page.evaluate(() => {
    const title = document.querySelector('[data-testid="hero-editorial-headline"]');
    if (!title) return null;
    const heading = getComputedStyle(title);
    const body = getComputedStyle(document.body);
    return {
      titleFamily: heading.fontFamily,
      bodyFamily: body.fontFamily,
      titleWeight: Number(heading.fontWeight),
      text: title.textContent,
    };
  });
  expect(typography).not.toBeNull();
  expect(typography?.titleFamily).toMatch(/Roboto[_ ]Condensed/i);
  expect(typography?.bodyFamily).toMatch(/Inter/i);
  expect(typography?.titleWeight).toBeLessThanOrEqual(750);
  expect(typography?.text).toContain("Szybko i bez stresu.");

  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 840 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "new condensed font overflow at " + width).toBeLessThanOrEqual(1);
    await expect(headline).toBeVisible();
  }
});


test("public site brand palette unifies primary, secondary and accent controls", async ({ page }) => {
  await page.goto("/");
  const root = page.locator(".bm-public");
  await expect(root).toHaveCount(1);
  const tokens = await root.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      primary: style.getPropertyValue("--bm-primary").trim(),
      hover: style.getPropertyValue("--bm-primary-hover").trim(),
      accent: style.getPropertyValue("--bm-accent").trim(),
      text: style.getPropertyValue("--bm-copy").trim(),
    };
  });
  expect(tokens).toEqual({
    primary: "#e10600",
    hover: "#c90a05",
    accent: "#ff625c",
    text: "#c9d1d9",
  });

  const hero = page.getByTestId("home-hero");
  const primary = hero.locator(".bm-btn-primary").first();
  const secondary = hero.locator(".bm-btn-secondary").first();
  await expect(primary).toBeVisible();
  await expect(secondary).toBeVisible();
  const getBg = async (locator: typeof primary) =>
    locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  const getText = async (locator: typeof primary) =>
    locator.evaluate((element) => getComputedStyle(element).color);

  await expect.poll(() => getBg(primary)).toBe("rgb(225, 6, 0)");
  await expect.poll(() => getText(primary)).toBe("rgb(255, 255, 255)");
  await expect.poll(() => getText(secondary)).toBe("rgb(248, 250, 252)");
  await primary.hover();
  await expect.poll(() => getBg(primary)).toBe("rgb(201, 10, 5)");

  const accent = hero.locator(".text-bm-accent").first();
  await expect.poll(() => getText(accent)).toBe("rgb(255, 98, 92)");

  await page.goto("/wymiana-opon-warszawa");
  const landingBook = page.getByTestId("service-hero-book");
  await expect(landingBook).toBeVisible();
  await expect.poll(() => getBg(landingBook)).toBe("rgb(225, 6, 0)");

  await page.goto("/services");
  const catalogueBook = page.getByTestId("service-catalogue").locator(".bm-btn-primary").first();
  await expect(catalogueBook).toBeVisible();
  await expect.poll(() => getBg(catalogueBook)).toBe("rgb(225, 6, 0)");
});


test("all 19 customization pages have canonical SEO metadata and labeled illustrations", async ({ page }) => {
  const slugs = [
    "personalizacja-samochodu-warszawa",
    "gwiezdne-niebo-w-samochodzie-warszawa",
    "oswietlenie-ambientowe-samochodu-warszawa",
    "wygluszenie-samochodu-warszawa",
    "obszywanie-kierownicy-warszawa",
    "obszywanie-foteli-samochodowych-warszawa",
    "obszywanie-podsufitki-samochodowej-warszawa",
    "obszywanie-boczkow-drzwi-warszawa",
    "montaz-body-kitu-warszawa",
    "montaz-spoilera-samochodowego-warszawa",
    "montaz-splittera-warszawa",
    "aromatyzacja-samochodu-warszawa",
    "montaz-apple-carplay-warszawa",
    "oklejanie-samochodu-folia-warszawa",
    "pranie-tapicerki-samochodowej-warszawa",
    "montaz-ducktaila-warszawa",
    "przyciemnianie-szyb-samochodowych-warszawa",
    "podswietlenie-podwozia-samochodu-warszawa",
    "usuwanie-wgniecen-bez-lakierowania-warszawa",
  ];
  const titles = new Set<string>();
  for (const slug of slugs) {
    const response = await page.goto("/" + slug);
    expect(response?.status(), slug).toBe(200);
    const h1 = page.locator("main h1");
    await expect(h1, slug).toHaveCount(1);
    const title = await page.title();
    expect(title, slug).toContain("Warszawa");
    expect(titles.has(title), "duplicate SEO title for " + slug).toBe(false);
    titles.add(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp("/" + slug + "$"));
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/i);
    if (slug === "oswietlenie-ambientowe-samochodu-warszawa") {
      const gallery = page.getByTestId("enhancement-photo-gallery");
      await expect(gallery.locator("img")).toHaveCount(6);
      await gallery.getByTestId("enhancement-gallery-more").click();
      await expect(gallery.locator("img")).toHaveCount(19);
    } else if (slug === "montaz-apple-carplay-warszawa" || slug === "gwiezdne-niebo-w-samochodzie-warszawa") {
      await expect(page.getByTestId("enhancement-photo-gallery").locator("img")).toHaveCount(slug.startsWith("montaz") ? 4 : 5);
    } else if (slug === "wygluszenie-samochodu-warszawa") {
      await expect(page.getByTestId("enhancement-photo-gallery").locator("img")).toHaveCount(3);
    } else if (Object.hasOwn(temporaryServicePhotos, slug)) {
      const illustration = page.locator('main[data-testid="enhancement-service-page"] figure').filter({
        hasText: "Zdjęcie poglądowe. Nie przedstawia realizacji BESS MOTORS.",
      });
      await expect(page.locator('main[data-testid="enhancement-service-page"] img')).toHaveCount(1);
      await expect(illustration.getByRole("img")).toHaveAttribute("alt", temporaryServicePhotos[slug].alt);
    } else {
      await expect(page.locator('main[data-testid="enhancement-service-page"] img')).toHaveCount(0);
    }
  }
  await page.goto("/oswietlenie-ambientowe-samochodu-warszawa");
  await expect(page.getByTestId("enhancement-quote")).toBeVisible();
  const ambientPhoto = await page.request.get("/images/enhancements/ambient/ambient-08.webp");
  expect(ambientPhoto.ok()).toBeTruthy();
  expect(ambientPhoto.headers()["content-type"]).toContain("image/webp");
  const galleryButton = page.getByTestId("enhancement-photo-open").first();
  await galleryButton.click();
  await expect(page.getByTestId("enhancement-gallery-lightbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("enhancement-gallery-lightbox")).toHaveCount(0);
  const noisePhoto = await page.request.get("/images/enhancements/soundproofing/wyciszenie-02.webp");
  expect(noisePhoto.ok()).toBeTruthy();
  expect(noisePhoto.headers()["content-type"]).toContain("image/webp");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const nodes = ld.flatMap((source) => {
    const data: { "@graph"?: Record<string, unknown>[]; "@type"?: string } = JSON.parse(source);
    return data["@graph"] ?? [data];
  });
  const addedService = nodes.find((node) =>
    node["@type"] === "Service" &&
    node["@id"] === "https://www.bess-motors.com/oswietlenie-ambientowe-samochodu-warszawa#service"
  );
  expect(addedService).toBeDefined();
  expect(addedService).not.toHaveProperty("offers");
  expect(addedService).not.toHaveProperty("price");
  expect(addedService).not.toHaveProperty("priceCurrency");
});

test("customization category is discoverable in catalogue and multilingual service search", async ({ page }) => {
  await page.goto("/services");
  const category = page.getByRole("button", { name: "Personalizacja", exact: true });
  await category.click();
  const area = page.getByTestId("services-customization");
  await expect(area).toBeVisible();
  await expect(area.getByTestId("customization-catalog-card")).toHaveCount(18);
  await page.getByTestId("catalogue-search").fill("CarPlay");
  await expect(area.getByTestId("customization-catalog-card")).toHaveCount(1);
  await expect(area.locator('a[href="/montaz-apple-carplay-warszawa"]')).toBeVisible();
  await page.getByTestId("catalogue-search").fill("шумоизоляция");
  await expect(area.getByTestId("customization-catalog-card")).toHaveCount(1);
  await expect(area.locator('a[href="/wygluszenie-samochodu-warszawa"]')).toBeVisible();
  await page.getByTestId("header-service-search").click();
  await page.getByTestId("service-finder-input").fill("obszywanie kierownicy");
  const results = page.getByTestId("enhancement-search-result");
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAttribute("href", "/obszywanie-kierownicy-warszawa");
});

test("new customization hub is present in sitemap and links from homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="/personalizacja-samochodu-warszawa"]').first()).toBeVisible();
  const response = await page.request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  for (const slug of ["personalizacja-samochodu-warszawa", "oswietlenie-ambientowe-samochodu-warszawa", "montaz-apple-carplay-warszawa", "pranie-tapicerki-samochodowej-warszawa"]) {
    expect(xml).toContain("/" + slug);
  }
});


test("SEO 2026-11-18: strongest existing landing pages have local, honest snippets", async ({ page }) => {
  await page.goto("/wymiana-opon-warszawa");
  await expect(page).toHaveTitle(/Wymiana opon Warszawa.*od/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Okęcia.*wyważaniem.*Aleja Krakowska/);

  await page.goto("/wymiana-oleju");
  await expect(page).toHaveTitle(/Wymiana oleju i filtra Warszawa.*80 zł robocizna/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Warszawa Włochy.*80 zł.*kodem BessMotors.*Materiały osobno po VIN/);

  await page.goto("/wymiana-oleju-skrzynia-automatyczna-warszawa");
  await expect(page).toHaveTitle(/Wymiana oleju w skrzyni automatycznej Warszawa.*ATF i DSG/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Statyczna wymiana oleju.*Warszawie Włochach.*VIN/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Nie oferujemy dynamicznej wymiany ATF.", { exact: false }).first()).toBeVisible();

  await page.goto("/blog/wymiana-rozrzadu-ile-trwa");
  await expect(page).toHaveTitle(/Ile trwa wymiana rozrządu\? Zwykle 1–2 dni robocze/);
  await expect(page.locator("article h1")).toContainText("Ile trwa wymiana rozrządu?");
  await expect(page.locator("article")).toContainText("1–2 dni robocze");
  const timingCta = page.locator("article").getByRole("link", { name: "Wymiana rozrządu w Warszawie — wycena i termin" }).first();
  await expect(timingCta).toBeVisible();
  await expect(timingCta).toHaveAttribute("href", "/wymiana-rozrzadu-warszawa");
  await expect(page.locator("article").getByRole("link", { name: "Zadzwoń: +48 791 257 229", exact: true })).toHaveAttribute("href", "tel:+48791257229");
  await expect(page.locator('meta[property="article:modified_time"]')).toHaveAttribute("content", /2026-12-22/);
});

test("SEO 2026-11-18: sitemap lastmod is truthful and IndexNow host key is served", async ({ request }) => {
  const key = "4020106655944b1eb4cb23c4a8dbe1bb";
  const proof = await request.get("/" + key + ".txt");
  expect(proof.status()).toBe(200);
  expect((await proof.text()).trim()).toBe(key);

  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  expect(xml).toMatch(/blog\/wymiana-rozrzadu-ile-trwa<\/loc>\s*<lastmod>2026-12-22/);
  expect(xml).toMatch(/wymiana-oleju-skrzynia-automatyczna-warszawa<\/loc>\s*<lastmod>2026-12-26/);
  expect(xml).toMatch(/\/hamulce<\/loc>/);
  expect(xml).not.toMatch(/\/hamulce-warszawa<\/loc>/);
  expect(xml).toContain("/oswietlenie-ambientowe-samochodu-warszawa");
  expect(xml).toMatch(/pranie-tapicerki-samochodowej-warszawa<\/loc>\s*<lastmod>2026-12-22/);
  expect(xml).toMatch(/obszywanie-podsufitki-samochodowej-warszawa<\/loc>\s*<lastmod>2026-12-22/);
  expect(xml).toMatch(/mechanik-warszawa-wlochy<\/loc>\s*<lastmod>2026-12-28/);
});


test("customer tyre estimate uses published tariff and a WhatsApp quote without submission", async ({ page }) => {
  for (const path of ["/opony","/wulkanizacja-warszawa","/wymiana-opon-warszawa","/sezonowa-wymiana-opon-warszawa"]) {
    await page.goto(path);
    const calculator = page.getByTestId("public-tyre-estimate");
    await expect(calculator).toHaveCount(1);
    await expect(calculator.getByTestId("tyre-estimate-tpms")).toHaveCount(0);
    await expect(calculator.getByTestId("tyre-estimate-disposal")).toHaveCount(0);
    await expect(calculator).not.toContainText(/TPMS|Utylizacja/i);
    await expect(page.getByTestId("tyre-estimate-total")).toHaveText("220 zł");
  }
  await expect(page.getByTestId("tyre-estimate-rim").locator('option[value="R24"]')).toHaveCount(0);
  await page.getByTestId("tyre-estimate-runflat").selectOption("4");
  await page.getByTestId("tyre-estimate-storage").selectOption("loose");
  await expect(page.getByTestId("tyre-estimate-total")).toHaveText("530 zł");
  const href = await page.getByTestId("tyre-estimate-quote").getAttribute("href");
  const url = new URL(href!);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/48791257229");
  expect(url.searchParams.get("text")).toContain("530 zł");
  expect(url.searchParams.get("text")).toContain("RunFlat: 4");
  expect(url.searchParams.get("text")).not.toMatch(/TPMS|Utylizacja/i);
  await page.getByTestId("tyre-estimate-rim").selectOption("R20");
  await expect(page.getByTestId("tyre-estimate-total")).toHaveText("660 zł");
});

test("customer maintenance estimate selects existing booking items without duplicate oil filter", async ({ page }) => {
  for (const path of ["/wymiana-oleju", "/wymiana-filtrow-warszawa"]) {
    await page.goto(path);
    await expect(page.getByTestId("public-maintenance-estimate")).toHaveCount(1);
    await expect(page.getByTestId("maintenance-estimate-total")).toHaveText("80 zł");
  }
  await page.getByTestId("maintenance-estimate-air_filter").check();
  await page.getByTestId("maintenance-estimate-cabin_filter").check();
  await page.getByTestId("maintenance-estimate-fuel_filter").check();
  await expect(page.getByTestId("maintenance-estimate-total")).toHaveText("251 zł");
  await expect(page.getByTestId("maintenance-estimate-book")).toHaveAttribute("href", "/booking?items=oil_filter,air_filter,cabin_filter,fuel_filter");
  for (const id of ["oil_filter","air_filter","cabin_filter","fuel_filter"]) await page.getByTestId("maintenance-estimate-" + id).uncheck();
  await expect(page.getByTestId("maintenance-estimate-total")).toHaveText("0 zł");
  await expect(page.getByTestId("maintenance-estimate-book")).toHaveCount(0);
});

test("lighting project preferences update the schematic and the quote link", async ({ page }) => {
  await page.goto("/oswietlenie-ambientowe-samochodu-warszawa");
  const ambient = page.getByTestId("lighting-planner-ambient");
  await expect(ambient).toBeVisible();
  await ambient.getByTestId("planner-color-blue").click();
  await expect(ambient.getByTestId("planner-color-blue")).toHaveAttribute("aria-pressed", "true");
  await ambient.getByRole("checkbox", { name: "Konsola", exact: true }).check();
  const ambientQuote = new URL((await ambient.getByTestId("planner-quote").getAttribute("href"))!);
  expect(ambientQuote.searchParams.get("text")).toContain("Niebieski");
  expect(ambientQuote.searchParams.get("text")).toContain("Konsola");
  for (const name of ["Deska","Drzwi","Konsola"]) await ambient.getByRole("checkbox",{name,exact:true}).uncheck();
  await expect(ambient.getByTestId("planner-quote")).toHaveCount(0);

  await page.goto("/gwiezdne-niebo-w-samochodzie-warszawa");
  const stars = page.getByTestId("lighting-planner-stars");
  await expect(stars).toBeVisible();
  await stars.getByTestId("planner-color-purple").click();
  await stars.getByTestId("planner-density").selectOption("2");
  await stars.getByLabel("Konstrukcja dachu").selectOption("0");
  await expect(stars.getByTestId("planner-preview").locator("circle")).toHaveCount(96);
  await stars.getByRole("checkbox", { name: "Efekt komety" }).check();
  await stars.getByRole("checkbox", { name: "Migotanie" }).check();
  await expect(stars.getByTestId("planner-preview").locator("circle")).toHaveCount(105);
  const quote = new URL((await stars.getByTestId("planner-quote").getAttribute("href"))!);
  expect(quote.origin).toBe("https://wa.me");
  expect(quote.searchParams.get("text")).toContain("Fioletowy");
  expect(quote.searchParams.get("text")).toContain("Gęstość: Gęsta");
  expect(quote.searchParams.get("text")).toContain("Kometa: tak");
  expect(quote.searchParams.get("text")).toContain("Migotanie: tak");
});

test("editorial pages and all new customer tool routes are discoverable and valid", async ({ page, request }) => {
  const hub = await request.get("/blog");
  expect(hub.ok()).toBeTruthy();
  const html = await hub.text();
  const posts = [...new Set([...html.matchAll(/href="(\/blog\/[^"#?]+)"/g)].map(m=>m[1]))];
  expect(posts).toHaveLength(14);
  for (const path of posts) {
    const response = await request.get(path);
    expect(response.ok(), path).toBeTruthy();
    const body = await response.text();
    expect(body).toContain('data-testid="blog-author"');
    expect(body).toContain('BlogPosting');
    expect(body).toContain('BreadcrumbList');
    expect(body).toContain('rel="canonical"');
    expect(body).toContain('https://www.bess-motors.com' + path);
  }
  await page.goto("/blog/ile-kosztuje-wymiana-oleju");
  await expect(page.getByTestId("blog-toc")).toBeVisible();
  await expect(page.locator("article h2#sekcja-1")).toBeVisible();
  await expect(page.locator("article h2#pytania")).toBeVisible();
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(scripts.some(s=>JSON.parse(s)["@type"] === "FAQPage")).toBeTruthy();
  for (const path of ["/blog/jak-przygotowac-auto-do-montazu-carplay","/blog/jak-zaplanowac-gwiezdna-podsufitke","/wymiana-opon-warszawa","/wymiana-oleju","/gwiezdne-niebo-w-samochodzie-warszawa","/blog"]) {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(path + "</loc>");
  }
  const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  expect(og).toBeTruthy();
  const imagePath = new URL(og!, "https://www.bess-motors.com").pathname;
  expect((await request.get(imagePath)).ok()).toBeTruthy();
});
