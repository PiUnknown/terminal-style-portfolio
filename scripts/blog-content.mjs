import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, "..");
export const DIST_DIR = path.join(ROOT_DIR, "dist");
export const PUBLIC_DIR = path.join(ROOT_DIR, "public");
export const BLOG_DIR = path.join(ROOT_DIR, "src", "content", "blog");
export const PROJECTS_DIR = path.join(ROOT_DIR, "src", "content", "projects");

export const SITE_URL = "https://www.omkumarjha.me";
export const SITE_NAME = "Om Kumar Jha";
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseFrontmatter(content) {
  const fm = {};
  const fenceEnd = content.indexOf("\n---", 4);
  if (content.startsWith("---") && fenceEnd !== -1) {
    const fmText = content.slice(4, fenceEnd);
    fmText.split(/\r?\n/).forEach((line) => {
      const colon = line.indexOf(":");
      if (colon !== -1) {
        const key = line.slice(0, colon).trim().replace(/^["']|["']$/g, "");
        const val = line.slice(colon + 1).trim().replace(/^["']|["']$/g, "");
        fm[key] = val;
      }
    });
  }
  const body = fenceEnd !== -1 ? content.slice(fenceEnd + 5).trim() : content.trim();
  return { fm, body };
}

export function isPublished(fm) {
  if (fm.published !== undefined) {
    const pubVal = String(fm.published).toLowerCase().trim();
    return pubVal === "true" || pubVal === "yes" || pubVal === "1";
  }
  if (fm.draft !== undefined) {
    const draftVal = String(fm.draft).toLowerCase().trim();
    return !(draftVal === "true" || draftVal === "yes" || draftVal === "1");
  }
  return true;
}

function walkMarkdownFiles(dir, rel = "") {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(path.join(dir, entry.name), relPath));
      continue;
    }
    if (!entry.name.endsWith(".md")) continue;
    if (entry.name.startsWith("_") || entry.name.includes("template")) continue;
    out.push(relPath);
  }
  return out;
}

export function collectPosts() {
  const relFiles = walkMarkdownFiles(BLOG_DIR);
  const posts = [];
  for (const relPath of relFiles) {
    const absPath = path.join(BLOG_DIR, relPath);
    const raw = fs.readFileSync(absPath, "utf8");
    const { fm, body } = parseFrontmatter(raw);
    if (!isPublished(fm)) continue;

    const slug = path.basename(relPath, ".md");
    const parts = relPath.split("/");
    const dirSeries = parts.length > 1 ? parts[0] : null;
    const mtime = fs.statSync(absPath).mtime.toISOString().slice(0, 10);
    const date = (fm.date || "").trim() || mtime;
    const tags = fm.tags
      ? fm.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    posts.push({
      slug,
      relPath,
      absPath,
      title: fm.title || slug,
      date,
      tags,
      readTime: fm.readTime || "",
      excerpt: fm.excerpt || fm.title || "",
      series: dirSeries || (fm.series && fm.series.trim()) || null,
      order: fm.order ? Number.parseInt(fm.order, 10) : 999,
      body,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date));
  return posts;
}

export function collectSeries(posts) {
  const seriesPath = path.join(BLOG_DIR, "_series.json");
  const manifestMap = new Map();
  if (fs.existsSync(seriesPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(seriesPath, "utf8"));
      for (const entry of Array.isArray(parsed) ? parsed : [parsed]) {
        if (entry && typeof entry.name === "string" && entry.name.trim()) {
          const key = entry.slug?.trim() ? slugify(entry.slug) : slugify(entry.name);
          if (key) manifestMap.set(key, entry);
        }
      }
    } catch {
      // Ignore malformed manifest
    }
  }

  const folders = new Map();
  for (const post of posts) {
    if (!post.series) continue;
    const slug = slugify(post.series);
    if (!slug) continue;
    const meta = manifestMap.get(slug);
    const entry = folders.get(slug) || {
      slug,
      name: meta?.name || post.series,
      description: meta?.description || "",
      count: 0,
      latest: "",
    };
    entry.count += 1;
    if (post.date > entry.latest) entry.latest = post.date;
    folders.set(slug, entry);
  }
  return [...folders.values()];
}

export function collectProjects() {
  const relFiles = walkMarkdownFiles(PROJECTS_DIR);
  const projects = [];
  for (const relPath of relFiles) {
    const absPath = path.join(PROJECTS_DIR, relPath);
    const raw = fs.readFileSync(absPath, "utf8");
    const { fm, body } = parseFrontmatter(raw);
    const name = fm.name || path.basename(relPath, ".md");
    projects.push({
      name,
      lang: fm.lang || "",
      desc: fm.desc || "",
      status: fm.status || "active",
      url: fm.url || "",
      liveUrl: fm.live_url || fm.liveUrl || "",
      body,
    });
  }
  return projects;
}

/**
 * Trim meta descriptions to at most 160 characters on a word boundary.
 */
export function trimDescription(text, maxLen = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > 110 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:\s-]+$/, "")}…`;
}

/**
 * Strip markdown formatting, code fences, and {{term:...}} shortcodes into plain text.
 */
export function stripMarkdown(text) {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<div\s+data-blog-animation="[^"]+">\s*<img[^>]*alt="([^"]*)"[^>]*>\s*<\/div>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{\{term:[a-z0-9-]+\|([^}]+)\}\}/g, "$1")
    .replace(/\{\{term:([a-z0-9-]+)\}\}/g, (_, id) => id.replace(/-/g, " "))
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^>\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extract up to `limit` question-style heading + first-paragraph pairs for FAQPage JSON-LD.
 */
export function extractFaqPairs(body, limit = 5) {
  const lines = body.split(/\r?\n/);
  const pairs = [];
  for (let i = 0; i < lines.length && pairs.length < limit; i++) {
    const hMatch = lines[i].match(/^#{2,3}\s+(.+\?)\s*$/);
    if (!hMatch) continue;
    const question = stripMarkdown(hMatch[1]);
    if (!question || question.toLowerCase().includes("until the next one")) continue;

    // Collect the first answer block (paragraph or short bullet summary) following the heading.
    const answerLines = [];
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === "") j++;
    while (j < lines.length) {
      const next = lines[j];
      if (next.trim() === "" || /^#{1,6}\s/.test(next) || /^```/.test(next) || /^<div\b/.test(next) || /^Figure:\s/.test(next)) {
        break;
      }
      answerLines.push(next.replace(/^[-*]\s+/, ""));
      j++;
    }
    const answer = stripMarkdown(answerLines.join(" "));
    if (answer.length >= 25) {
      pairs.push({ question, answer });
    }
  }
  return pairs;
}

export function writeDistAndPublic(filename, content) {
  if (!fs.existsSync(DIST_DIR)) fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, filename), content, "utf8");
  if (fs.existsSync(PUBLIC_DIR)) {
    fs.writeFileSync(path.join(PUBLIC_DIR, filename), content, "utf8");
  }
}
