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
  const [section, setSection] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  const lastPath = useRef(pathname);
  useEffect(() => {
    getCampaign();
    if (lastPath.current !== pathname && !location.hash
      && document.activeElement?.matches(".site-footer a:focus-visible")) {
      document.querySelector<HTMLElement>(".route-content main")?.focus({ preventScroll: true });
    }
    lastPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let restoreFrame = 0;
    const restore = (event: PopStateEvent) => {
      setOpen(false);
      cancelAnimationFrame(restoreFrame);
      if (window.location.pathname !== pathname) return;
      const position: unknown = event.state?.arcSectionScroll;
      const fragment = event.state?.arcSectionEntry ? window.location.hash.slice(1) : "";
      if (typeof position !== "number" && !fragment) return;
      // Restore after the browser's own popstate handling, which can take
      // the old fragment as its destination even after a manual scroll.
      restoreFrame = requestAnimationFrame(() => {
        if (typeof position === "number") window.scrollTo({ top: position, behavior: "instant" });
        else if (fragment) document.getElementById(fragment)?.scrollIntoView({ behavior: "instant" });
      });
    };
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(restoreFrame);
      window.removeEventListener("popstate", restore);
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/" || !header.current) return;
    const bar = header.current;
    const sections = ["experience", "how-it-works", "beta"].flatMap((id) => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let observer: IntersectionObserver | undefined;
    function observe() {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      if (height < 2) return;
      const line = Math.min(height - 2, Math.max(bar.offsetHeight + 24, Math.round(height * .33)));
      observer = new IntersectionObserver(() => {
        let current = "";
        for (const element of sections) {
          if (element.getBoundingClientRect().top <= line + 1) current = element.id;
        }
        setSection(current);
      }, { rootMargin: `${-line}px 0px ${-(height - line - 2)}px 0px` });
      sections.forEach((element) => observer?.observe(element));
    }
    const resize = new ResizeObserver(observe);
    resize.observe(bar);
    window.addEventListener("resize", observe);
    observe();
    return () => {
      observer?.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [pathname]);

  return (
    <header ref={header} className="site-nav" onBlur={(event) => {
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
          aria-controls="site-links" onClick={() => setOpen((current) => !current)}>
          {open ? "Close" : "Menu"} <span aria-hidden="true" className="menu-lines" />
        </button>
        <nav id="site-links" className="nav-links" data-open={open} aria-label="Main navigation">
          {links.map(([label, href]) => (
            <SectionLink key={href}
              href={pathname === "/" && href.startsWith("/#") ? href.slice(1) : href}
              aria-current={pathname === href ? "page" : pathname === "/" && href === `/#${section}` ? "location" : undefined}
              onClick={() => setOpen(false)}>{label}</SectionLink>
          ))}
        </nav>
        <SectionLink href={pathname === "/" ? "#beta" : "/#beta"} className="button nav-cta"
          aria-current={pathname === "/" && section === "beta" ? "location" : undefined}
          onClick={() => setOpen(false)}>Join the Beta</SectionLink>
      </div>
    </header>
  );
}
