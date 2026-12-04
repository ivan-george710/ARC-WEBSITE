import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base = process.env.ARC_QA_URL || "http://localhost:3000";
const directory = "qa/demo-repair";
await fs.mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
const errors = [];
const results = [];
const stages = {
  intro: ["home", "YOUR PLAN.", "TRAIN", 1],
  train: ["train", "TRAIN WITH PURPOSE.", "TRAIN", 1],
  nourish: ["eat", "FUEL YOUR PROGRESS.", "NOURISH", 1],
  recover: ["recover", "COME BACK STRONGER.", "RECOVER", -1],
  progress: ["you", "MAKE IT YOURS.", "PROGRESS", 1],
};

async function open(context) {
  const page = await context.newPage();
  await page.bringToFront();
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  assert.equal((await page.goto(base)).status(), 200);
  await page.evaluate(() => document.fonts.ready);
  await scrollPosition(page, 0, -2);
  return page;
}

function readStage(page) {
  return page.locator("#product").evaluate(root => {
    const active = selector => root.querySelector(`${selector}[data-active="true"]`);
    const alpha = node => getComputedStyle(node).visibility === "hidden" ? 0 : Number(getComputedStyle(node).opacity);
    const visible = selector => Array.from(root.querySelectorAll(selector)).filter(node => alpha(node) > .01);
    const screen = active(".walk-screen-layer");
    const copy = active(".walk-copy-view");
    const copyColumn = root.querySelector(".walk-copy-stack").getBoundingClientRect();
    const detail = active(".walk-detail-view");
    const image = screen.querySelector("img");
    const phone = root.querySelector(".walk-device-motion").getBoundingClientRect().toJSON();
    const headline = Array.from(copy.querySelectorAll(".walk-headline-line"), line => {
      const range = document.createRange();
      range.selectNodeContents(line);
      return range.getBoundingClientRect();
    });
    const detailBox = detail.getBoundingClientRect();
    const controls = root.querySelector(".walk-bottom").getBoundingClientRect();
    const stage = root.querySelector(".walkthrough");
    const meter = getComputedStyle(root.querySelector(".walk-progress > div")).transform;
    return {
      key: root.dataset.moment,
      status: root.dataset.playback,
      title: copy.querySelector("h2").innerText.replace(/\s+/g, " ").trim(),
      asset: image.getAttribute("src"),
      loaded: image.complete && image.naturalWidth >= 390,
      active: root.querySelector(".walk-modules [aria-pressed=true]").textContent.trim(),
      accent: getComputedStyle(root).getPropertyValue("--accent").trim().toLowerCase(),
      tone: Number(getComputedStyle(root.closest(".home-page")).getPropertyValue("--walk-tone")),
      steady: [copy, detail, screen].every(node => alpha(node) > .999),
      visible: [visible(".walk-screen-layer").map(node => node.dataset.screenKey), visible(".walk-copy-view").map(node => node.dataset.copyKey), visible(".walk-detail-view").map(node => node === detail ? root.dataset.moment : "outgoing")],
      phone,
      fits: phone.left >= 0 && phone.right <= innerWidth && phone.top >= 60 && phone.bottom <= innerHeight + 1,
      copyFits: headline.every(rect => rect.right <= copyColumn.right + 1 && rect.left >= copyColumn.left - 1 && (rect.right <= phone.left || rect.bottom <= phone.top)),
      detailFits: detailBox.bottom <= controls.top + 1 && (detailBox.right <= phone.left || detailBox.top >= phone.bottom),
      stageY: stage.getBoundingClientRect().top,
      nextY: document.querySelector("#personalization").getBoundingClientRect().top,
      progress: new DOMMatrix(meter).a,
    };
  });
}

function assertStage(frame, key, status) {
  const [board, headline, active, tone] = stages[key];
  assert.equal(frame.key, key);
  if (status) assert.equal(frame.status, status);
  assert.equal(frame.title, headline);
  assert.equal(frame.asset, `/app-ui/${board}.webp`);
  assert(frame.loaded && frame.steady, JSON.stringify(frame));
  assert.equal(frame.active, active);
  assert.equal(frame.tone, tone);
  assert.equal(frame.accent, tone < 0 ? "#e28fa8" : "#79b99b");
  assert(frame.fits && frame.copyFits && frame.detailFits, `Content overlap or clipping: ${JSON.stringify(frame)}`);
}

async function scrollPosition(page, fraction, offset = 0) {
  await page.locator("#product").evaluate((root, { fraction, offset }) => {
    const stage = root.querySelector(".walkthrough");
    const start = root.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: Math.round(start + (root.offsetHeight - stage.offsetHeight) * fraction + offset), behavior: "instant" });
  }, { fraction, offset });
  // Let ScrollTrigger and React commit the same requested scroll position.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function saveVideo(page, context, name) {
  const video = page.video();
  await context.close();
  const temporary = await video.path();
  await video.saveAs(`${directory}/${name}.webm`);
  await fs.unlink(temporary);
}

