#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const app = path.join(root, "examples", "docs");
const markdown = path.join(root, "website", "src", "markdown");
const nativeGuides = fs
  .readdirSync(path.join(markdown, "native"))
  .filter((name) => name.endsWith(".mdx"))
  .sort()
  .map((name) => path.join(markdown, "native", name));

const guides = [...nativeGuides, path.join(markdown, "docs", "installation.mdx")];
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-docs-check-"));

try {
  for (const guide of guides) {
    const content = fs.readFileSync(guide, "utf8");
    const blocks = [...content.matchAll(/^```tsx\n([\s\S]*?)^```$/gm)].map((m) => m[1]);
    if (blocks.length === 0) {
      throw new Error(`Missing TSX example in ${guide}`);
    }
    const stem = path.basename(guide, ".mdx");
    blocks.forEach((block, index) => {
      fs.writeFileSync(path.join(tempDir, `${stem}-${index + 1}.tsx`), block, "utf8");
    });
  }

  const configPath = path.join(tempDir, "tsconfig.json");
  fs.writeFileSync(
    configPath,
    JSON.stringify({
      extends: path.join(app, "tsconfig.json"),
      include: ["*.tsx"],
    }),
    "utf8",
  );

  execFileSync("nsh", ["check", app, "--", "-p", configPath], { stdio: "inherit" });
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
