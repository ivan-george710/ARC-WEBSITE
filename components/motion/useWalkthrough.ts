"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { createWalkthroughController, type PlaybackStatus, type WalkthroughController } from "@/lib/animations/walkthrough";
import { attachPresentation } from "@/lib/animations/presentation";
import { walkthroughMoments } from "@/lib/constants/walkthrough";

export function useWalkthrough(root: RefObject<HTMLElement | null>) {
  const controller = useRef<WalkthroughController | null>(null);
  const [moment, setMoment] = useState(0);
  const [status, setStatus] = useState<PlaybackStatus>("idle");

  useLayoutEffect(() => {
    const track = root.current;
    const stage = track?.querySelector<HTMLElement>(".walkthrough");
    const device = stage?.querySelector<HTMLElement>(".walk-device-motion");
    const progress = stage?.querySelector<HTMLElement>(".walk-progress > div");
    const atmosphere = track?.closest<HTMLElement>(".home-page");
    if (!track || !stage || !device || !progress || !atmosphere) return;

    const copies = Array.from(stage.querySelectorAll<HTMLElement>(".walk-copy-view"));
    const details = Array.from(stage.querySelectorAll<HTMLElement>(".walk-detail-view"));
    const screens = Array.from(stage.querySelectorAll<HTMLElement>(".walk-screen-layer"));
    const modules = Array.from(stage.querySelectorAll<HTMLButtonElement>(".walk-modules button"));
    const commitStage = (index: number) => {
      const moment = walkthroughMoments[index];
      // Commit the visible frame and its semantics in the same GSAP tick.
      track.dataset.moment = moment.key;
      track.dataset.atmosphere = moment.atmosphere;
      for (const layers of [copies, details, screens]) {
        layers.forEach((layer, layerIndex) => {
          layer.dataset.active = String(layerIndex === index);
          layer.setAttribute("aria-hidden", String(layerIndex !== index));
        });
      }
      modules.forEach((button, buttonIndex) => {
        button.setAttribute("aria-pressed", String(walkthroughMoments[buttonIndex + 1].module === moment.module));
      });
      setMoment(index);
    };
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const playback = createWalkthroughController({
      onMoment: commitStage,
      onStatus: setStatus,
      onProgress: value => { progress.style.transform = `scaleX(${value})`; },
    }, query.matches);
    controller.current = playback;
    const cleanup = attachPresentation(playback.timeline, { copies, details, screens, device, atmosphere });

    let previousScroll = 0;
    let previousFrame: number | undefined;
    let anchor = { scroll: 0, frame: 0 };
    let initialized = false;
    const scroll = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}`,
      onRefresh(self) {
        previousScroll = self.progress;
        previousFrame = undefined;
      },
      onUpdate(self) {
        const position = self.progress;
        const distance = self.end - self.start;
        if (!initialized || query.matches || distance <= 1 || position === previousScroll) return;
        if (playback.getState().status === "idle" && position === 0) {
          previousScroll = 0;
          return;
        }
        // Anchor destinations are rounded to whole pixels by the browser.
        if (previousScroll === 0 && position * distance < 2) return;
        const frame = playback.getState().status === "idle" && previousScroll === 1 ? 1 : playback.timeline.progress();
        // Transfer control at the displayed frame after autoplay or a feature
        // selection. The two slopes still reach both ends of the pinned range.
        if (frame !== previousFrame) anchor = { scroll: previousScroll, frame };
        const next = position === 0 || position === 1 ? position
          : position <= anchor.scroll
            ? anchor.frame * position / anchor.scroll
            : anchor.frame + (1 - anchor.frame) * (position - anchor.scroll) / (1 - anchor.scroll);
        playback.scrub(next);
        previousScroll = position;
        previousFrame = playback.timeline.progress();
        if (position === 0 || position === 1) anchor = { scroll: position, frame: position };
      },
    });
    initialized = true;

    const preference = () => {
      playback.setReducedMotion(query.matches);
      scroll.refresh();
    };
    const visibility = () => playback.setPageVisible(!document.hidden);
    visibility();
    const observer = new IntersectionObserver(([entry]) => {
      const capacity = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? window.innerHeight);
      playback.setVisibility(capacity > 0 ? entry.intersectionRect.height / capacity : 0);
    }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) });
    observer.observe(stage);

    query.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("arc:menu-open", playback.pause);
    return () => {
      observer.disconnect();
      scroll.kill();
      query.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("arc:menu-open", playback.pause);
      playback.destroy();
      cleanup();
      progress.style.removeProperty("transform");
      controller.current = null;
    };
  }, [root]);

  return { controller, moment, status, reducedMotion: status === "manual" };
}
