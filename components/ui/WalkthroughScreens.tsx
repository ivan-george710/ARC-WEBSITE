import Image from "next/image";
import type { ReactNode } from "react";
import { DeviceFrame } from "./DeviceFrame";
import type { WalkthroughBoard } from "@/lib/constants/walkthrough";

const boards = {
  home: "ARC Home with today’s upper-body workout and the weekly overview.",
  train: "ARC Train showing the weekly plan, rest days, and upper-body session.",
  eat: "ARC Eat showing daily nutrition and the meal diary.",
  recover: "ARC Recover with the Report discomfort action and report history.",
  you: "ARC You showing profile and training preferences.",
} satisfies Record<WalkthroughBoard, string>;

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <DeviceFrame className="walkthrough-device" label="ARC app preview">
      <div className="phone-screen demo-app penpot-app">
        <div className="walk-screens">{children}</div>
      </div>
    </DeviceFrame>
  );
}

export function WalkthroughScreen({ board }: { board: WalkthroughBoard }) {
  return <Image src={`/app-ui/${board}.webp`} alt={boards[board]}
    width={390} height={844} unoptimized loading="eager" />;
}
