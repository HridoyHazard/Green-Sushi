import type { MetadataRoute } from "next";
import { COLLECTION_POINTS } from "@/lib/constants";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const routes = [
  { path: "", priority: 1 },
  { path: "/menu", priority: 0.9 },
  { path: "/collection-points", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/sustainability", priority: 0.7 },
  { path: "/offers", priority: 0.7 },
  { path: "/gallery", priority: 0.6 },
  { path: "/testimonials", priority: 0.6 },
  { path: "/contact", priority: 0.6 },
  { path: "/faq", priority: 0.5 },
  { path: "/allergens", priority: 0.5 },
  { path: "/privacy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
  ...COLLECTION_POINTS.map((point) => ({
    path: `/collection-points/${point.id}`,
    priority: 0.6,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.path === "" || route.path === "/menu" ? "weekly" : "monthly",
    priority: route.priority,
  }));
}
