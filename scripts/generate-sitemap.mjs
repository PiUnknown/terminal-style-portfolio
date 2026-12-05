import fs from "fs";
import { collectPosts, collectSeries, SITE_URL, writeDistAndPublic } from "./blog-content.mjs";

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const posts = collectPosts();
const series = collectSeries(posts);
const latestDate = posts[0]?.date || new Date().toISOString().slice(0, 10);

const entries = [
  { loc: `${SITE_URL}/`, lastmod: latestDate, priority: "1.0" },
  { loc: `${SITE_URL}/about`, lastmod: latestDate, priority: "0.8" },
  { loc: `${SITE_URL}/projects`, lastmod: latestDate, priority: "0.9" },
  { loc: `${SITE_URL}/skills`, lastmod: latestDate, priority: "0.7" },
  { loc: `${SITE_URL}/blog`, lastmod: latestDate, priority: "0.9" },
  { loc: `${SITE_URL}/contact`, lastmod: latestDate, priority: "0.6" },
  ...series.map((folder) => ({
    loc: `${SITE_URL}/blog/${folder.slug}`,
    lastmod: folder.latest || latestDate,
    priority: "0.8",
  })),
  ...posts.map((post) => ({
    loc: `${SITE_URL}/blog/${post.slug}`,
    lastmod: post.date,
    priority: "0.8",
  })),
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
  ),
  "</urlset>",
  "",
].join("\n");

writeDistAndPublic("sitemap.xml", xml);
console.log(`✓ Generated sitemap.xml with ${entries.length} URLs`);
