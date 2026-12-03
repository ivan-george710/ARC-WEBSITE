import { BrandLogo } from "@/components/ui/BrandLogo";
import Link from "next/link";
import { ContactLinks } from "./ContactLinks";
export function Footer() { return <footer><Link href="/" className="wordmark" aria-label="ARC home"><BrandLogo /></Link><div className="footer-contact"><span>Designed for everywhere.</span><ContactLinks /></div><span>© {new Date().getFullYear()} ARC</span><a href="#main">Back to the beginning ↑</a></footer>; }
