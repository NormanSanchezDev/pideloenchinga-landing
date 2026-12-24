import { spawn, spawnSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:4190").replace(/\/$/, "");
const output = "output/playwright/responsive";
const viewports = [
  [320, 568], [320, 640], [360, 800], [375, 812], [390, 844], [430, 932],
  [600, 900], [768, 1024], [820, 1180], [1024, 768], [1280, 720],
  [1440, 900], [1920, 1080], [2560, 1440], [3840, 2160],
  [640, 360], [844, 390], [1024, 600], [1280, 600], [2560, 1080],
];
const fullPageWidths = new Set([320, 768, 1440]);
const preview = process.env.BASE_URL ? null : spawn(process.execPath, [
  "node_modules/wrangler/bin/wrangler.js", "dev", "--local", "--ip", "127.0.0.1", "--port", "4190",
], { stdio: "inherit" });
const errors = [];
let browser;

async function waitForPreview() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (preview?.exitCode != null) break;
    try {
      const response = spawnSync("curl", ["--silent", "--output", "/dev/null", "--write-out", "%{http_code}", baseUrl], { encoding: "utf8" });
      if (response.status === 0 && Number(response.stdout) >= 200 && Number(response.stdout) < 400) return;
    } catch {
      // Wrangler may still be starting.
    }
    await wait(500);
  }
  throw Error(`Static preview did not respond at ${baseUrl}. Run pnpm build first.`);
}

