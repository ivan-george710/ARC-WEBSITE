import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about", "/contact", "/privacy"].map((path) => ({ url: `https://www.arclife.co.in${path}` }));
}
