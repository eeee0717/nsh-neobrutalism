#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { withLlvmEnv } from "./llvm-env.mjs";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const app = path.join(root, "examples", "docs");
const destination = path.join(root, "website", "public", "native");
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-docs-previews-"));

try {
  execFileSync("nsh", ["package", "--target", "web", "-o", tempDir], {
    cwd: app,
    env: withLlvmEnv(),
    stdio: "inherit",
  });

  const subdirs = fs
    .readdirSync(tempDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(tempDir, entry.name, "index.html")));

  if (subdirs.length !== 1) {
    throw new Error(`Expected 1 packaged NSH web directory in ${tempDir}, found ${subdirs.length}`);
  }

  const packagedDir = path.join(tempDir, subdirs[0].name);
  const indexHtml = fs.readFileSync(path.join(packagedDir, "index.html"), "utf8");
  const manifest = indexHtml.match(/<script type="application\/json" id="nsh-app">([\s\S]*?)<\/script>/);
  if (!manifest) {
    throw new Error("The NSH web package did not include an app manifest");
  }

  fs.writeFileSync(
    path.join(packagedDir, "preview.json"),
    `${JSON.stringify(JSON.parse(manifest[1]))}\n`,
    "utf8",
  );

  fs.rmSync(destination, { recursive: true, force: true });
  fs.cpSync(packagedDir, destination, { recursive: true });
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
