"use client";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openAboutFromNavigation } from "@/lib/animations/navigation-scroll";
import { EASE } from "@/lib/animations/language";
import { gsap } from "@/lib/gsap";
import "./explore-motion.css";

const links = [["Philosophy", "philosophy"], ["The app", "product"], ["The long view", "personalization"], ["Vision", "vision"], ["Contact", "contact"], ["Join the Beta", "beta"]];

function MenuLabel({ children }: { children: string }) {
    return <b className="explore-label"><span>{children}</span></b>;
}

export function Navigation() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const button = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const animation = useRef<gsap.core.Timeline>(null);
    const unlock = useRef<(() => void) | null>(null);

    useLayoutEffect(() => {
        const element = panel.current;
        if (!element) return;
        const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const hide = () => {
            element.style.removeProperty("visibility");
            element.scrollTop = 0;
            unlock.current?.();
        };
        const motion = gsap.timeline({ paused: true, defaults: { ease: EASE.reveal }, onReverseComplete: hide });
        motion.fromTo(element, { clipPath: "inset(0% 0% 100% 0%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", duration: .44, ease: "power3.out",
        }, 0);
        motion.fromTo(element.querySelectorAll(".explore-label > span"), { yPercent: 36, opacity: 0 }, {
            yPercent: 0, opacity: 1, duration: .20, stagger: .045,
        }, .09);
        motion.fromTo(element.querySelectorAll("nav a > [aria-hidden]"), { y: 8, opacity: 0 }, {
            y: 0, opacity: 1, duration: .17, stagger: .045,
        }, .12);
        motion.fromTo(element.querySelectorAll(":scope > .eyebrow, :scope > p"), { y: 6, opacity: 0 }, {
            y: 0, opacity: 1, duration: .18, stagger: .14,
        }, .08);
        animation.current = motion;

        const settle = () => {
            if (!preference.matches) return;
            motion.pause().progress(element.inert ? 0 : 1, true);
            if (element.inert) hide();
        };
        preference.addEventListener("change", settle);
        return () => {
            preference.removeEventListener("change", settle);
            motion.revert();
            animation.current = null;
            hide();
        };
    }, []);

    useLayoutEffect(() => {
        const element = panel.current;
        const motion = animation.current;
        if (!element || !motion) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (open) {
            if (!unlock.current) {
                const previous = document.body.style.overflow;
                document.body.style.overflow = "hidden";
                unlock.current = () => {
                    document.body.style.overflow = previous;
                    unlock.current = null;
                };
            }
            element.style.visibility = "visible";
            if (reduced) motion.pause().progress(1, true);
            else motion.timeScale(1).play();
        } else if (reduced || motion.progress() === 0) {
            motion.pause().progress(0, true);
            element.style.removeProperty("visibility");
            element.scrollTop = 0;
            unlock.current?.();
        } else {
            motion.timeScale(1.45).reverse();
        }
    }, [open]);

    const close = () => {
        setOpen(false);
        button.current?.focus({ preventScroll: true });
    };
    const closeForNavigation = () => {
        // Give Lenis and native anchors an unlocked page before navigation starts.
        unlock.current?.();
        close();
    };

    useEffect(() => {
        if (!open)
            return;
        window.dispatchEvent(new Event("arc:menu-open"));
        panel.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
        const key = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close();
            }
            if (event.key === "Tab") {
                const items = [button.current, ...Array.from(panel.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])].filter((el): el is HTMLButtonElement | HTMLAnchorElement => !!el);
                const index = items.indexOf(document.activeElement as HTMLAnchorElement);
                if (event.shiftKey && index === 0) {
                    event.preventDefault();
                    items.at(-1)?.focus();
                }
                else if (!event.shiftKey && index === items.length - 1) {
                    event.preventDefault();
                    items[0]?.focus();
                }
            }
        };
        window.addEventListener("keydown", key);
        return () => window.removeEventListener("keydown", key);
    }, [open]);
    const openAbout = (event: { preventDefault: () => void }) => {
        closeForNavigation();
        if (pathname === "/about") event.preventDefault();
        openAboutFromNavigation(pathname === "/about");
    };
    return <>
      <header className="navigation">
        <Link href="/" className="wordmark" aria-label="ARC home" tabIndex={open ? -1 : undefined} onClick={closeForNavigation}><BrandLogo /></Link>
        <div className="navigation-actions">
          <nav className="page-navigation" aria-label="Main navigation" inert={open}>
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
            <Link href="/about" scroll={false} onNavigate={openAbout} aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
          </nav>
          <button ref={button} className="menu-button" onClick={() => open ? close() : setOpen(true)} aria-label={open ? "Close navigation" : "Explore navigation"} aria-expanded={open} aria-controls="navigation-panel"><span>{open ? "Close" : "Explore"}</span><span className={`menu-glyph ${open ? "is-open" : ""}`}><i /><i /></span></button>
        </div>
      </header>
      <div ref={panel} id="navigation-panel" className="nav-panel explore-motion" inert={!open} role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label="Explore ARC" data-lenis-prevent>
        <span className="eyebrow">A journey built around you.</span>
        <nav aria-label="Explore ARC">
          <Link href="/" onClick={closeForNavigation} aria-current={pathname === "/" ? "page" : undefined}><MenuLabel>Home</MenuLabel><span aria-hidden="true">&#8599;</span></Link>
          <Link href="/about" scroll={false} onNavigate={openAbout} aria-current={pathname === "/about" ? "page" : undefined}><MenuLabel>About</MenuLabel><span aria-hidden="true">&#8599;</span></Link>
          {links.map(([label, id]) => <Link key={id} href={pathname === "/" ? `#${id}` : `/#${id}`} onClick={closeForNavigation}><MenuLabel>{label}</MenuLabel><span aria-hidden="true">&#8599;</span></Link>)}
        </nav>
        <p>Built around change.</p>
      </div>
    </>;
}
