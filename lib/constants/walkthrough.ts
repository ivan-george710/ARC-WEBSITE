import { phaseTiming } from "@/lib/animations/language";

export type WalkthroughKey = "baseline" | "time" | "travel" | "body" | "goal" | "system" | "nourish" | "recover" | "progress" | "complete";
export type WalkthroughMoment = {
  key: WalkthroughKey;
  at: number;
  title: string;
  detail: string;
  module: "TRAIN" | "NOURISH" | "RECOVER" | "PROGRESS";
};
// One clock: circumstance first, app response second, then a readable hold.
export const WALKTHROUGH_DURATION = 22;
export const WALKTHROUGH_ENTER_RATIO = .6;
export const WALKTHROUGH_LEAVE_RATIO = .2;
export const walkthroughMoments: readonly WalkthroughMoment[] = [
  { key: "baseline", at: 0, title: "YOUR PLAN.", detail: "See today’s workout and the week ahead from Home.", module: "TRAIN" },
  { key: "time", at: 2.3, title: "LOG YOUR\nWORKOUT.", detail: "Record your weights and reps as you work through each exercise.", module: "TRAIN" },
  { key: "travel", at: 5.7, title: "PLAN YOUR\nWEEK.", detail: "See your upcoming sessions and open the next workout in your training plan.", module: "TRAIN" },
  { key: "body", at: 9.1, title: "MAKE ROOM\nFOR REST.", detail: "See scheduled rest days alongside your strength sessions.", module: "TRAIN" },
  { key: "goal", at: 12.6, title: "YOUR GOALS.\nYOUR PLAN.", detail: "Review your training goal and preferences, then see your weekly plan.", module: "TRAIN" },
  { key: "system", at: 16.5, title: "TRAIN WITH\nPURPOSE.", detail: "Follow a training plan built around your goals, experience and equipment.", module: "TRAIN" },
  { key: "nourish", at: 17.7, title: "FUEL YOUR\nPROGRESS.", detail: "Log your meals and see your daily nutrition totals in one place.", module: "NOURISH" },
  { key: "recover", at: 18.7, title: "COME BACK\nSTRONGER.", detail: "Report discomfort, see suggested next steps and revisit your report history.", module: "RECOVER" },
  { key: "progress", at: 19.7, title: "SEE HOW FAR\nYOU’VE COME.", detail: "Review your fitness goals, training preferences and account settings in You.", module: "PROGRESS" },
  { key: "complete", at: 20.9, title: "ARC.", detail: "BUILT AROUND YOU.", module: "PROGRESS" },
];
export const walkthroughModules = [
  { label: "TRAIN", index: 5 }, { label: "NOURISH", index: 6 },
  { label: "RECOVER", index: 7 }, { label: "PROGRESS", index: 8 },
] as const;
const momentHandoffs = walkthroughMoments.map((moment, index) => {
  if (index === 0) return 0;
  const { uiDelay, uiExit, gap } = phaseTiming(index);
  return Number((moment.at + uiDelay + uiExit + gap).toFixed(6));
});

export function getMomentHandoff(index: number) {
  return momentHandoffs[index];
}

export function getMomentIndex(time: number) {
  for (let index = walkthroughMoments.length - 1; index >= 0; index--) {
    if (time >= getMomentHandoff(index)) return index;
  }
  return 0;
}
