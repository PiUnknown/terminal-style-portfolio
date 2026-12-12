import fs from "fs";
import http from "http";
import path from "path";
import { marked } from "marked";
import puppeteer from "puppeteer-core";
import {
  collectPosts,
  collectProjects,
  collectSeries,
  DIST_DIR,
  extractFaqPairs,
  OG_IMAGE_URL,
  SITE_NAME,
  SITE_URL,
  trimDescription,
} from "./scripts/blog-content.mjs";

const indexHtmlPath = path.join(DIST_DIR, "index.html");
if (!fs.existsSync(indexHtmlPath)) {
  console.error("No dist/index.html found. Make sure to run 'vite build' first.");
  process.exit(1);
}

const templateHtml = fs.readFileSync(indexHtmlPath, "utf8");

function escapeHtmlAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildJsonLdScripts(schemas) {
  return schemas
    .map(
      (schema) =>
        `  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2)
          .split("\n")
          .map((line) => `  ${line}`)
          .join("\n")}\n  </script>`
    )
    .join("\n");
}

/**
 * Updates title, meta description, canonical, Open Graph, Twitter, article:published_time,
 * and JSON-LD script blocks in the template HTML.
 */
function applyHeadMetadata(baseHtml, { title, description, canonicalUrl, ogType = "website", publishedTime, jsonLdSchemas }) {
  const safeTitle = escapeHtmlText(title);
  const safeTitleAttr = escapeHtmlAttr(title);
  const safeDescAttr = escapeHtmlAttr(trimDescription(description, 160));
  const safeUrl = escapeHtmlAttr(canonicalUrl);

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="title" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/?>/i,
    `<link rel="canonical" href="${safeUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:image:alt" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${safeTitleAttr}" />`
  );

  // Remove any previous article:published_time, then inject if present.
  html = html.replace(/\s*<meta\s+property="article:published_time"\s+content="[\s\S]*?"\s*\/?>/gi, "");
  if (publishedTime) {
    html = html.replace(
      /(<meta\s+property="og:type"[^>]*>)/i,
      `$1\n  <meta property="article:published_time" content="${escapeHtmlAttr(publishedTime)}" />`
    );
  }

  if (jsonLdSchemas && jsonLdSchemas.length > 0) {
    html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
    const scripts = buildJsonLdScripts(jsonLdSchemas);
    html = html.replace(/<\/head>/i, `\n${scripts}\n\n</head>`);
  }

  return html;
}

function injectPrerenderedRoot(html, innerHtml) {
  // Body prerendering is deliberately disabled: shipping the rendered markup
  // painted content that did not match the hero before the app mounted, which
  // flashed on every cold load. The head metadata above still comes from a
  // real render, so SEO tags are unaffected; the root stays empty until the
  // app paints, so nothing wrong can ever appear first.
  if (!innerHtml) return html;
  return html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<\/body>)/i,
    () => `<div id="root"></div>\n\n`
  );
}

function buildFallbackRootHtml(route) {
  if (route.post) {
    const bodyHtml = marked.parse(
      route.post.body.replace(/\{\{term:[a-z0-9-]+\|([^}]+)\}\}/g, "$1").replace(/\{\{term:([a-z0-9-]+)\}\}/g, "$1")
    );
    return `<main><h1>${escapeHtmlText(route.post.title)}</h1><p>${escapeHtmlText(route.post.date)} · ${escapeHtmlText(route.post.readTime)}</p><article>${bodyHtml}</article></main>`;
  }
  if (route.project) {
    return `<main><h1>${escapeHtmlText(route.project.name)}</h1><p>${escapeHtmlText(route.project.desc)}</p>${marked.parse(route.project.body)}</main>`;
  }
  if (route.routePath === "/") {
    return `<main><h1>Om Kumar Jha</h1><p>Engineering Intelligence into Software · B.Tech IT Student at GGSIPU</p><p>${escapeHtmlText(route.description)}</p><ul><li><a href="https://github.com/PiUnknown">github.com/PiUnknown</a></li><li><a href="/blog">Blog</a></li><li><a href="/projects">Projects</a></li><li><a href="/about">About</a></li></ul></main>`;
  }
  if (route.routePath === "/blog") {
    const items = posts.map((p) => `<li><a href="/blog/${escapeHtmlAttr(p.slug)}">${escapeHtmlText(p.title)}</a> — ${escapeHtmlText(p.excerpt)}</li>`).join("");
    return `<main><h1>${escapeHtmlText(route.title)}</h1><p>${escapeHtmlText(route.description)}</p><ul>${items}</ul></main>`;
  }
  if (route.routePath === "/projects") {
    const items = projects.map((p) => `<li><a href="/projects/${escapeHtmlAttr(p.name)}">${escapeHtmlText(p.name)}</a> — ${escapeHtmlText(p.desc)}</li>`).join("");
    return `<main><h1>${escapeHtmlText(route.title)}</h1><p>${escapeHtmlText(route.description)}</p><ul>${items}</ul></main>`;
  }
  return `<main><h1>${escapeHtmlText(route.title)}</h1><p>${escapeHtmlText(route.description)}</p></main>`;
}

