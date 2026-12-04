import { gsap } from "gsap";
import { EASE } from "./language";
import { WALKTHROUGH_CONCLUSION, WALKTHROUGH_MOTION, walkthroughMoments } from "@/lib/constants/walkthrough";

export type WalkthroughElements = {
  copies: HTMLElement[];
  details: HTMLElement[];
  screens: HTMLElement[];
  device: HTMLElement;
  atmosphere: HTMLElement;
};

export function attachPresentation(timeline: gsap.core.Timeline, elements: WalkthroughElements) {
  const { copies, details, screens, device, atmosphere } = elements;
  const { intro, exit, enter, detailDelay, conclusion } = WALKTHROUGH_MOTION;
  const context = gsap.context(() => {
    gsap.set([...copies, ...details, ...screens], { autoAlpha: 0, y: 0, scale: 1, filter: "blur(0px)" });
    gsap.set([copies[0], details[0], screens[0]], { autoAlpha: 1 });
    gsap.set(atmosphere, { "--walk-tone": 1 });

    timeline.fromTo(device, { y: 10, rotateY: -8, scale: .97 }, {
      y: 0, rotateY: 0, scale: 1, duration: intro, ease: EASE.reveal,
    }, 0);
    timeline.fromTo(copies[0], { y: 16, filter: "blur(8px)" }, {
      y: 0, filter: "blur(0px)", duration: intro, ease: EASE.reveal,
    }, 0);

    for (let index = 1; index < walkthroughMoments.length; index++) {
      const stage = walkthroughMoments[index];
      const previous = walkthroughMoments[index - 1];

      timeline.to(copies[index - 1], {
        autoAlpha: 0, y: -16, filter: "blur(8px)", duration: exit, ease: EASE.exit,
      }, stage.exit);
      timeline.to(details[index - 1], { autoAlpha: 0, duration: exit, ease: EASE.exit }, stage.exit);
      timeline.to(screens[index - 1], {
        autoAlpha: 0, y: -18, scale: .985, filter: "blur(8px)", duration: exit, ease: EASE.morph,
      }, stage.exit);

      timeline.fromTo(copies[index], { autoAlpha: 0, y: 24, filter: "blur(10px)" }, {
        autoAlpha: 1, y: 0, filter: "blur(0px)", duration: enter, ease: EASE.reveal, immediateRender: false,
      }, stage.handoff);
      timeline.fromTo(details[index], { autoAlpha: 0 }, {
        autoAlpha: 1, duration: enter, ease: EASE.reveal, immediateRender: false,
      }, stage.handoff + detailDelay);
      timeline.fromTo(screens[index], { autoAlpha: 0, y: 18, scale: 1.015, filter: "blur(8px)" }, {
        autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: enter, ease: EASE.morph, immediateRender: false,
      }, stage.handoff);

      if (stage.atmosphere !== previous.atmosphere) {
        // Zero is the dark point between the green and burgundy light fields.
        timeline.to(atmosphere, { "--walk-tone": 0, duration: exit, ease: EASE.morph }, stage.exit);
        timeline.to(atmosphere, {
          "--walk-tone": stage.atmosphere === "burgundy" ? -1 : 1, duration: enter, ease: EASE.morph,
        }, stage.handoff);
      }
    }

    // The final board and copy stay readable as the phone settles and the pin releases.
    timeline.to(device, { y: -6, scale: .985, duration: conclusion, ease: EASE.reveal }, WALKTHROUGH_CONCLUSION);
  });
  return () => context.revert();
}
