import type { Metadata } from "next";
import Link from "next/link";
import { ContactLinks } from "@/components/layout/ContactLinks";

export const metadata: Metadata = {
  title: "About",
  description: "Why four people started ARC, and what it means to build fitness around a life that changes.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <main id="main" tabIndex={-1}>
      <header className="editorial-opening">
        <div className="shell">
          <h1 className="display reveal-mask"><span>Fitness should keep up with life.</span></h1>
          <p>Four of us started ARC with a question. Why does fitness get harder the moment life gets complicated?</p>
        </div>
      </header>
      <article className="shell section editorial-body">
        <h2>The week rarely goes to plan.</h2>
        <p>We watched people start with every intention of following through. Then work got busy, a trip interrupted the routine, or the equipment they had access to changed. A single missed session could make it hard to know where to pick up.</p>
        <h2>Build around the person.</h2>
        <p>ARC brings training, nutrition, recovery and progress together. We want the plan to take your time, goals and surroundings into account so you can make decisions that fit the week you’re actually having.</p>
        <h2>Built on Change.</h2>
        <p>Some weeks are for pushing harder. Others are for rebuilding a routine. We’re building ARC to stay useful through both, with guidance that can grow as your goals and circumstances change.</p>
        <h2>Get in touch.</h2>
        <ContactLinks />
        <Link className="button editorial-cta" href="/#beta">Join the Beta</Link>
      </article>
    </main>
  );
}