try {
  await mkdir(output, { recursive: true });
  await waitForPreview();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ locale: "es-MX", reducedMotion: "reduce", deviceScaleFactor: 1 });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize({ width: viewports[0][0], height: viewports[0][1] });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all(Array.from(document.images, (image) => {
    image.loading = "eager";
    return image.decode().catch(() => undefined);
  })));
  if (await page.locator(".hero-phone").evaluate((element) => getComputedStyle(element).animationName) !== "none") {
    errors.push("Reduced motion: hero entrance animation is active.");
  }
  if (await page.locator(".hero-letter, .hero-product, .hero-burst i").evaluateAll((elements) => elements.some((element) => getComputedStyle(element).animationName !== "none"))) {
    errors.push("Reduced motion: headline or product animation is active.");
  }

  for (const [width, height] of viewports) {
    const initialErrors = errors.length;
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(80);
    const metrics = await page.evaluate(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const { x, y, right, bottom, width, height } = element.getBoundingClientRect();
        return { x, y, right, bottom, width, height };
      };
      const grid = document.querySelector(".hero-grid");
      const columns = grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0;
      const phone = document.querySelector(".hero-phone .phone");
      const brand = rect(".site-home");
      const order = rect(".site-nav-actions .theme-toggle");
      const menu = rect("#mobile-menu-toggle");
      return {
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
        hero: rect(".hero"),
        copy: rect(".hero-copy"),
        stage: rect(".hero-art"),
        scene: rect(".hero-phone"),
        columns,
        strayProducts: [...document.querySelectorAll(".hero-product")].filter((element) => {
          const { left, right } = element.getBoundingClientRect();
          return left < -1 || right > innerWidth + 1;
        }).length,
        phoneRatio: phone ? phone.offsetWidth / phone.offsetHeight : null,
        screenHeight: innerHeight - document.querySelector(".site-header").offsetHeight,
        cards: (() => {
          const section = document.querySelector("#categories");
          const top = section.getBoundingClientRect().top;
          const items = [...section.querySelectorAll(".category-card")];
          return {
            bottom: Math.max(...items.map((card) => card.getBoundingClientRect().bottom - top)),
            clipped: items.filter((card) => card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1).length,
          };
        })(),
        navOverlap: Boolean(brand && order && menu && (order.width ? brand.right > order.x || order.right > menu.x : brand.right > menu.x)),
        overflowing: [...document.body.querySelectorAll("*")].flatMap((element) => {
          const { right, width: elementWidth } = element.getBoundingClientRect();
          return right > innerWidth + 1 ? [`${element.tagName.toLowerCase()}.${element.className?.toString().replaceAll(" ", ".")}:${Math.round(right)}px/${Math.round(elementWidth)}px`] : [];
        }).slice(0, 8),
      };
    });

    const label = `${width}x${height}`;
    if (metrics.strayProducts) errors.push(`${label}: ${metrics.strayProducts} hero product(s) leave the viewport.`);
    if (metrics.document > width) errors.push(`${label}: horizontal overflow (${metrics.document}px).`);
    if (metrics.document > width) console.log(`${label} overflowing nodes: ${metrics.overflowing.join(", ")}`);
    if (!metrics.scene || !metrics.stage || metrics.scene.x < metrics.stage.x - 1 || metrics.scene.right > metrics.stage.right + 1) {
      errors.push(`${label}: hero phone escaped its panel.`);
    }
    if (metrics.columns > 1 && metrics.copy && metrics.stage) {
      const overlap = metrics.copy.x < metrics.stage.right && metrics.copy.right > metrics.stage.x &&
        metrics.copy.y < metrics.stage.bottom && metrics.copy.bottom > metrics.stage.y;
      if (overlap) errors.push(`${label}: hero text overlaps art.`);
    }
    if (!metrics.phoneRatio || metrics.phoneRatio < 0.4 || metrics.phoneRatio > 0.75) {
      errors.push(`${label}: phone proportion drift (${metrics.phoneRatio}).`);
    }

    if (metrics.hero.height < metrics.screenHeight - 1) errors.push(`${label}: hero is shorter than the screen (${Math.round(metrics.hero.height)}px).`);
    if (height >= 568 && metrics.cards.bottom > metrics.screenHeight + 1) errors.push(`${label}: category cards do not fit on one screen (${Math.round(metrics.cards.bottom)}px).`);
    if (metrics.cards.clipped) errors.push(`${label}: ${metrics.cards.clipped} category card(s) clip their content.`);

    const suffix = `${width}x${height}`;
    await page.screenshot({ path: `${output}/es-${suffix}.png` });
    if (fullPageWidths.has(width)) {
      await page.screenshot({ path: `${output}/es-${suffix}-full.png`, fullPage: true });
    }
    if (metrics.navOverlap && width < 640) errors.push(`${label}: header controls overlap.`);
    console.log(`${errors.length > initialErrors ? "FAIL" : "PASS"} ${label} · doc ${metrics.document}px · hero ${metrics.columns} col · phone ${metrics.phoneRatio?.toFixed(3)}`);
  }

  const englishContext = await browser.newContext({ locale: "en-US", reducedMotion: "reduce", viewport: { width: 320, height: 640 } });
  const englishPage = await englishContext.newPage();
  await englishPage.goto(`${baseUrl}/en/`, { waitUntil: "networkidle" });
  const english = await englishPage.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    title: document.querySelector("h1")?.textContent?.trim(),
  }));
  if (english.document > 320) errors.push(`English 320px: horizontal overflow (${english.document}px).`);
  if (!english.title) errors.push("English route is missing the hero heading.");
  await englishPage.screenshot({ path: `${output}/en-320x640.png` });
  await englishPage.setViewportSize({ width: 3840, height: 2160 });
  const englishWide = await englishPage.evaluate(() => document.documentElement.scrollWidth);
  if (englishWide > 3840) errors.push(`English 3840px: horizontal overflow (${englishWide}px).`);
  await englishPage.screenshot({ path: `${output}/en-3840x2160.png` });
  await englishContext.close();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.keyboard.press("Tab");
  const focus = await page.evaluate(() => {
    const element = document.activeElement;
    const style = element ? getComputedStyle(element) : null;
    return { className: element instanceof HTMLElement ? element.className : "", outline: style?.outlineStyle };
  });
  if (!String(focus.className).includes("skip-link") || focus.outline === "none") {
    errors.push("Keyboard: first focus target has no visible skip link outline.");
  }

  const localeContext = await browser.newContext({ locale: "en-GB", reducedMotion: "reduce" });
  const localePage = await localeContext.newPage();
  await localePage.goto(`${baseUrl}/?source=audit#join`);
  await localePage.waitForURL(`${baseUrl}/en/?source=audit#join`);
  if (await localePage.locator("a").evaluateAll((links) => links.some((link) => getComputedStyle(link).textDecorationLine.includes("underline")))) {
    errors.push("A landing link is underlined.");
  }
  const chosen = await localePage.locator("html").getAttribute("data-theme") === "light" ? "dark" : "light";
  await localePage.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await localePage.locator(".site-nav-actions .theme-toggle").click();
  await localePage.reload({ waitUntil: "networkidle" });
  if (await localePage.locator("html").getAttribute("data-theme") !== chosen) {
    errors.push("The selected theme was not kept after reloading.");
  }
  await localePage.screenshot({ path: `${output}/en-theme.png` });
  await localeContext.close();

  const motionContext = await browser.newContext({ locale: "es-MX", viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const motionPage = await motionContext.newPage();
  motionPage.on("pageerror", (error) => errors.push(error.message));
  motionPage.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await motionPage.goto(baseUrl, { waitUntil: "networkidle" });
  const entryAnimation = await motionPage.locator(".hero-phone").evaluate((element) => getComputedStyle(element).animationName);
  if (entryAnimation === "none") errors.push("Motion preference: hero entrance animation is missing.");
  await motionPage.locator("#order").scrollIntoViewIfNeeded();
  await motionPage.waitForTimeout(3000);
  await motionPage.screenshot({ path: `${output}/es-1440x900-fox.png` });
  await motionPage.locator("#home").scrollIntoViewIfNeeded();
  await motionPage.waitForTimeout(1500);
  await motionPage.screenshot({ path: `${output}/es-1440x900-hero.png` });
  await motionPage.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await motionPage.waitForTimeout(500);
  const coveredAtTop =await motionPage.locator("main > section[data-covered]").count();
  if (coveredAtTop) errors.push(`Screen stack: ${coveredAtTop} section(s) marked covered at the top of the page.`);
  await motionPage.locator(".desktop-nav a[href='#join']").click();
  await motionPage.waitForTimeout(1500);
  const covered = await motionPage.evaluate(() => ({
    hero: document.querySelector("#home").hasAttribute("data-covered"),
    join: document.querySelector("#join").hasAttribute("data-covered"),
    heroVideoPlaying: !document.querySelector("#home video").paused,
  }));
  if (!covered.hero || covered.join) errors.push(`Screen stack: wrong covered sections (${JSON.stringify(covered)}).`);
  if (covered.heroVideoPlaying) errors.push("Screen stack: the hero video keeps playing behind a later screen.");
  const beforeDialog = await motionPage.evaluate(() => scrollY);
  await motionPage.locator("#join .opportunity").first().click();
  await motionPage.mouse.move(20, 450);
  await motionPage.mouse.wheel(0, 600);
  await motionPage.waitForTimeout(800);
  const afterDialog = await motionPage.evaluate(() => scrollY);
  if (Math.abs(afterDialog - beforeDialog) > 1) errors.push(`Contact dialog: the page scrolls behind it (${beforeDialog} to ${afterDialog}).`);
  await motionPage.keyboard.press("Escape");
  const motionWidth = await motionPage.evaluate(() => document.documentElement.scrollWidth);
  if (motionWidth > 1440) errors.push(`Motion preference: horizontal overflow (${motionWidth}px).`);
  await motionContext.close();

  if (errors.length) throw Error(`Responsive audit failed:\n- ${errors.join("\n- ")}`);
  console.log(`Responsive audit passed: ${viewports.length} Spanish viewports + English 320/3840px, browser language, keyboard focus and both motion modes. Screenshots: ${output}/`);
} finally {
  await browser?.close();
  preview?.kill();
}
