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
  if (await page.locator(".hero-phone-entry").evaluate((element) => getComputedStyle(element).animationName) !== "none") {
    errors.push("Reduced motion: hero entrance animation is active.");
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
      const order = rect("#header-order");
      const menu = rect(".mobile-menu summary");
      return {
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
        hero: rect(".hero"),
        copy: rect(".hero-copy"),
        stage: rect(".hero-stage"),
        scene: rect(".hero-scene"),
        columns,
        phoneRatio: phone ? phone.offsetWidth / phone.offsetHeight : null,
        navOverlap: Boolean(brand && order && menu && (brand.right > order.x || order.right > menu.x)),
        overflowing: [...document.body.querySelectorAll("*")].flatMap((element) => {
          const { right, width: elementWidth } = element.getBoundingClientRect();
          return right > innerWidth + 1 ? [`${element.tagName.toLowerCase()}.${element.className?.toString().replaceAll(" ", ".")}:${Math.round(right)}px/${Math.round(elementWidth)}px`] : [];
        }).slice(0, 8),
      };
    });

    const label = `${width}x${height}`;
    if (metrics.document > width) errors.push(`${label}: horizontal overflow (${metrics.document}px).`);
    if (metrics.document > width) console.log(`${label} overflowing nodes: ${metrics.overflowing.join(", ")}`);
    if (!metrics.scene || !metrics.stage || metrics.scene.x < metrics.stage.x - 1 || metrics.scene.right > metrics.stage.right + 1) {
      errors.push(`${label}: hero scene escaped its stage.`);
    }
    if (metrics.columns > 1 && metrics.copy && metrics.stage) {
      const overlap = metrics.copy.x < metrics.stage.right && metrics.copy.right > metrics.stage.x &&
        metrics.copy.y < metrics.stage.bottom && metrics.copy.bottom > metrics.stage.y;
      if (overlap) errors.push(`${label}: hero text overlaps scene.`);
    }
    if (!metrics.phoneRatio || metrics.phoneRatio < 0.42 || metrics.phoneRatio > 0.53) {
      errors.push(`${label}: phone proportion drift (${metrics.phoneRatio}).`);
    }

    const suffix = `${width}x${height}`;
    await page.screenshot({ path: `${output}/es-${suffix}.png` });
    if (fullPageWidths.has(width)) {
      await page.screenshot({ path: `${output}/es-${suffix}-full.png`, fullPage: true });
    }
    if (metrics.navOverlap && width < 640) errors.push(`${label}: header controls overlap.`);
    console.log(`${errors.length > initialErrors ? "FAIL" : "PASS"} ${label} · doc ${metrics.document}px · hero ${metrics.columns} col · phone ${metrics.phoneRatio?.toFixed(3)}`);
  }

  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`${baseUrl}/en/`, { waitUntil: "networkidle" });
  const english = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    title: document.querySelector("h1")?.textContent?.trim(),
  }));
  if (english.document > 320) errors.push(`English 320px: horizontal overflow (${english.document}px).`);
  if (!english.title) errors.push("English route is missing the hero heading.");
  await page.screenshot({ path: `${output}/en-320x640.png` });
  await page.setViewportSize({ width: 3840, height: 2160 });
  const englishWide = await page.evaluate(() => document.documentElement.scrollWidth);
  if (englishWide > 3840) errors.push(`English 3840px: horizontal overflow (${englishWide}px).`);
  await page.screenshot({ path: `${output}/en-3840x2160.png` });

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
  const languageLink = localePage.locator("footer .locale-link");
  if (await localePage.locator("header .locale-link").count()) {
    errors.push("Language switcher is present in the header.");
  }
  if (await localePage.locator("a").evaluateAll((links) => links.some((link) => getComputedStyle(link).textDecorationLine.includes("underline")))) {
    errors.push("A landing link is underlined.");
  }
  await languageLink.focus();
  await localePage.keyboard.press("Enter");
  await localePage.waitForURL(`${baseUrl}/#join`);
  await localePage.reload({ waitUntil: "networkidle" });
  if (new URL(localePage.url()).pathname !== "/" || await localePage.locator("html").getAttribute("lang") !== "es-MX") {
    errors.push("The language selected in the footer was not kept after reloading.");
  }
  await localeContext.close();

  const motionContext = await browser.newContext({ locale: "es-MX", viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const motionPage = await motionContext.newPage();
  motionPage.on("pageerror", (error) => errors.push(error.message));
  motionPage.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await motionPage.goto(baseUrl, { waitUntil: "networkidle" });
  const entryAnimation = await motionPage.locator(".hero-phone-entry").evaluate((element) => getComputedStyle(element).animationName);
  if (entryAnimation === "none") errors.push("Motion preference: hero entrance animation is missing.");
  const phoneBounds = await motionPage.locator("[data-orbit-target]").boundingBox();
  if (phoneBounds) {
    await motionPage.mouse.move(phoneBounds.x + phoneBounds.width / 2, phoneBounds.y + phoneBounds.height / 2);
    await motionPage.waitForTimeout(650);
  }
  await motionPage.screenshot({ path: `${output}/es-1440x900-orbit.png` });
  const orbitState = await motionPage.evaluate(() => ({
    active: [...document.querySelectorAll("[data-orbit-product]")].some((product) => product.style.transform.includes("translate")),
    document: document.documentElement.scrollWidth,
    containsProducts: (() => {
      const scene = document.querySelector(".hero-scene")?.getBoundingClientRect();
      return Boolean(scene && [...document.querySelectorAll("[data-orbit-product] picture")].every((image) => {
        const bounds = image.getBoundingClientRect();
        return bounds.left >= scene.left - 2 && bounds.right <= scene.right + 2 &&
          bounds.top >= scene.top - 2 && bounds.bottom <= scene.bottom + 2;
      }));
    })(),
  }));
  if (!orbitState.active) errors.push("Motion preference: products did not enter orbit on phone hover.");
  if (orbitState.document > 1440) errors.push(`Motion preference: orbit causes horizontal overflow (${orbitState.document}px).`);
  if (!orbitState.containsProducts) errors.push("Motion preference: orbit moved a product outside HeroScene.");
  await motionContext.close();

  if (errors.length) throw Error(`Responsive audit failed:\n- ${errors.join("\n- ")}`);
  console.log(`Responsive audit passed: ${viewports.length} Spanish viewports + English 320/3840px, browser language, keyboard focus and both motion modes. Screenshots: ${output}/`);
} finally {
  await browser?.close();
  preview?.kill();
}
