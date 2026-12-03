"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type SectionLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};

export function SectionLink({ href, ...props }: SectionLinkProps) {
  return (
    <Link {...props} href={href} onNavigate={(event) => {
      if (!href.startsWith("#")) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      if (href !== location.hash) {
        // Store the actual position, since a visitor may have scrolled away
        // from the fragment in the current URL.
        window.history.replaceState({ ...window.history.state, arcSectionScroll: window.scrollY }, "");
        window.history.pushState({ arcSectionEntry: true }, "", href);
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ block: "start", behavior: reduce ? "instant" : "smooth" });
    }} />
  );
}
