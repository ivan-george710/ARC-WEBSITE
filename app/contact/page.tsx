import type { Metadata } from "next";
import Link from "next/link";
import { ContactLinks } from "@/components/layout/ContactLinks";

export const metadata: Metadata = {
  title: "Contact",
  description: "Official contact information for ARC and its beta programme.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <main id="main" tabIndex={-1}>
      <header className="editorial-opening"><div className="shell"><h1 className="display">Contact ARC.</h1></div></header>
      <div className="shell section editorial-body">
        <p>Get in touch for beta questions, feedback, or privacy requests.</p>
        <ContactLinks />
        <Link className="button editorial-cta" href="/#beta">Join the Beta</Link>
      </div>
    </main>
  );
}
