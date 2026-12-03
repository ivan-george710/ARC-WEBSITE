import Image from "next/image";
import type { ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";
import { DeviceFrame } from "./DeviceFrame";
import type { WalkthroughKey } from "@/lib/constants/walkthrough";

const boards = {
  home: "ARC Home with today?s upper-body workout and the weekly overview.",
  live: "ARC Live Workout showing the dumbbell bench press and set logger.",
  train: "ARC Train showing the weekly plan, rest days, and upper-body session.",
  eat: "ARC Eat showing daily nutrition and the meal diary.",
  recover: "ARC Recover with the Report discomfort action and report history.",
  you: "ARC You showing profile and training preferences.",
} as const;

const chapterBoards = {
  baseline: "home",
  time: "live",
  travel: "train",
  body: "train",
  system: "train",
  nourish: "eat",
  recover: "recover",
  progress: "you",
} satisfies Record<Exclude<WalkthroughKey, "goal" | "complete">, keyof typeof boards>;

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <DeviceFrame className="walkthrough-device" label="ARC adapting to your life">
      <div className="phone-screen demo-app penpot-app">
        <div className="walk-screens">{children}</div>
      </div>
    </DeviceFrame>
  );
}

function Board({ name, className }: { name: keyof typeof boards; className?: string }) {
  return <Image className={className} src={`/app-ui/${name}.webp`} alt={boards[name]}
    width={390} height={844} unoptimized loading="eager" />;
}

export function WalkthroughScreen({ state }: { state: WalkthroughKey }) {
  if (state === "complete") {
    return <div className="demo-complete"><BrandLogo /><p>BUILT AROUND YOU.</p></div>;
  }
  if (state === "goal") {
    return <><Board name="you" className="demo-old-goal" /><Board name="train" className="demo-new-goal" /></>;
  }
  return <Board name={chapterBoards[state]} />;
}
