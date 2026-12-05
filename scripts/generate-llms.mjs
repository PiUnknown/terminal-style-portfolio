import { collectPosts, collectProjects, collectSeries, SITE_URL, stripMarkdown, writeDistAndPublic } from "./blog-content.mjs";

const posts = collectPosts();
const series = collectSeries(posts);
const projects = collectProjects();

const llmsLines = [
  "# Om Kumar Jha",
  "",
  "> Portfolio and technical blog of Om Kumar Jha, a B.Tech IT student at GGSIPU building machine learning, agentic LLM pipelines, and systems projects.",
  "",
  "## Pages",
  "",
  `- [Home](${SITE_URL}/): Overview, status, and quick links`,
  `- [About](${SITE_URL}/about): Background, education at GGSIPU, and Data Science internship at Indian Navy (WESEE)`,
  `- [Projects](${SITE_URL}/projects): Featured ML, LLM, and systems projects (${projects.map((p) => p.name).join(", ")})`,
  `- [Skills](${SITE_URL}/skills): Programming languages, ML/AI frameworks, LLM stack, and roadmap`,
  `- [Blog](${SITE_URL}/blog): Technical guides and the ML Fundamentals series`,
  `- [Contact](${SITE_URL}/contact): Direct channels and contact form`,
  ...series.map(
    (s) => `- [${s.name} Series](${SITE_URL}/blog/${s.slug}): ${s.description || `${s.count} posts`}`
  ),
  "",
  "## Blog",
  "",
  ...posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`),
  "",
];

writeDistAndPublic("llms.txt", llmsLines.join("\n"));

const fullLines = [
  "# Om Kumar Jha — Full Blog Archive",
  "",
  `> Complete plain-text archive of all published articles on ${SITE_URL}.`,
  "",
  ...posts.flatMap((p) => [
    `## ${p.title}`,
    "",
    `- URL: ${SITE_URL}/blog/${p.slug}`,
    `- Date: ${p.date}`,
    `- Tags: ${p.tags.join(", ")}`,
    `- Summary: ${p.excerpt}`,
    "",
    stripMarkdown(
      p.body
        .replace(/^Run:\s+/gm, "Command: ")
        .replace(/^Figure:\s+([a-z0-9-]+)$/gm, "Diagram: $1")
    ),
    "",
    "---",
    "",
  ]),
];

writeDistAndPublic("llms-full.txt", fullLines.join("\n"));
console.log(`✓ Generated llms.txt and llms-full.txt (${posts.length} posts)`);
