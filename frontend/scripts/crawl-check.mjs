#!/usr/bin/env node
/**
 * Crawls the public site from "/" and reports:
 *   - internal links that lead to an error or to the "page not found" screen,
 *   - pages missing a title, description, canonical link or share image,
 *   - pages that share a title or a description with another page.
 *
 * Usage: node scripts/crawl-check.mjs [base URL] (default http://localhost:3000)
 * Exits 1 if anything is found. Needs only Node 22 (no packages).
 */

const base = new URL(process.argv[2] ?? "http://localhost:3000");
const SKIP = [/^\/admin/, /^\/api/, /^\/_next/];
/** Filter and page variants of a list share its canonical page, so only a few are checked. */
const MAX_QUERY_VARIANTS = 40;
/** Next marks its not-found screen this way, even when the status is 200 (notFound() inside Suspense). */
const NOT_FOUND_MARK = `<meta name="next-error" content="not-found"`;

const queue = [{ path: "/", from: "(start)" }];
const seen = new Set(["/"]);
const pages = [];
const problems = [];
let queryVariants = 0;

const decode = (text) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const meta = (html, attr, name) =>
  html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1] ?? null;

function internalPath(href) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return null;
  let url;
  try {
    url = new URL(decode(href), base);
  } catch {
    return null;
  }
  if (url.origin !== base.origin) return null;
  if (SKIP.some((pattern) => pattern.test(url.pathname))) return null;
  return url.pathname + url.search;
}

while (queue.length > 0) {
  const { path, from } = queue.shift();
  let response;
  try {
    response = await fetch(new URL(path, base), { redirect: "follow" });
  } catch (error) {
    problems.push(`UNREACHABLE ${path} (linked from ${from}): ${error.message}`);
    continue;
  }

  const html = await response.text();
  if (!response.ok) {
    problems.push(`HTTP ${response.status} ${path} (linked from ${from})`);
    continue;
  }
  if (html.includes(NOT_FOUND_MARK)) {
    problems.push(`NOT FOUND ${path} (linked from ${from})`);
    continue;
  }

  const isVariant = path.includes("?");
  if (!isVariant) {
    const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
    const description = decode(meta(html, "name", "description") ?? "");
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? null;
    const image = meta(html, "property", "og:image");
    const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;

    if (!title) problems.push(`NO TITLE ${path}`);
    if (!description) problems.push(`NO DESCRIPTION ${path}`);
    if (!canonical) problems.push(`NO CANONICAL ${path}`);
    else if (new URL(canonical).pathname !== path) problems.push(`CANONICAL MISMATCH ${path} -> ${canonical}`);
    if (!image) problems.push(`NO SHARE IMAGE ${path}`);
    if (h1Count !== 1) problems.push(`H1 COUNT ${h1Count} ${path}`);
    pages.push({ path, title, description });
  }

  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) {
    const next = internalPath(href);
    if (!next || seen.has(next)) continue;
    if (next.includes("?")) {
      if (queryVariants >= MAX_QUERY_VARIANTS) continue;
      queryVariants++;
    }
    seen.add(next);
    queue.push({ path: next, from: path });
  }
}

for (const field of ["title", "description"]) {
  const groups = new Map();
  for (const page of pages) {
    if (!page[field]) continue;
    groups.set(page[field], [...(groups.get(page[field]) ?? []), page.path]);
  }
  for (const [value, paths] of groups) {
    if (paths.length > 1) problems.push(`SAME ${field.toUpperCase()} on ${paths.join(", ")}: "${value.slice(0, 80)}"`);
  }
}

console.log(`Checked ${pages.length} pages and ${queryVariants} filter/page links on ${base.origin}.`);
if (problems.length === 0) {
  console.log("No problems found.");
} else {
  console.log(`${problems.length} problem(s):`);
  for (const problem of problems) console.log(`  - ${problem}`);
  process.exitCode = 1;
}
