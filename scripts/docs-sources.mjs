#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const app = path.join(root, "examples", "docs");
const samplesDir = path.join(app, "samples");
const nativeDocsDir = path.join(root, "website", "src", "markdown", "native");

const sampleFiles = [];
for (const slug of fs.readdirSync(samplesDir).sort()) {
  const dir = path.join(samplesDir, slug);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir).sort()) {
    if (file.endsWith(".tsx")) {
      sampleFiles.push(path.join(dir, file));
    }
  }
}

const imports = [];
const entries = [];
const sources = {};

for (const samplePath of sampleFiles) {
  const slug = path.basename(path.dirname(samplePath));
  const stem = path.basename(samplePath, ".tsx");
  const key = stem === "default" ? slug : `${slug}--${stem}`;
  const symbol = `${slug}-${stem}`
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : ""))
    .join("");
  imports.push(`import ${symbol} from "./samples/${slug}/${stem}";`);
  entries.push(`  "${key}": ${symbol},`);
  sources[key] = fs.readFileSync(samplePath, "utf8");
}

const guides = [];
const used = new Set();

const docFiles = fs
  .readdirSync(nativeDocsDir)
  .filter((name) => name.endsWith(".mdx"))
  .sort();

for (const docName of docFiles) {
  const docPath = path.join(nativeDocsDir, docName);
  const slug = path.basename(docName, ".mdx");
  const text = fs.readFileSync(docPath, "utf8");

  const titleMatch = text.match(/^title:\s*(.+)$/m);
  const descMatch = text.match(/^description:\s*(.+)$/m);
  const usageMatch = text.match(/## Usage\n\n([\s\S]*?)\n\n```tsx\n([\s\S]*?)\n```/);
  if (!titleMatch || !descMatch || !usageMatch) {
    throw new Error(`Invalid frontmatter or Usage block in ${docPath}`);
  }

  const title = titleMatch[1].trim().replace(/^"|"$/g, "");
  const description = JSON.parse(descMatch[1]);
  const usage = usageMatch[1].replace(/`/g, "");
  const snippet = usageMatch[2];

  const variants = [];
  used.add(slug);
  const sampleRe = /<NativeSample component="([^"]+)" name="([^"]+)" title="([^"]+)" \/>/g;
  for (const match of text.matchAll(sampleRe)) {
    const [, component, name, heading] = match;
    if (component !== slug) {
      throw new Error(`${docPath}: example belongs to ${component}`);
    }
    const key = name === "default" ? slug : `${slug}--${name}`;
    used.add(key);
    variants.push({ key, title: heading });
  }

  guides.push({
    id: slug,
    title,
    description,
    usage,
    snippet,
    examples: variants,
  });
}

const sourceKeys = Object.keys(sources);
const unmatched = [
  ...sourceKeys.filter((k) => !used.has(k)),
  ...[...used].filter((k) => !Object.hasOwn(sources, k)),
].sort();

if (unmatched.length > 0) {
  throw new Error(`Unmatched examples: ${JSON.stringify(unmatched)}`);
}

const sourcesTarget = path.join(app, "sources.json");
const sourcesContent = `${JSON.stringify({ guides, code: sources })}\n`;
if (!fs.existsSync(sourcesTarget) || fs.readFileSync(sourcesTarget, "utf8") !== sourcesContent) {
  fs.writeFileSync(sourcesTarget, sourcesContent, "utf8");
}

const registryTarget = path.join(app, "sample-registry.ts");
const registryContent = [
  'import type { JSX } from "nsh";',
  ...imports,
  "",
  "export const samples: Record<string, () => JSX.Element> = {",
  ...entries,
  "};",
  "",
].join("\n");

if (!fs.existsSync(registryTarget) || fs.readFileSync(registryTarget, "utf8") !== registryContent) {
  fs.writeFileSync(registryTarget, registryContent, "utf8");
}
