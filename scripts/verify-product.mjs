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
  const file = [filename, `${filename}.tsx`, `${filename}.ts`, path.join(filename, "index.ts")]
    .find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!file) throw new Error(`Module not found: ${filename}`);
  if (modules.has(file)) return modules.get(file).exports;
  const loadedModule = { exports: {} };
  modules.set(file, loadedModule);
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const localRequire = spec => spec.startsWith("@/") ? load(path.join(root, spec.slice(2))) : spec.startsWith(".") ? load(path.resolve(path.dirname(file), spec)) : require(spec);
  new Function("require", "module", "exports", compiled)(localRequire, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}


const { walkthroughMoments, WALKTHROUGH_CONCLUSION, WALKTHROUGH_DURATION } = load(path.join(root, "lib/constants/walkthrough"));
const { createWalkthroughController } = load(path.join(root, "lib/animations/walkthrough"));
const { attachPresentation } = load(path.join(root, "lib/animations/presentation"));
const { ProductWalkthrough } = load(path.join(root, "components/scenes/ProductWalkthrough"));
const { WalkthroughScreen } = load(path.join(root, "components/ui/WalkthroughScreens"));

assert.deepEqual(walkthroughMoments.map(stage => stage.board), ["home", "train", "eat", "recover", "you"]);
for (const stage of walkthroughMoments) {
  const asset = `/app-ui/${stage.board}.webp`;
  assert(renderToStaticMarkup(React.createElement(WalkthroughScreen, { board: stage.board })).includes(asset));
  assert(fs.existsSync(path.join(root, "public", asset)));
  assert(stage.holdEnd - stage.settled >= 1.79);
}
const markup = renderToStaticMarkup(React.createElement(ProductWalkthrough));
assert.equal((markup.match(/class="device /g) ?? []).length, 1);
assert(markup.includes('data-playback="idle"'));

const callbacks = { onMoment() {}, onProgress() {}, onStatus() {} };
const movie = createWalkthroughController(callbacks);
const target = () => ({ autoAlpha: 0, y: 0, scale: 1, rotateY: 0, filter: "none" });
const copies = walkthroughMoments.map(target);
const details = walkthroughMoments.map(target);
const screens = walkthroughMoments.map(target);
const device = target();
const atmosphere = { "--walk-tone": 1 };
const cleanup = attachPresentation(movie.timeline, { copies, details, screens, device, atmosphere });
assert.equal(movie.timeline.duration(), WALKTHROUGH_DURATION);
assert.equal(movie.timeline.labels.conclusion, WALKTHROUGH_CONCLUSION);

movie.setVisibility(.59);
assert.equal(movie.getState().status, "idle");
movie.setVisibility(.61);
assert.equal(movie.getState().status, "playing");
movie.setVisibility(.1);
assert.equal(movie.getState().status, "paused");
movie.setVisibility(.8);
assert.equal(movie.getState().status, "paused");
movie.play();
movie.setPageVisible(false);
assert.equal(movie.getState().status, "paused");
movie.setPageVisible(true);
assert.equal(movie.getState().status, "paused");

const frameCount = Math.ceil(WALKTHROUGH_DURATION * 60);
for (const direction of [1, -1, 1]) {
  for (let frame = 0; frame <= frameCount; frame++) {
    const progress = (direction === 1 ? frame : frameCount - frame) / frameCount;
    movie.scrub(progress);
    for (const layers of [copies, details, screens]) {
      const visible = layers.flatMap((layer, index) => layer.autoAlpha > .001 ? [index] : []);
      assert(visible.length <= 1, `Layer overlap at ${progress}`);
      if (visible.length) assert.equal(visible[0], movie.getState().moment, `Stage mismatch at ${progress}`);
    }
    if (progress * WALKTHROUGH_DURATION >= WALKTHROUGH_CONCLUSION) {
      assert.equal(movie.getState().moment, 4);
      assert.equal(screens[4].autoAlpha, 1);
      assert.equal(copies[4].autoAlpha, 1);
      assert.equal(details[4].autoAlpha, 1);
      assert.equal(atmosphere["--walk-tone"], 1);
    }
  }
}
assert.equal(movie.getState().status, "complete");
assert.equal(device.y, -6);
movie.play();
assert.equal(movie.getState().status, "complete");

for (const [index, stage] of walkthroughMoments.entries()) {
  movie.select(index);
  assert.equal(movie.getState().moment, index);
  assert.equal(screens[index].autoAlpha, 1);
  assert.equal(copies[index].autoAlpha, 1);
  assert.equal(details[index].autoAlpha, 1);
  assert.equal(atmosphere["--walk-tone"], stage.atmosphere === "green" ? 1 : -1);
  assert.equal(device.y, 0);
  if (index === 0) continue;

  for (const [offset, expected] of [[-.01, index - 1], [.01, index]]) {
    movie.scrub((stage.handoff + offset) / WALKTHROUGH_DURATION);
    movie.play();
    movie.pause();
    assert.equal(movie.getState().moment, expected);
    assert.equal(screens[expected].autoAlpha, 1);
    assert.equal(copies[expected].autoAlpha, 1);
    assert.equal(details[expected].autoAlpha, 1);
  }

  if (index >= 3) {
    movie.scrub(stage.handoff / WALKTHROUGH_DURATION);
    assert(Math.abs(atmosphere["--walk-tone"]) < .001, "Atmosphere passes through dark at Recover's boundaries");
  }
}

movie.setReducedMotion(true);
movie.play();
movie.replay();
movie.scrub(0);
assert.equal(movie.getState().status, "manual");
movie.select(3);
assert.equal(movie.getState().moment, 3);
movie.setReducedMotion(false);
assert.equal(movie.getState().status, "paused");

movie.replay();
assert.equal(movie.getState().moment, 0);
assert.equal(screens[0].autoAlpha, 1);
assert(screens.slice(1).every(layer => layer.autoAlpha === 0));
assert.equal(atmosphere["--walk-tone"], 1);
movie.destroy();
cleanup();
require("gsap").gsap.ticker.sleep();

console.log(`Walkthrough checks passed: ${(frameCount + 1) * 3} forward/reverse frames, stage changes, pause, replay, reduced motion and completion.`);
