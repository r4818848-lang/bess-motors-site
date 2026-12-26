import { test, expect } from "@playwright/test";
import { getPriceItem } from "../src/lib/price-list";
import { buildCartLine, formatPln } from "../src/lib/booking-cart";
import { expectMobileLayout } from "./mobile-layout-helpers";

test.describe("Customer conversion (synthetic, no live lead delivery)",()=>{
  test.use({isMobile:true,hasTouch:true,serviceWorkers:"block"});
  test.beforeEach(async({page})=>{
    await page.addInitScript(()=>{
      // WebKit can bypass Playwright routes for requests from SW-controlled pages.
      // Synthetic lead tests must never contact the real submission API. Do not
      // change the production PWA registration or SW behaviour.
      if ("serviceWorker" in navigator) {
        Object.defineProperty(navigator.serviceWorker, "register", {
          configurable: true, value: () => Promise.reject(new Error("PWA disabled for synthetic network test")),
        });
      }
      localStorage.setItem("bess-cookie-consent","denied");
      if(!localStorage.getItem("bess-locale")) localStorage.setItem("bess-locale","pl");
    });
    await page.setViewportSize({width:390,height:700});
    // Fail closed on any unmocked inquiry in this suite; test-specific routes take precedence.
    await page.context().route(url => url.pathname === "/api/call-request", route => route.abort("blockedbyclient"));
    await page.route(url=>/(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|facebook\.com|facebook\.net|mc\.yandex\.ru|mc\.yandex\.com)$/.test(url.hostname),route=>route.abort());
  });

  test("calculator quantities reach the booking and retries keep data",async({page})=>{
    const date="2027-01-05",time="10:00";
    let calendarRequests=0;
    await page.route(url=>url.pathname==="/api/appointments/availability",route=>{
      calendarRequests++;
      return route.fulfill({status:200,json:{verified:true,available:[{date,time,available:true}]}});
    });
    const payloads:Record<string,unknown>[]=[];
    await page.route(url=>url.pathname==="/api/call-request",async route=>{
      payloads.push(route.request().postDataJSON());
      await route.fulfill(payloads.length===1?{status:502,json:{ok:false,error:"cloud_failed"}}:{json:{ok:true,cloud:true}});
    });
    await page.goto("/cennik");
    await page.getByTestId("calculator-category").selectOption("maintenance");
    await page.getByTestId("calculator-item-spark_plugs").click();
    await page.getByTestId("calculator-qty-spark_plugs").fill("6");
    const total=formatPln(buildCartLine(getPriceItem("spark_plugs")!,"Spark plugs",6).lineTotal);
    await expect(page.getByTestId("calculator-total")).toContainText(total);
    await expect(page.getByTestId("calculator-book")).toHaveAttribute("href",/qty=spark_plugs:6/);
    await page.getByTestId("calculator-book").click();
    await expect(page.getByTestId("booking-mobile-cart")).toContainText(total);
    await page.getByTestId("booking-mobile-cart").getByRole("button").click();
    await page.getByTestId("booking-phone").fill("500600700");
    await expect.poll(()=>calendarRequests,{message:"Calendar request must reach the synthetic route"}).toBeGreaterThan(0);
    await expect(page.getByTestId("arrival-"+date+"-"+time)).toBeVisible();
    await page.getByTestId("arrival-"+date+"-"+time).click();
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("booking-submit-error")).toBeVisible();
    await expect(page.getByTestId("booking-phone")).toHaveValue("500600700");
    await page.getByTestId("booking-submit").click();
    await expect(page).toHaveURL(/\/booking\/thank-you/);
    expect(payloads).toHaveLength(2);
    expect(payloads[0].clientRequestId).toBe(payloads[1].clientRequestId);
    expect(payloads[1]).toMatchObject({desiredDate:date,desiredTime:time,services:[{id:"spark_plugs",quantity:6}]});
  });

  test("tyre preference saves the selected work and never books an appointment", async ({page}) => {
    let appointmentPosts = 0;
    await page.route(url => url.pathname === "/api/appointments", route => {
      if (route.request().method() === "POST") appointmentPosts++;
      return route.abort();
    });
    let payload: Record<string, unknown> | undefined;
    const date = "2030-01-03", time = "11:00";
    await page.route(url => url.pathname === "/api/appointments/availability", route =>
      route.fulfill({ json: { verified:false, available:[], slots:[], kind:"arrival_preference", preferences:[{date,time}] } }));
    await page.route(url => url.pathname === "/api/call-request", route => {
      payload = route.request().postDataJSON();
      return route.fulfill({ json:{ ok:true, cloud:true, duplicate:true, conversionReceipt:null } });
    });
    await page.goto("/wymiana-opon-warszawa");
    const form = page.locator("#zapis-opony");
    await form.getByRole("combobox", { name:"Usługa", exact:true }).selectOption("balance");
    await form.getByRole("combobox", { name:"Rozmiar R", exact:true }).selectOption("R18");
    await form.getByLabel("Preferowany dzień").selectOption(date);
    await form.getByLabel("Preferowana godzina").selectOption(time);
    await form.getByTestId("booking-phone").fill("500600700");
    await form.getByTestId("booking-submit").click();
    await expect(page).toHaveURL(/\/booking\/thank-you/);
    expect(payload).toMatchObject({serviceLabel:"Wyważanie kół, R18",desiredDate:date,desiredTime:time});
    expect(appointmentPosts).toBe(0);
    expect(await page.evaluate(() => sessionStorage.getItem("bess-conversion-counted"))).toBeNull();
  });

  test("an unverified calendar never offers fake times",async({page})=>{
    await page.route(url=>url.pathname==="/api/appointments/availability",route=>route.fulfill({json:{verified:false,available:[{date:"2027-01-05",time:"10:00",available:true}]}}));
    await page.goto("/booking?items=spark_plugs");
    await page.getByTestId("booking-mobile-cart").getByRole("button").click();
    await expect(page.getByTestId("preferred-arrival")).toContainText("Nie możemy teraz sprawdzić kalendarza");
    await expect(page.getByTestId("preferred-arrival").getByRole("button")).toHaveCount(0);
  });

  test("VIN optional with make, model, problem; photo handoff is explicit",async({page})=>{
    let payload:Record<string,unknown>|undefined;
    await page.route(url=>url.pathname==="/api/call-request",async route=>{
      payload=route.request().postDataJSON();
      await route.fulfill({json:{ok:true,cloud:true}});
    });
    await page.goto("/");
    const form=page.getByTestId("vin-inquiry-form");
    await expect(form.locator("#vin-phone")).toBeEnabled();
    await form.locator("#vin-phone").fill("500600700");
    await form.locator("#vin-brand").fill("BMW");
    await form.locator("#vin-model").fill("X5");
    await form.locator("#vin-problem").fill("Synthetic diagnostic check");
    await form.getByTestId("vin-photo-whatsapp").check();
    await expect(form.locator('input[type="file"]')).toHaveCount(0);
    await expect(form.locator("#vin-phone")).toHaveValue(/^\d{9}$/);
    await expect(form.locator("#vin-brand")).toHaveValue("BMW");
    await expect(form.locator("#vin-model")).toHaveValue("X5");
    await expect(form.locator("#vin-problem")).toHaveValue("Synthetic diagnostic check");
    await form.getByTestId("vin-inquiry-submit").click();
    await expect.poll(()=>payload?.comment,{message:"VIN inquiry must reach the synthetic route"}).toContain("Synthetic diagnostic check");
    await expect(page.getByTestId("vin-photo-send-link")).toBeVisible();
    expect(payload?.comment).toContain("Synthetic diagnostic check");
    expect(payload?.comment).toContain("WhatsApp");
    expect(payload?.vin).toBeUndefined();
  });

  for(const [locale,search] of Object.entries({pl:"Szukaj usługi",ru:"Найти услугу",uk:"Знайти послугу",en:"Find a service"})){
    test("public forms render in "+locale,async({page})=>{
      await page.goto("/cennik");
      await page.evaluate(l=>localStorage.setItem("bess-locale",l),locale);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang",locale);
      await expect(page.getByTestId("calculator-search")).toHaveAccessibleName(search);
      await expect(page.getByTestId("full-service-calculator")).toBeVisible();
      await expectMobileLayout(page);
      await page.goto("/booking");
      await expect(page.locator("html")).toHaveAttribute("lang",locale);
      await expect(page.getByTestId("booking-quote-flow")).toBeVisible();
      await expectMobileLayout(page);
    });
  }
  for(const size of [{width:820,height:1180},{width:667,height:375}]){
    test("tablet or landscape "+size.width+"x"+size.height,async({page})=>{
      await page.setViewportSize(size);
      for(const path of ["/","/services","/cennik","/booking"]){
        await page.goto(path);
        await expectMobileLayout(page);
      }
    });
  }
});
