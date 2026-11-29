"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SectionLink } from "./SectionLink";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getCampaign } from "@/lib/beta/attribution";

const links = [
  ["The Experience", "/#experience"],
  ["How It Works", "/#how-it-works"],
  ["About", "/about"],
];

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  const lastPath = useRef(pathname);
  useEffect(() => {
    getCampaign();
    if (lastPath.current !== pathname && !location.hash
      && document.activeElement?.matches(".site-footer a:focus-visible")) {
      document.querySelector<HTMLElement>(".route-content main")?.focus({ preventScroll: true });
    }
    lastPath.current = pathname;
  }, [pathname]);

  return (
    <header className="site-nav" onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="shell nav-inner">
        <Link href="/" className="wordmark" aria-label="ARC home" onClick={() => setOpen(false)}>
          <BrandLogo />
        </Link>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open}
          aria-controls="site-links" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"} <span aria-hidden="true" className="menu-lines" />
        </button>
        <nav id="site-links" className="nav-links" data-open={open} aria-label="Main navigation">
          {links.map(([label, href]) => (
            <SectionLink key={href}
              href={pathname === "/" && href.startsWith("/#") ? href.slice(1) : href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setOpen(false)}>{label}</SectionLink>
          ))}
        </nav>
        <SectionLink href={pathname === "/" ? "#beta" : "/#beta"} className="button nav-cta"
          onClick={() => setOpen(false)}>Join the Beta</SectionLink>
      </div>
    </header>
  );
}