async function atHandoff(page) {
  await scrollPosition(page, 1);
  const end = await readStage(page);
  assertStage(end, "progress", "complete");
  assert(Math.abs(end.stageY) <= 2);
  await scrollPosition(page, 1, 75);
  const release = await readStage(page);
  assert(Math.abs(release.stageY - end.stageY + 75) <= 2, JSON.stringify(release));
  assert(Math.abs(release.nextY - end.nextY + 75) <= 2, JSON.stringify(release));
  assert.equal(release.key, "progress");
  assert.equal(release.progress, 1);
  await page.mouse.wheel(0, 510);
  await page.locator("#personalization h2").waitFor({ state: "visible" });
  await page.waitForFunction(() => {
    const heading = document.querySelector("#personalization h2");
    return heading.getBoundingClientRect().top < innerHeight && Number(getComputedStyle(heading).opacity) > .99;
  });
}

async function autoplay(viewport, mobile) {
  const name = `autoplay-${viewport.width}`;
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, recordVideo: { dir: directory, size: viewport } });
  const page = await open(context);
  try {
    await page.waitForFunction(() => document.querySelector("#product").dataset.playback === "playing");
    const seen = new Set();
    const frames = [];
    const start = Date.now();
    while (Date.now() - start < 22000) {
      const frame = await readStage(page);
      frames.push(frame);
      for (const layers of frame.visible) assert(layers.length <= 1 && layers.every(key => key === frame.key), JSON.stringify(frame));
      if (frame.visible[2].length) assert(frame.detailFits, `Phone or controls cover the description: ${JSON.stringify(frame)}`);
      if (frame.steady && frame.progress > .055 && Math.abs(frame.tone) === 1 && !seen.has(frame.key)) {
        assertStage(frame, frame.key, "playing");
        seen.add(frame.key);
        await page.screenshot({ path: `${directory}/${viewport.width}-${frame.key}.png` });
      }
      if (frame.status === "complete") break;
      await page.waitForTimeout(55);
    }
    assert.deepEqual([...seen], Object.keys(stages));
    assertStage(frames.at(-1), "progress", "complete");
    assert.equal(frames.at(-1).progress, 1);
    for (const [from, to] of [[1, -1], [-1, 1]]) {
      const toneFrame = frames.findIndex(frame => frame.tone === from && frame.key === (from === 1 ? "nourish" : "recover"));
      const end = frames.findIndex((frame, index) => index > toneFrame && frame.tone === to);
      assert(toneFrame >= 0 && end > toneFrame && frames.slice(toneFrame, end).some(frame => Math.abs(frame.tone) < .15));
    }
    await fs.writeFile(`${directory}/${name}.json`, JSON.stringify(frames, null, 2));
    await page.screenshot({ path: `${directory}/${viewport.width}-complete.png` });
    await page.waitForTimeout(420);
    assertStage(await readStage(page), "progress", "complete");
    await atHandoff(page);
    await page.screenshot({ path: `${directory}/${viewport.width}-next-section.png` });
    results.push(`${viewport.width}×${viewport.height}: all five boards, matched copy and indicator, green/black/burgundy fades, completed hold and sticky release.`);
  } finally {
    await saveVideo(page, context, name);
  }
}

