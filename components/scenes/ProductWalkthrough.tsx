"use client";

import { useRef } from "react";
import { PhoneShell, WalkthroughScreen } from "@/components/ui/WalkthroughScreens";
import { useWalkthrough } from "@/components/motion/useWalkthrough";
import { walkthroughMoments } from "@/lib/constants/walkthrough";

const lastIndex = walkthroughMoments.length - 1;
const initialStage = walkthroughMoments[0];

export function ProductWalkthrough() {
  const root = useRef<HTMLElement>(null);
  const { controller, moment: index, status, reducedMotion } = useWalkthrough(root);
  const complete = status === "complete";

  return (
    <section ref={root} id="product" className="walk-track" data-moment={initialStage.key} data-playback={status}
      data-atmosphere={initialStage.atmosphere} aria-label="Explore the ARC app">
      <div className="walkthrough section">
        <div className="walk-topline"><span className="eyebrow">THE ARC APP</span></div>
        <div className="walk-stage">
          <div className="walk-narrative">
            <div className="walk-copy-stack">
              {walkthroughMoments.map((item, i) => (
                <div className="walk-copy-view" key={item.key} data-copy-key={item.key} data-active={i === 0} aria-hidden={i !== 0}>
                  <h2>{item.title.split("\n").map(line => <span className="walk-headline-line" key={line}>{line}</span>)}</h2>
                </div>
              ))}
            </div>
            <div className="walk-detail-stack">
              {walkthroughMoments.map((item, i) => (
                <p className="walk-detail-view" key={item.key} data-active={i === 0} aria-hidden={i !== 0}>{item.detail}</p>
              ))}
            </div>
          </div>
          <div className="walk-device-space">
            <div className="walk-device-motion">
              <PhoneShell>
                {walkthroughMoments.map((item, i) => (
                  <div className="walk-screen-layer" data-screen-key={item.key} key={item.key} data-active={i === 0} aria-hidden={i !== 0}>
                    <WalkthroughScreen board={item.board} />
                  </div>
                ))}
              </PhoneShell>
            </div>
          </div>
        </div>
        <div className="walk-bottom">
          <div className="walk-modules" aria-label="Explore the ARC app modules">
            {walkthroughMoments.slice(1).map((item, i) => (
              <button key={item.key} aria-pressed={initialStage.module === item.module} onClick={() => controller.current?.select(i + 1)}>
                {item.module}
              </button>
            ))}
          </div>
          <div className="walk-controls">
            {reducedMotion ? (
              <>
                <button onClick={() => controller.current?.select(index - 1)} disabled={index === 0}>← Previous</button>
                <button onClick={() => controller.current?.select(index + 1)} disabled={index === lastIndex}>Next →</button>
              </>
            ) : (
              <button onClick={() => complete ? controller.current?.replay() : status === "playing" ? controller.current?.pause() : controller.current?.play()}>
                {complete ? "REPLAY ↺" : status === "playing" ? "PAUSE Ⅱ" : status === "paused" ? "RESUME →" : "WATCH →"}
              </button>
            )}
          </div>
        </div>
        <div className="walk-progress" aria-hidden="true"><div /></div>
        <p className="sr-only" role="status">
          {status === "playing" ? "Walkthrough playing. Pause or scroll at any time."
            : complete ? "Walkthrough complete. Replay or explore the modules."
            : status === "manual" ? "Use Previous, Next or the module controls to explore."
            : status === "paused" ? "Walkthrough paused. Resume when ready." : "Walkthrough starts when it enters view."}
        </p>
      </div>
    </section>
  );
}
