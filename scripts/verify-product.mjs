import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Exercise the actual typed scenario data and React screens without a browser dependency.
const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const modules = new Map();
function load(filename) {
  const file = [filename, `${filename}.tsx`, `${filename}.ts`].find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!file) throw new Error(`Module not found: ${filename}`);
  if (modules.has(file)) return modules.get(file).exports;
  const loadedModule = { exports: {} };
  modules.set(file, loadedModule);
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const localRequire = spec => spec.startsWith("@/") ? load(path.join(root, spec.slice(2))) : spec.startsWith(".") ? load(path.resolve(path.dirname(file), spec)) : require(spec);
  new Function("require", "module", "exports", compiled)(localRequire, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const { getMomentHandoff, walkthroughMoments, WALKTHROUGH_DURATION } = load(path.join(root, "lib/constants/walkthrough"));
const { createWalkthroughController } = load(path.join(root, "lib/animations/walkthrough"));
const { attachPresentation } = load(path.join(root, "lib/animations/presentation"));
const { ProductWalkthrough } = load(path.join(root, "components/scenes/ProductWalkthrough"));
const { WalkthroughScreen } = load(path.join(root, "components/ui/WalkthroughScreens"));
assert.equal(WALKTHROUGH_DURATION, 22);
const renderScreen = state => renderToStaticMarkup(React.createElement(WalkthroughScreen, { state }));
const assets = {
  baseline: "home", time: "live", travel: "train", body: "train",
  goal: "you", system: "train", nourish: "eat", recover: "recover", progress: "you",
};
for (const [state, asset] of Object.entries(assets)) {
  assert(renderScreen(state).includes(`/app-ui/${asset}.webp`));
  assert(fs.existsSync(path.join(root, "public", "app-ui", `${asset}.webp`)));
}
const goal = renderScreen("goal");
assert(goal.includes("demo-old-goal") && goal.includes("demo-new-goal") && goal.includes("/app-ui/train.webp"));
const stage = renderToStaticMarkup(React.createElement(ProductWalkthrough));
assert.equal((stage.match(/class="device /g) ?? []).length, 1, "One persistent phone frame");
assert(!stage.includes('class="phone-nav '), "Penpot boards already contain app navigation");
assert.equal((stage.match(/class="body-avatar /g) ?? []).length, 1);
assert(stage.includes('data-playback="idle"'));
const callbacks = { onMoment() {}, onProgress() {}, onStatus() {} };
const playback = createWalkthroughController(callbacks);
playback.setVisibility(.59);
assert.equal(playback.getState().status, "idle");
playback.setVisibility(.61);
assert.equal(playback.getState().status, "playing");
playback.timeline.time(11, false);
playback.setVisibility(.1);
assert.equal(playback.getState().status, "paused");
playback.setVisibility(.8);
assert.equal(playback.getState().status, "paused");
playback.play();
playback.setPageVisible(false);
assert.equal(playback.getState().status, "paused");
playback.setPageVisible(true);
assert.equal(playback.getState().status, "paused");
playback.setReducedMotion(true);
playback.play(); playback.replay();
assert.equal(playback.getState().status, "manual");
playback.select(4);
assert.equal(playback.getState().moment, 4);
playback.setReducedMotion(false);
assert.equal(playback.getState().status, "paused");
playback.destroy();
const reduced = createWalkthroughController(callbacks, true);
reduced.setVisibility(1); reduced.play(); reduced.replay();
assert.equal(reduced.getState().started, false);
reduced.destroy();
const target = () => ({ autoAlpha: 0, y: 0, scale: 1, filter: "none", xPercent: 0 });
const copies = walkthroughMoments.map(() => ({ ...target(), querySelectorAll: () => [] }));
const details = walkthroughMoments.map(target);
const screens = walkthroughMoments.map(() => ({ ...target(), querySelector: () => null }));
const actor = target(), avatar = target();
const movie = createWalkthroughController(callbacks);
const clean = attachPresentation(movie.timeline, { copies, details, screens, device: actor, body: avatar }, false);
assert.equal(movie.timeline.duration(), 22);
for (const moment of walkthroughMoments) assert(moment.key in movie.timeline.labels);
for (let cycle = 0; cycle < 3; cycle++) {
  movie.replay();
  for (let frame = 0; frame <= 1320; frame++) {
    const time = frame/60;
    movie.timeline.time(time, false);
    for (const [name, layers] of Object.entries({ headlines: copies, descriptions: details, screens })) {
      const visible = layers.flatMap((layer, index) => layer.autoAlpha > .001 ? [index] : []);
      assert(visible.length <= 1, `Overlapping ${name} at ${time}`);
      if (visible.length) assert.equal(visible[0], movie.getState().moment, `Mismatched ${name} at ${time}`);
    }
    if (time < 9.74 || time >= 12.6) assert(avatar.autoAlpha < .001, `Body outside its scene at ${time}`);
    if (avatar.autoAlpha > .001) assert(screens[2].autoAlpha < .001, "Body cannot enter over travel content");
  }
  assert.equal(movie.getState().status, "complete");
  movie.setVisibility(.1); movie.setVisibility(.8);
  assert.equal(movie.getState().status, "complete");
  for (let index = 1; index < walkthroughMoments.length; index++) {
    movie.replay();
    movie.timeline.time(getMomentHandoff(index) - .01, false);
    movie.pause();
    assert(screens[index - 1].autoAlpha > .999, `Pause restores outgoing screen ${index - 1}`);
    assert(copies[index - 1].autoAlpha > .999, `Pause restores outgoing headline ${index - 1}`);
    movie.replay();
    movie.timeline.time(getMomentHandoff(index) + .02, false);
    movie.pause();
    assert(screens[index].autoAlpha > .999, `Pause settles screen ${index}`);
    assert(copies[index].autoAlpha > .999, `Pause settles headline ${index}`);
    assert(details[index].autoAlpha > .999, `Pause settles description ${index}`);
  }
}
movie.replay();
assert.equal(screens[0].autoAlpha, 1);
assert(screens.slice(1).every(s => s.autoAlpha === 0));
assert.equal(avatar.autoAlpha, 0);
assert.equal(actor.xPercent, 0);
movie.destroy(); clean();
require("gsap").gsap.ticker.sleep();
console.log("Walkthrough checks passed: one persistent phone, 3,963 synchronized frames, pause on both sides of every handoff, reduced motion and clean replay reset.");
