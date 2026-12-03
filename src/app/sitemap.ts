import type { MetadataRoute } from "next";
import { navigation, siteUrl } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }, ...navigation.map((item) => ({ url: siteUrl + item.href })), { url: siteUrl + "/blog/why-cloud-systems-separate-control-plane-and-data-plane", lastModified: new Date("2026-11-27") }, { url: siteUrl + "/blog/how-tool-calling-works", lastModified: new Date("2026-12-02") }, { url: siteUrl + "/blog/what-it-takes-to-replicate-sqlite", lastModified: new Date("2026-12-02") }, { url: siteUrl + "/blog/what-a-file-system-trace-can-tell-you", lastModified: new Date("2026-12-02") }, { url: siteUrl + "/blog/how-routers-learn-paths-from-their-neighbors", lastModified: new Date("2026-12-02") }, { url: siteUrl + "/blog/how-a-dns-resolver-knows-which-answer-to-trust", lastModified: new Date("2026-12-03") }];
}
