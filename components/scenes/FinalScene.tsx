"use client";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useState } from "react";
import { ArcLine } from "@/components/ui/ArcLine";
import { BetaForm } from "@/components/marketing/BetaForm";
import { ContactLinks } from "@/components/layout/ContactLinks";
export function FinalScene() {
    const [expanded, setExpanded] = useState(false);
    return <><section id="contact" className="final section"><div className="scene-art" aria-hidden="true"><ArcLine /></div><span className="eyebrow" data-reveal>EVERY BODY HAS AN ARC. THIS IS YOURS.</span><div className="closing-brand" data-reveal><BrandLogo /></div><h2 data-reveal>FIND<br />YOUR ARC<span className="accent">.</span></h2><div className="final-bottom"><p>Your body changes.<br />Your life changes.<br />Your goals change.<br /><span>ARC changes with you.</span></p><div><button className="follow-button" aria-expanded={expanded} aria-controls="follow-details" onClick={() => setExpanded(!expanded)}>FOLLOW OUR ARC <span>{expanded ? "−" : "→"}</span></button><div id="follow-details" className="follow-details" hidden={!expanded}><ContactLinks /></div><span className="eyebrow final-tagline">BUILT AROUND CHANGE.</span></div></div></section><section id="beta" className="final-beta section" aria-labelledby="beta-heading"><h3 id="beta-heading">Join the Beta</h3><BetaForm /></section></>;
}
