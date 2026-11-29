"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionLink } from "@/components/layout/SectionLink";
import { ArcLine } from "@/components/ui/ArcLine";

const screens = [
  { name: "Home", screen: "home", title: "Know what’s next.", description: "See today’s workout, the week ahead and your recent activity in one place.", details: ["Today’s session", "Weekly view", "Recent activity"], alt: "ARC Home with an upper-body workout, a weekly calendar and recent training sessions." },
  { name: "Train", screen: "train", title: "Train around real life.", description: "Follow a plan built around your goals and available equipment. See what’s next, what you’ve finished and when to rest.", details: ["Weekly workout scheduling", "Home and gym options", "Live workout logging"], alt: "ARC Train showing a strength plan, rest days and the next scheduled session." },
  { name: "Eat", screen: "eat", title: "Fuel the change.", description: "Log meals, discover foods and see how the day is adding up. Set your nutrition preferences as your routine changes.", details: ["Meal and portion logging", "Daily nutrition totals", "Food and recipe discovery"], alt: "ARC Eat showing daily nutrition totals and entries for breakfast, lunch and dinner." },
  { name: "Recover", screen: "recover", title: "Make space for recovery.", description: "Keep track of discomfort and revisit what you’ve reported as you decide what comes next.", details: ["Discomfort check-in", "Report history"], alt: "ARC Recover showing a discomfort check-in and report history." },
  { name: "You", screen: "you", title: "Make it yours.", description: "Update your training goal, experience and preferences. Revisit your progress as your routine changes.", details: ["Training preferences", "Nutrition settings", "Progress"], alt: "ARC You profile showing training preferences, nutrition settings and progress." },
];


export function ProductShowcase() {
  const [{ active, previous }, setChapter] = useState({ active: 0, previous: -1 });
  const inRecovery = screens[active].screen === "recover";
  const greenChapter = screens[inRecovery ? Math.max(0, previous) : active].screen;
  const stage = useRef<HTMLDivElement>(null);
  const chapters = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const device = stage.current;
    const list = chapters.current;
    if (!device || !list) return;
    const items = Array.from(list.children);
    const compact = window.matchMedia("(max-width: 47rem)");
    let clipFrame = 0;
    let observer: IntersectionObserver | undefined;

    function observeChapters() {
      const height = document.documentElement.clientHeight;
      if (!device?.isConnected || height < 2) return;
      observer?.disconnect();
      const mobile = compact.matches;
      const stickyTop = Number.parseFloat(getComputedStyle(device).top) || 0;
      const line = Math.min(
        height - 2,
        Math.round(mobile ? stickyTop + device.offsetHeight + 54 : height * .56),
      );

      observer = new IntersectionObserver(() => {
        // A viewport-height reading line gives forward, reverse and direct
        // hash navigation the same chapter boundaries.
        let index = 0;
        for (const [position, item] of items.entries()) {
          if (item.getBoundingClientRect().top <= line + 1) index = position;
        }
        setChapter((chapter) => chapter.active === index
          ? chapter : { active: index, previous: chapter.active });
      }, {
        rootMargin: `${-line}px 0px ${-Math.max(0, height - line - 2)}px 0px`,
      });
      items.forEach((item) => observer?.observe(item));
    }

    function scheduleCopyClip() {
      if (!compact.matches || clipFrame) return;
      clipFrame = requestAnimationFrame(() => {
        clipFrame = 0;
        if (!device?.isConnected || !list?.isConnected) return;
        const copy = list.getBoundingClientRect();
        const overlap = Math.min(copy.height, device.getBoundingClientRect().bottom - copy.top);
        const inset = `${Math.max(0, Math.ceil(overlap))}px`;
        if (list.style.getPropertyValue("--story-copy-clip") !== inset) {
          list.style.setProperty("--story-copy-clip", inset);
        }
      });
    }

    function refreshGeometry() {
      observeChapters();
      scheduleCopyClip();
    }

    function syncCompactScroll() {
      window.removeEventListener("scroll", scheduleCopyClip);
      if (compact.matches) {
        window.addEventListener("scroll", scheduleCopyClip, { passive: true });
      }
      refreshGeometry();
    }

    syncCompactScroll();
    const resize = new ResizeObserver(refreshGeometry);
    resize.observe(device);
    resize.observe(list);
    compact.addEventListener("change", syncCompactScroll);
    window.addEventListener("resize", refreshGeometry);
    return () => {
      observer?.disconnect();
      resize.disconnect();
      cancelAnimationFrame(clipFrame);
      compact.removeEventListener("change", syncCompactScroll);
      window.removeEventListener("scroll", scheduleCopyClip);
      window.removeEventListener("resize", refreshGeometry);
    };
  }, []);

  return (
    <section id="experience" className="experience" aria-labelledby="experience-heading">
      <div className="story-atmosphere" aria-hidden="true">
        <div className="story-lighting">
          <div className="story-light-phase" data-light="green" data-visible={!inRecovery}>
            {screens.filter((item) => item.screen !== "recover").map((item) => (
              <div className="story-light" key={item.screen} data-tone={item.screen}
                data-visible={greenChapter === item.screen} />
            ))}
          </div>
          <div className="story-light-phase" data-light="recovery" data-visible={inRecovery}>
            <div className="story-light" data-tone="recover" data-visible="true" />
          </div>
        </div>
      </div>
      <div className="shell section-intro story-intro">
        <h2 id="experience-heading" className="display">One place for the whole journey.</h2>
        <p>Plan a workout, log a meal or check in on recovery. See how the pieces fit together in ARC.</p>
      </div>
      <div className="shell story-grid">
        <div ref={stage} className="story-stage" data-chapter={screens[active].screen}>
          <div className="story-screen">
            <ArcLine className="story-trace" />
            <figure className="story-phone">
              <div className="story-phone-glass">
                {screens.map((item, index) => (
                  <Image key={item.screen} src={`/app-ui/${item.screen}.webp`} width={390} height={844}
                    className="story-phone-layer" data-visible={active === index}
                    data-position={index < active ? "before" : "after"} data-previous={previous === index}
                    aria-hidden={active !== index}
                    alt={item.alt} unoptimized />
                ))}
              </div>
            </figure>
          </div>
          <nav className="story-navigation" aria-label="Explore the ARC app">
            {screens.map((item, index) => (
              <SectionLink key={item.screen} href={`#arc-${item.screen}`}
                aria-current={active === index ? "step" : undefined}>{item.name}</SectionLink>
            ))}
          </nav>
        </div>
        <ol ref={chapters} className="story-chapters" role="list">
          {screens.map((item, index) => (
            <li key={item.screen} id={`arc-${item.screen}`} className="story-chapter"
              data-current={active === index}>
              <div className="story-chapter-copy">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul role="list">{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                {index === screens.length - 1 && <SectionLink className="text-link" href="#beta">Join the Beta</SectionLink>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
