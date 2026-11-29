"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type SectionLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};

export function SectionLink({ href, ...props }: SectionLinkProps) {
  return (
    <Link {...props} href={href} onNavigate={(event) => {
      // Next owns new history entries. A reselected fragment already owns an
      // entry, so scroll to the target even if the visitor has moved away.
      if (href.startsWith("#") && href === location.hash) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ block: "start" });
        }
      }
    }} />
  );
}
