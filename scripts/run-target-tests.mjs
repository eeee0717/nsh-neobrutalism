#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { withLlvmEnv } from "./llvm-env.mjs";

const target = process.argv[2];
if (target !== "macos" && target !== "web") {
  console.error("Usage: node scripts/run-target-tests.mjs <macos|web>");
  process.exit(1);
}

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const app = path.join(root, "examples", "docs");
const fixturesDir = path.join(app, "tests", "fixtures");
const shotsBase = path.join(app, ".test-shots", target);

for (const file of fs.readdirSync(fixturesDir)) {
  if (file.endsWith(".tsx")) {
    fs.mkdirSync(path.join(shotsBase, path.basename(file, ".tsx")), { recursive: true });
  }
}

const env = {
  ...(target === "web" ? withLlvmEnv() : process.env),
  NSH_TEST_TARGET: target,
};

execFileSync("nsh", ["test", "--target", target], {
  cwd: app,
  env,
  stdio: "inherit",
});
