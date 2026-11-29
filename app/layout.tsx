import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import "./redesign.css";
import "./cinema.css";

const space = localFont({
  src: [
    { path: "../public/fonts/SpaceGrotesk-Regular.woff2", weight: "400" },
    { path: "../public/fonts/SpaceGrotesk-Bold.woff2", weight: "700" },
  ],
  variable: "--font-space",
  display: "swap",
});

const description = "Training, nutrition and recovery in one adaptive fitness app. Join the ARC beta.";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.arclife.co.in"),
  title: { default: "ARC — Built on Change", template: "%s | ARC" },
  description,
  openGraph: {
    siteName: "ARC",
    title: "ARC — Built on Change",
    description,
    type: "website",
    images: [{ url: "/brand/built-on-change.webp", width: 1200, height: 630, alt: "ARC — Built on Change" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={space.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Navigation />
        {children}
        <Footer />
      </body>
    </html>
  );
}
