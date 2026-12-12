import type { MetadataRoute } from "next";
import { site } from "@/config/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/startup-synergy", "/startup-synergy/book", "/nirman", "/nirman/register", "/initiative", "/gallery", "/team", "/contact"];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