const posts = collectPosts();
const seriesList = collectSeries(posts);
const projects = collectProjects();

const personAuthor = {
  "@type": "Person",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  sameAs: [
    "https://github.com/PiUnknown",
    "https://x.com/piunknown043",
    "https://www.linkedin.com/in/omkumarjha043/",
  ],
};

const routes = [
  {
    routePath: "/",
    outFile: path.join(DIST_DIR, "index.html"),
    title: "Om | Portfolio",
    description:
      "Om Kumar Jha is an AI/ML engineer and B.Tech IT student building LLM, ML and systems projects. Blog on LLM gateways, MCP and machine learning fundamentals.",
    canonicalUrl: `${SITE_URL}/`,
    ogType: "website",
    jsonLdSchemas: null, // Homepage already carries Person + WebSite schemas in index.html
  },
  {
    routePath: "/about",
    outFile: path.join(DIST_DIR, "about", "index.html"),
    title: "About — Om Kumar Jha | ML and LLM Engineer",
    description:
      "Background, B.Tech IT education at GGSIPU, and Data Science internship experience at the Indian Navy (WESEE) for Om Kumar Jha.",
    canonicalUrl: `${SITE_URL}/about`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About Om Kumar Jha",
        url: `${SITE_URL}/about`,
        mainEntity: personAuthor,
      },
    ],
  },
  {
    routePath: "/projects",
    outFile: path.join(DIST_DIR, "projects", "index.html"),
    title: "Projects — Om Kumar Jha | ML, LLM & Systems",
    description:
      "Featured machine learning, agentic LLM pipelines, local RAG, and systems engineering projects built by Om Kumar Jha.",
    canonicalUrl: `${SITE_URL}/projects`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Projects — Om Kumar Jha",
        url: `${SITE_URL}/projects`,
        author: personAuthor,
      },
    ],
  },
  {
    routePath: "/skills",
    outFile: path.join(DIST_DIR, "skills", "index.html"),
    title: "Skills & Roadmap — Om Kumar Jha",
    description:
      "Programming languages, ML and AI frameworks, LLM stack, infrastructure tools, and AI engineering roadmap of Om Kumar Jha.",
    canonicalUrl: `${SITE_URL}/skills`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Skills & Roadmap — Om Kumar Jha",
        url: `${SITE_URL}/skills`,
      },
    ],
  },
  {
    routePath: "/blog",
    outFile: path.join(DIST_DIR, "blog", "index.html"),
    title: "Blog — Om Kumar Jha | LLM Gateways, MCP & ML Fundamentals",
    description:
      "Technical guides and visual notes by Om Kumar Jha on LLM gateways, Model Context Protocol (MCP), and Machine Learning Fundamentals.",
    canonicalUrl: `${SITE_URL}/blog`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Om Kumar Jha — Technical Blog",
        url: `${SITE_URL}/blog`,
        author: personAuthor,
      },
    ],
  },
  {
    routePath: "/contact",
    outFile: path.join(DIST_DIR, "contact", "index.html"),
    title: "Contact — Om Kumar Jha",
    description:
      "Get in touch with Om Kumar Jha for remote AI and ML internships, LLM engineering collaborations, and technical discussions.",
    canonicalUrl: `${SITE_URL}/contact`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact — Om Kumar Jha",
        url: `${SITE_URL}/contact`,
      },
    ],
  },
];

