import type { Metadata } from "next";
import { arcContact } from "@/lib/constants/contact";
import { SectionLink } from "@/components/layout/SectionLink";
import { AppPreview } from "@/components/marketing/AppPreview";
import { ProductShowcase } from "@/components/marketing/ProductShowcase";
import { BetaForm } from "@/components/marketing/BetaForm";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ArcLine } from "@/components/ui/ArcLine";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ARC",
  url: "https://www.arclife.co.in",
  logo: "https://www.arclife.co.in/brand/logo-dark.png",
  email: arcContact.email,
  sameAs: [arcContact.instagram],
};

const journey = [
  ["Tell ARC about yourself.", "Start with your experience, routine and the equipment you have."],
  ["Choose your goals.", "Decide what you want to work toward."],
  ["Build your plan.", "Get a starting point that fits the way you train."],
  ["Train, eat and recover.", "Keep each part of your routine in view as the week unfolds."],
  ["Review and adjust.", "See your progress and update your goals as life changes."],
];

export default function Home() {
  return (
    <main id="main" className="cinema-home" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <section className="hero shell" aria-labelledby="hero-heading">
        <div className="hero-content">
          <h1 id="hero-heading" className="display">
            <span className="hero-line"><span>Built on</span></span>{" "}
            <span className="hero-line"><span>Change.</span></span>
          </h1>
          <p className="hero-lede">Training that adapts to you. Nutrition that fits your life. Recovery that keeps you moving.</p>
          <div className="hero-actions">
            <SectionLink href="#beta" className="button">Join the Beta</SectionLink>
            <SectionLink href="#experience" className="button button-outline">Explore ARC</SectionLink>
          </div>
        </div>
        <figure className="hero-visual">
          <ArcLine className="hero-track" />
          <AppPreview screen="live" alt="" className="hero-phone-secondary" />
          <AppPreview screen="home" alt="ARC Home showing today’s upper-body workout and the week ahead." className="hero-phone-primary" eager />
        </figure>
      </section>

      <section id="philosophy" className="problem section">
        <div className="shell problem-content">
          <h2 className="display">Life moves. Your plan should too.</h2>
          <p>A missed session, a change of equipment or a week that gets away from you can throw off a routine. ARC brings workouts, meals and recovery into one place so you can see where to pick up.</p>
        </div>
      </section>

      <ProductShowcase />

      <section id="how-it-works" className="shell section journey">
        <div>
          <h2 className="display">How ARC works.</h2>
          <p>Start with the life you lead today.</p>
        </div>
        <ol role="list">{journey.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ol>
      </section>

      <section className="statement section">
        <span className="statement-mark" aria-hidden="true"><BrandLogo markOnly /></span>
        <div className="shell statement-content">
          <h2 className="display reveal-mask"><span>Change is what you build every day.</span></h2>
        </div>
      </section>

      <section className="beta-light" id="beta" aria-labelledby="beta-heading">
        <div className="shell section beta-section">
          <div>
            <h2 id="beta-heading" className="display beta-title">
              <span className="reveal-mask"><span>Be part of what</span></span>{" "}
              <span className="reveal-mask"><span>comes next.</span></span>
            </h2>
            <p>Put your name down for early access and help shape the ARC experience.</p>
          </div>
          <div className="beta-panel"><BetaForm /></div>
        </div>
      </section>
    </main>
  );
}
