#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { scanTsxSource } from "./tsx-scanner.mjs";

const DEFAULT_IGNORES = new Set(["node_modules", ".git", ".nsh", ".next", "out", "dist", "target"]);
const TSX_EXTENSIONS = new Set([".tsx", ".jsx"]);

function collectFiles(targets, ignores) {
  const files = [];
  function walk(targetPath) {
    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      const base = path.basename(targetPath);
      if (ignores.has(base)) return;
      for (const entry of fs.readdirSync(targetPath).sort()) {
        walk(path.join(targetPath, entry));
      }
    } else if (stat.isFile() && TSX_EXTENSIONS.has(path.extname(targetPath))) {
      files.push(targetPath);
    }
  }
  for (const target of targets) {
    walk(target);
  }
  return files;
}

export function runCli(argv = process.argv.slice(2)) {
  const args = [];
  const ignores = new Set(DEFAULT_IGNORES);
  let jsonOutput = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") {
      jsonOutput = true;
    } else if (arg === "--ignore" && i + 1 < argv.length) {
      ignores.add(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node lint/cli.mjs <paths...> [--json] [--ignore <dir>]");
      return 0;
    } else {
      args.push(arg);
    }
  }

  const targets = args.length > 0 ? args : ["."];
  const files = collectFiles(targets, ignores);
  const allFindings = [];

  for (const file of files) {
    const source = fs.readFileSync(file, "utf-8");
    const findings = scanTsxSource(source);
    for (const f of findings) {
      allFindings.push({ file, ...f });
    }
  }

  if (jsonOutput) {
    console.log(JSON.stringify({ filesChecked: files.length, diagnostics: allFindings }, null, 2));
  } else {
    for (const d of allFindings) {
      console.error(`${d.file}:${d.line}:${d.column}  error  ${d.message}  ${d.ruleId}`);
    }
    if (allFindings.length > 0) {
      console.error(`\nFound ${allFindings.length} error(s) across ${files.length} file(s).`);
    } else {
      console.log(`Checked ${files.length} file(s) with 0 errors.`);
    }
  }

  return allFindings.length > 0 ? 1 : 0;
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  process.exitCode = runCli();
}
