import { gsap } from "gsap";
import {
  getMomentIndex, walkthroughMoments, WALKTHROUGH_CONCLUSION, WALKTHROUGH_DURATION,
  WALKTHROUGH_ENTER_RATIO, WALKTHROUGH_LEAVE_RATIO,
} from "@/lib/constants/walkthrough";

export type PlaybackStatus = "idle" | "playing" | "paused" | "complete" | "manual";
export type WalkthroughController = ReturnType<typeof createWalkthroughController>;

export function createWalkthroughController(callbacks: {
  onMoment: (index: number) => void;
  onProgress: (progress: number) => void;
  onStatus: (status: PlaybackStatus) => void;
}, reducedMotion = false) {
  let status: PlaybackStatus = reducedMotion ? "manual" : "idle";
  let visibleRatio = 0;
  let pageVisible = true;
  let moment = 0;

  const changeStatus = (next: PlaybackStatus) => {
    if (status === next) return;
    status = next;
    callbacks.onStatus(next);
  };
  const emitFrame = () => {
    const next = getMomentIndex(timeline.time());
    if (next !== moment) {
      moment = next;
      callbacks.onMoment(next);
    }
    callbacks.onProgress(timeline.progress());
  };
  const timeline = gsap.timeline({
    paused: true,
    onUpdate: emitFrame,
    onComplete: () => changeStatus("complete"),
  }).to({}, { duration: WALKTHROUGH_DURATION }, 0);

  for (const stage of walkthroughMoments) timeline.addLabel(stage.key, stage.handoff);
  timeline.addLabel("conclusion", WALKTHROUGH_CONCLUSION).addLabel("complete", WALKTHROUGH_DURATION);
  callbacks.onStatus(status);
  callbacks.onMoment(0);
  callbacks.onProgress(0);

  const seek = (time: number) => {
    timeline.pause().time(time, true);
    emitFrame();
  };
  const pause = () => {
    if (status !== "playing" && status !== "paused") return;
    const stage = walkthroughMoments[moment];
    const time = timeline.time();
    // Preserve the current time during holds. If interrupted during a handoff,
    // park on the last readable frame of the appropriate stage.
    const holdEnd = moment === walkthroughMoments.length - 1 ? WALKTHROUGH_DURATION : stage.holdEnd;
    seek(gsap.utils.clamp(stage.settled, holdEnd, time));
    changeStatus("paused");
  };
  const play = () => {
    if (reducedMotion || !pageVisible || status === "complete") return;
    changeStatus("playing");
    timeline.play();
  };
  const startIfVisible = () => {
    if (status === "idle" && visibleRatio >= WALKTHROUGH_ENTER_RATIO) play();
  };

  return {
    timeline,
    getState: () => ({ status, moment, progress: timeline.progress() }),
    play,
    pause,
    replay() {
      if (reducedMotion || !pageVisible) return;
      seek(0);
      changeStatus("idle");
      play();
    },
    select(index: number) {
      const stage = walkthroughMoments[index];
      if (!stage) return;
      seek(stage.settled);
      changeStatus(reducedMotion ? "manual" : "paused");
    },
    scrub(progress: number) {
      if (reducedMotion) return;
      seek(progress * WALKTHROUGH_DURATION);
      changeStatus(progress === 1 ? "complete" : "paused");
    },
    setVisibility(ratio: number) {
      visibleRatio = ratio;
      if (status === "playing" && ratio < WALKTHROUGH_LEAVE_RATIO) pause();
      startIfVisible();
    },
    setPageVisible(visible: boolean) {
      pageVisible = visible;
      if (!visible && status === "playing") pause();
      else startIfVisible();
    },
    setReducedMotion(reduce: boolean) {
      if (reduce === reducedMotion) return;
      reducedMotion = reduce;
      if (reduce) {
        pause();
        changeStatus("manual");
      } else {
        changeStatus(timeline.progress() === 1 ? "complete" : "paused");
      }
    },
    destroy() { timeline.kill(); },
  };
}
