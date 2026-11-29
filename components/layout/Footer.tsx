import Link from "next/link";
import { ContactLinks } from "@/components/layout/ContactLinks";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div>
          <Link href="/" className="wordmark" aria-label="ARC home"><BrandLogo /></Link>
          <p>Built on Change.</p>
          <ContactLinks />
        </div>
        <nav aria-label="Footer">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </nav>
        <small>© {new Date().getFullYear()} ARC</small>
      </div>
    </footer>
  );
}
