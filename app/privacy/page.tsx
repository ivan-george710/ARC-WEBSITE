import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Beta Privacy Policy",
  description: "How ARC handles the information you provide when you join the beta list.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <main id="main" className="beta-policy" tabIndex={-1}>
      <header className="beta-policy-opening">
        <div className="shell">
          <h1 className="display">Beta privacy policy.</h1>
          <p>This notice covers information submitted through ARC’s website beta form.</p>
        </div>
      </header>
      <article className="beta-policy-body">
        <h2>What we collect</h2>
        <p>We save your name, email address, consent and registration time. If you arrived through a campaign link, we keep its labels in your browser tab during the visit and may save them with your registration. We use a short-lived coded identifier to limit repeated submissions.</p>
        <h2>How we use it</h2>
        <p>ARC uses this information to manage the beta list, contact you about testing and early access, and understand how people found the beta. Authorised ARC team members can access the beta list for these purposes. Our hosting and database providers process it to operate the form.</p>
        <h2>Changes to your registration</h2>
        <p>Use the <Link href="/#contact">ARC contact section</Link> to request access, correction or removal, or to withdraw your consent. You can also reply to a beta invitation you receive from ARC.</p>
      </article>
    </main>
  );
}
