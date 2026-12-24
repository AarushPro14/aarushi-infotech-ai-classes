import type { MetadataRoute } from "next";

const siteUrl = "https://aarushiinfotechaiclasses.vercel.app";

const publicRoutes = [
  "/",
  "/about",
  "/booking",
  "/classes",
  "/classes/ai-fundamentals",
  "/classes/business-technology",
  "/classes/content-creation",
  "/classes/data-analysis",
  "/classes/data-handling",
  "/classes/responsible-ai",
  "/quick-book",
  "/send-query",
  "/start",
  "/tally-classes",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/classes" ? 0.9 : 0.7,
  }));
}
