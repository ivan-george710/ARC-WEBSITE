import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
  : "playwright");

const base = process.env.ARC_QA_URL || "http://localhost:3000";
const folder = "qa/redesign";
const widths = [[360,800], [390,844], [430,932], [768,1024], [1024,768], [1440,900], [1920,1080]];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
await mkdir(folder, { recursive: true });

try {
  for (const [width, height] of widths) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 600,
      hasTouch: width < 600,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));

    await page.goto(`${base}/?utm_source=arc-review&utm_medium=social`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".hero-phone-primary img").evaluate(img => img.decode());
    assert.equal(await page.title(), "ARC — Built on Change");
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator(".hero-line span").first().evaluate(el => getComputedStyle(el).animationName), "none");

    if ([390, 768, 1440].includes(width)) {
      await page.screenshot({ path: `${folder}/after-${width}-hero.png` });
    }

    const navigation = page.getByRole("navigation", { name: "Main navigation" });
    if (width < 752) {
      const menu = page.getByRole("button", { name: "Menu" });
      await menu.press("Enter");
      await navigation.getByRole("link", { name: "The Experience" }).focus();
      await page.keyboard.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
      assert(await menu.evaluate(el => document.activeElement === el));
      await menu.click();
    }
    await navigation.getByRole("link", { name: "The Experience" }).click();
    await page.waitForURL((url) => url.hash === "#experience");
    assert.equal(new URL(page.url()).searchParams.get("utm_source"), "arc-review");
    const chapters = page.getByRole("navigation", { name: "Explore the ARC app" });
    const stage = page.locator(".story-stage");
    for (const name of ["Home", "Train", "Eat", "Recover", "You", "Recover", "Home"]) {
      const link = chapters.getByRole("link", { name, exact: true });
      await link.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction((expected) =>
        document.querySelector(".story-stage")?.dataset.chapter === expected, name.toLowerCase());
      assert.equal(await link.getAttribute("aria-current"), "step");
      const image = stage.locator('img[data-visible="true"]');
      await image.evaluate(img => img.decode());
      assert.equal(await image.evaluate(img => getComputedStyle(img).opacity), "1");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }
    await page.locator("#arc-train").evaluate(el => el.scrollIntoView({ block: "start" }));
    await page.waitForFunction(() => document.querySelector(".story-stage")?.dataset.chapter === "train");
    await chapters.getByRole("link", { name: "Home", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".story-stage")?.dataset.chapter === "home");
    if ([390, 768, 1440].includes(width)) {
      await page.screenshot({ path: `${folder}/after-${width}-experience.png` });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${folder}/after-${width}-home.png`, fullPage: true });
    }

    const betaNav = await page.locator(".nav-cta").boundingBox();
    assert(betaNav);
    const departingScroll = await page.evaluate(() => window.scrollY);
    await page.mouse.click(betaNav.x + betaNav.width / 2, betaNav.y + betaNav.height / 2);
    await page.waitForURL((url) => url.hash === "#beta");
    assert.equal(new URL(page.url()).searchParams.get("utm_medium"), "social");
    await page.goBack();
    await page.waitForURL((url) => url.hash === "#arc-home");
    await page.waitForFunction((position) => Math.abs(window.scrollY - position) < 4, departingScroll);
    await page.goForward();
    await page.waitForURL((url) => url.hash === "#beta");
    const form = page.getByRole("form");
    await form.getByRole("button", { name: "Join the Beta" }).click();
    assert.equal(await form.getByLabel("Full name").getAttribute("aria-invalid"), "true");
    assert(await form.getByLabel("Full name").evaluate(el => document.activeElement === el));
    await form.getByLabel("Full name").fill("李 王");
    await form.getByLabel("Email address").fill("not-an-email");
    await form.getByRole("button", { name: "Join the Beta" }).click();
    assert.equal(await form.getByLabel("Email address").getAttribute("aria-invalid"), "true");
    assert(await form.getByLabel("Email address").evaluate(el => document.activeElement === el));

    await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "About" }).click();
    await page.waitForURL("**/about");
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.waitForFunction(() => window.scrollY === 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if ([390, 768, 1440].includes(width)) {
      await page.screenshot({ path: `${folder}/after-${width}-about.png`, fullPage: true });
    }
    await page.goBack();
    await page.waitForURL((url) => url.pathname === "/" && url.hash === "#beta");
    await page.getByRole("form").waitFor();
    await page.goForward();
    await page.waitForURL("**/about");
    await page.getByRole("heading", { level: 1, name: "Fitness should keep up with life." }).waitFor();
    await page.getByRole("main").getByRole("link", { name: "Join the Beta" }).click();
    await page.waitForURL("**/#beta");
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem("arc-beta-campaign")).utm_source), "arc-review");

    for (const [name, url] of [["Contact", "contact"], ["Privacy Policy", "privacy"]]) {
      await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name }).click();
      await page.waitForURL(`**/${url}`);
      await page.getByRole("heading", { level: 1 }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }

    assert.deepEqual(errors, []);
    console.log(`${width}×${height} passed navigation, product, form validation, reduced motion and overflow checks`);
    await page.close();
  }
} finally {
  await browser.close();
}