// Series folder pages (/blog/<series>)
const postSlugSet = new Set(posts.map((p) => p.slug));
for (const folder of seriesList) {
  if (postSlugSet.has(folder.slug)) continue;
  routes.push({
    routePath: `/blog/${folder.slug}`,
    outFile: path.join(DIST_DIR, "blog", folder.slug, "index.html"),
    title: `${folder.name} — Om Kumar Jha`,
    description:
      folder.description || `${folder.count} posts in the ${folder.name} series by Om Kumar Jha.`,
    canonicalUrl: `${SITE_URL}/blog/${folder.slug}`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: folder.name,
        description:
          folder.description || `${folder.count} posts in the ${folder.name} series.`,
        url: `${SITE_URL}/blog/${folder.slug}`,
        author: personAuthor,
      },
    ],
  });
}

// Blog post pages (/blog/<slug>)
for (const post of posts) {
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const trimmedExcerpt = trimDescription(post.excerpt, 160);
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: trimmedExcerpt,
      datePublished: post.date,
      dateModified: post.date,
      author: personAuthor,
      publisher: personAuthor,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
      image: OG_IMAGE_URL,
      keywords: post.tags.join(", "),
    },
  ];

  const faqPairs = extractFaqPairs(post.body, 5);
  if (faqPairs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqPairs.map((pair) => ({
        "@type": "Question",
        name: pair.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: pair.answer,
        },
      })),
    });
  }

  routes.push({
    routePath: `/blog/${post.slug}`,
    outFile: path.join(DIST_DIR, "blog", post.slug, "index.html"),
    title: post.title,
    description: trimmedExcerpt,
    canonicalUrl,
    ogType: "article",
    publishedTime: post.date,
    jsonLdSchemas: schemas,
    post,
  });
}

// Project detail pages (/projects/<name>)
for (const project of projects) {
  routes.push({
    routePath: `/projects/${project.name}`,
    outFile: path.join(DIST_DIR, "projects", project.name, "index.html"),
    title: `${project.name} — Projects | Om Kumar Jha`,
    description: project.desc,
    canonicalUrl: `${SITE_URL}/projects/${project.name}`,
    ogType: "website",
    jsonLdSchemas: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: project.name,
        description: trimDescription(project.desc, 160),
        codeRepository: project.url || undefined,
        programmingLanguage: project.lang || undefined,
        author: personAuthor,
        url: `${SITE_URL}/projects/${project.name}`,
      },
    ],
    project,
  });
}

function findBrowserExecutable() {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

function startDistServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const rel = reqPath.replace(/^\/+/, "");
      let filePath = path.join(DIST_DIR, rel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory() || filePath === indexHtmlPath) {
        res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] });
        res.end(templateHtml);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function prerenderAll() {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    console.warn("! No Chrome/Chromium binary found — using pure-Node semantic HTML fallback for prerendering.");
    for (const route of routes) {
      let html = applyHeadMetadata(templateHtml, route);
      html = injectPrerenderedRoot(html, buildFallbackRootHtml(route));
      fs.mkdirSync(path.dirname(route.outFile), { recursive: true });
      fs.writeFileSync(route.outFile, html, "utf8");
      console.log(`✓ Generated SEO HTML (fallback) for ${route.routePath}`);
    }
    return;
  }

  const { server, port } = await startDistServer();
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith(`http://127.0.0.1:${port}`) || url.startsWith("data:") || url.startsWith("blob:")) {
        req.continue();
      } else {
        req.abort();
      }
    });
    await page.evaluateOnNewDocument(() => {
      window.__PRERENDER__ = true;
    });

    for (const route of routes) {
      await page.goto(`http://127.0.0.1:${port}${route.routePath}`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      await page.waitForFunction(
        () => {
          const root = document.getElementById("root");
          return root && root.querySelector("main") && !root.querySelector("#boot-loader-shell");
        },
        { timeout: 10000 }
      );
      // Small settle for Framer Motion initial frame / BlogMarkdown hydration
      await new Promise((r) => setTimeout(r, 120));

      const renderedRoot = await page.evaluate(() => {
        const root = document.getElementById("root");
        return root ? root.innerHTML : "";
      });

      let html = applyHeadMetadata(templateHtml, route);
      html = injectPrerenderedRoot(html, renderedRoot);
      fs.mkdirSync(path.dirname(route.outFile), { recursive: true });
      fs.writeFileSync(route.outFile, html, "utf8");
      console.log(`✓ Prerendered ${route.routePath}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

await prerenderAll();
console.log(`Postbuild complete: ${routes.length} routes prerendered with SEO & JSON-LD metadata.`);