async function interactions() {
  const viewport = { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport, recordVideo: { dir: directory, size: viewport } });
  const page = await open(context);
  try {
    const button = name => page.getByRole("button", { name, exact: true });
    await page.getByRole("button", { name: /PAUSE/ }).click();
    const paused = await readStage(page);
    await page.waitForTimeout(500);
    assert.equal((await readStage(page)).progress, paused.progress);
    await page.getByRole("button", { name: /RESUME/ }).click();
    await page.waitForFunction(value => new DOMMatrix(getComputedStyle(document.querySelector(".walk-progress > div")).transform).a > value + .025, paused.progress);
    for (const [name, key] of [["RECOVER", "recover"], ["PROGRESS", "progress"]]) {
      await button(name).click();
      assertStage(await readStage(page), key, "paused");
    }
    await page.locator(".walk-modules").evaluate(async el => {
      const buttons = [...el.querySelectorAll("button")];
      for (const index of [2, 1, 3, 0, 2, 3, 2]) {
        buttons[index].click();
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
    });
    assertStage(await readStage(page), "recover", "paused");
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(450);
    assertStage(await readStage(page), "recover", "paused");
    await page.setViewportSize(viewport);
    await page.waitForTimeout(450);
    await scrollPosition(page, 0, -2);
    await button("RECOVER").click();
    await page.getByRole("button", { name: /RESUME/ }).click();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => document.querySelector("#product").dataset.playback === "paused");
    await scrollPosition(page, 0, -2);
    assertStage(await readStage(page), "recover", "paused");

    await scrollPosition(page, 1);
    assertStage(await readStage(page), "progress", "complete");
    const reverse = new Set();
    let previous = 1;
    for (let step = 50; step >= 0; step--) {
      await scrollPosition(page, step / 50);
      const frame = await readStage(page);
      assert(frame.progress <= previous + .001, JSON.stringify(frame));
      reverse.add(frame.key);
      previous = frame.progress;
      if (step > 0) assert(Math.abs(frame.stageY) <= 2);
    }
    assert.equal(previous, 0);
    assert.deepEqual([...reverse], Object.keys(stages).reverse());
    const forward = new Set();
    for (let step = 0; step <= 50; step++) {
      await scrollPosition(page, step / 50);
      forward.add((await readStage(page)).key);
    }
    assert.deepEqual([...forward], Object.keys(stages));
    await page.getByRole("button", { name: /REPLAY/ }).click();
    await page.waitForFunction(() => document.querySelector("#product").dataset.moment === "intro");
    assert.equal((await readStage(page)).status, "playing");
    await page.locator(".page-navigation").getByRole("link", { name: "About" }).click();
    await page.waitForURL(`${base}/about`);
    await page.goBack();
    await page.locator("#product").waitFor();
    await scrollPosition(page, 0);
    await button("PROGRESS").click();
    assertStage(await readStage(page), "progress", "paused");
    await page.goForward();
    await page.waitForURL(`${base}/about`);
    results.push("Pause/resume, immediate and repeated selections, 1440↔768 resize, scroll-away/re-entry, slow forward/reverse scrub, fast jump, replay and browser history passed.");
  } finally {
    await saveVideo(page, context, "controls-and-reverse");
  }
}

async function touchScroll() {
  const viewport = { width: 390, height: 844 };
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, recordVideo: { dir: directory, size: viewport } });
  const page = await open(context);
  try {
    const session = await context.newCDPSession(page);
    await page.getByRole("button", { name: "RECOVER", exact: true }).tap();
    assertStage(await readStage(page), "recover", "paused");
    const swipe = async (start, end) => {
      const touch = (type, y) => session.send("Input.dispatchTouchEvent", {
        type, touchPoints: type === "touchEnd" ? [] : [{ x: 195, y }],
      });
      await touch("touchStart", start);
      for (let step = 1; step <= 15; step++) {
        await touch("touchMove", Math.round(start + (end - start) * step / 15));
      }
      await page.waitForTimeout(140);
      await touch("touchEnd");
    };
    await swipe(720, 230);
    await page.waitForFunction(() => document.querySelector("#product").dataset.moment === "progress");
    assert(Math.abs((await readStage(page)).stageY) <= 2);
    await swipe(180, 730);
    await page.waitForFunction(() => document.querySelector("#product").dataset.moment === "intro");
    results.push("390px emulated touch gestures scrubbed forward to Progress and reversed to the introduction.");
  } finally {
    await saveVideo(page, context, "mobile-touch-scroll");
  }
}

async function reducedMotion() {
  for (const viewport of [{ width: 320, height: 568 }, { width: 360, height: 800 }, { width: 1440, height: 900 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    const page = await open(context);
    try {
      for (const [index, key] of Object.keys(stages).entries()) {
        if (index) await page.getByRole("button", { name: /Next/ }).click();
        assertStage(await readStage(page), key, "manual");
      }
      assert.equal(await page.getByRole("button", { name: /Next/ }).isDisabled(), true);
      assert.equal(await page.locator(".walkthrough").evaluate(el => getComputedStyle(el).position), "relative");
      await page.screenshot({ path: `${directory}/${viewport.width}-reduced.png` });
    } finally {
      await context.close();
    }
  }
  results.push("Reduced motion showed every stage without autoplay or pinning at 320px, 360px and 1440px.");
}

try {
  const fixtures = [[360, 800], [390, 844], [768, 1024], [1440, 900], [1920, 1080]];
  for (const [width, height] of fixtures.filter(([width]) => !process.env.ARC_QA_WIDTH || width === Number(process.env.ARC_QA_WIDTH))) {
    await autoplay({ width, height }, width < 768);
    console.log(results.at(-1));
  }
  if (!process.env.ARC_QA_WIDTH) {
    await interactions();
    await touchScroll();
    await reducedMotion();
    console.log(results.slice(fixtures.length).join("\n"));
  }
  assert.deepEqual(errors, []);
  await fs.writeFile(`${directory}/results.json`, JSON.stringify({ results, errors }, null, 2));
} finally {
  await browser.close();
}
