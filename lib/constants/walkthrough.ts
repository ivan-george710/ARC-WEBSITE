export type WalkthroughBoard = "home" | "train" | "eat" | "recover" | "you";

type WalkthroughStage = {
  key: string;
  board: WalkthroughBoard;
  title: string;
  detail: string;
  module: "TRAIN" | "NOURISH" | "RECOVER" | "PROGRESS";
  atmosphere: "green" | "burgundy";
  hold: number;
};

export const WALKTHROUGH_ENTER_RATIO = .6;
export const WALKTHROUGH_LEAVE_RATIO = .2;
export const WALKTHROUGH_MOTION = {
  intro: .7,
  exit: .28,
  enter: .4,
  detailDelay: .06,
  conclusion: .6,
};

const stages = [
  { key: "intro", board: "home", title: "YOUR PLAN.", detail: "See today’s workout and the week ahead from Home.", module: "TRAIN", atmosphere: "green", hold: 1.8 },
  { key: "train", board: "train", title: "TRAIN WITH\nPURPOSE.", detail: "See your weekly plan, check your rest days and open your next workout.", module: "TRAIN", atmosphere: "green", hold: 2.7 },
  { key: "nourish", board: "eat", title: "FUEL YOUR\nPROGRESS.", detail: "Log your meals and see your daily nutrition totals in one place.", module: "NOURISH", atmosphere: "green", hold: 2.7 },
  { key: "recover", board: "recover", title: "COME BACK\nSTRONGER.", detail: "Report discomfort, see suggested next steps and revisit your report history.", module: "RECOVER", atmosphere: "burgundy", hold: 2.7 },
  { key: "progress", board: "you", title: "MAKE IT\nYOURS.", detail: "Review your training preferences, edit your profile and manage your account in You.", module: "PROGRESS", atmosphere: "green", hold: 3.4 },
] as const satisfies readonly WalkthroughStage[];

const seconds = (time: number) => Math.round(time * 1000) / 1000;

let nextExit = 0;
export const walkthroughMoments = stages.map((stage, index) => {
  const exit = nextExit;
  const handoff = index === 0 ? 0 : seconds(exit + WALKTHROUGH_MOTION.exit);
  const settled = seconds(index === 0 ? WALKTHROUGH_MOTION.intro : handoff + WALKTHROUGH_MOTION.enter + WALKTHROUGH_MOTION.detailDelay);
  nextExit = seconds(settled + stage.hold);
  return { ...stage, exit, handoff, settled, holdEnd: nextExit };
});

export const WALKTHROUGH_CONCLUSION = walkthroughMoments.at(-1)!.holdEnd;
export const WALKTHROUGH_DURATION = seconds(WALKTHROUGH_CONCLUSION + WALKTHROUGH_MOTION.conclusion);

export function getMomentIndex(time: number) {
  return walkthroughMoments.findLastIndex(stage => time >= stage.handoff);
}
