#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { classifyComponentClass } from "../lint/class-classifier.mjs";
import { scanTsxSource } from "../lint/tsx-scanner.mjs";
import { cn } from "../src/cn.ts";
import { defaultCompareValues } from "../src/internal/datatable-logic.ts";
import { createNeobrutalismTheme, getPalette } from "../src/theme-config.ts";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

function collectTsx(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsx(full, out);
    else if (full.endsWith(".tsx")) out.push(fs.readFileSync(full, "utf8"));
  }
  return out;
}

const repoTsx = [
  ...collectTsx(path.join(root, "src", "components")),
  ...collectTsx(path.join(root, "examples", "docs", "samples")),
];

function makeSyntheticTsx(targetBytes) {
  const unit = `  <Card class="w-full p-4 bg-red-500 shadow-md rounded-lg"><Button class="mt-2" onPress={() => {}}><Icon /></Button></Card>\n`;
  const repeats = Math.max(1, Math.ceil(targetBytes / unit.length));
  return [
    'import { Button, Card } from "nsh-neobrutalism";',
    'import { Icon } from "nsh-icon";',
    "export function Synthetic() {",
    "  return (",
    "    <View>",
    unit.repeat(repeats),
    "    </View>",
    "  );",
    "}",
  ].join("\n");
}

const syn10k = makeSyntheticTsx(10_000);
const syn50k = makeSyntheticTsx(50_000);
const syn100k = makeSyntheticTsx(100_000);
const syn200k = makeSyntheticTsx(200_000);
const syn500k = makeSyntheticTsx(500_000);

// Warm up JIT
for (let i = 0; i < 5; i++) {
  scanTsxSource(syn10k);
  classifyComponentClass("px-4");
  cn("flex", ["p-4", { "bg-primary": true }]);
  createNeobrutalismTheme(getPalette("monochromatic", "blue"));
}

function measure(label, fn) {
  const t0 = performance.now();
  const res = fn();
  const ms = performance.now() - t0;
  console.log(`${label}: ${ms.toFixed(2)} ms`, res !== undefined ? `(${res})` : "");
  return ms;
}

const ms10k = measure("lint O(N) sticky scanner 10KB", () => scanTsxSource(syn10k).length);
const ms50k = measure("lint O(N) sticky scanner 50KB", () => scanTsxSource(syn50k).length);
const ms100k = measure("lint O(N) sticky scanner 100KB", () => scanTsxSource(syn100k).length);
const ms200k = measure("lint O(N) sticky scanner 200KB", () => scanTsxSource(syn200k).length);
const ms500k = measure("lint O(N) sticky scanner 500KB", () => scanTsxSource(syn500k).length);
measure(`lint repo (${repoTsx.length} files x 10)`, () => {
  let count = 0;
  for (let iter = 0; iter < 10; iter++) {
    for (const s of repoTsx) count += scanTsxSource(s).length;
  }
  return count;
});
console.log(
  `  -> lint 10KB->500KB scaling: ${(ms500k / Math.max(ms10k, 0.01)).toFixed(1)}x time for 50x bytes`,
);

measure("cn (200k calls)", () => {
  let len = 0;
  for (let i = 0; i < 200_000; i++) {
    len += cn(
      "flex items-center justify-center rounded-base border-2 border-border",
      i % 2 === 0 && "bg-primary text-primary-foreground shadow-shadow",
      ["px-4 py-2", { "opacity-50": i % 3 === 0, "w-full": i % 5 === 0 }],
      undefined,
      null,
    ).length;
  }
  return len;
});

measure("getPalette + createNeobrutalismTheme (50k calls)", () => {
  let count = 0;
  for (let i = 0; i < 50_000; i++) {
    const p = getPalette(i % 2 === 0 ? "monochromatic" : "duotone", "blue");
    if (createNeobrutalismTheme(p).cssVars.light.main) count++;
  }
  return count;
});

// Pure DataTable hot-path comparisons (pre-optimization linear patterns vs current O(1)/Schwartzian)
const keys10k = Array.from({ length: 10_000 }, (_, i) => `row-${i}`);
const msSelBase = measure("DataTable selection Array.includes baseline (10k x 10k)", () => {
  let hits = 0;
  for (let i = 0; i < 10_000; i++) {
    if (keys10k.includes(`row-${i}`)) hits++;
  }
  return hits;
});
const msSelSet = measure("DataTable selection Set.has (10k x 10k)", () => {
  const set = new Set(keys10k);
  let hits = 0;
  for (let i = 0; i < 10_000; i++) {
    if (set.has(`row-${i}`)) hits++;
  }
  return hits;
});
console.log(`  -> DataTable selection speedup: ${(msSelBase / Math.max(msSelSet, 0.01)).toFixed(1)}x`);

const rows10k = Array.from({ length: 10_000 }, (_, i) => ({
  id: `id-${9999 - i}`,
  score: (i * 7919) % 10_000,
}));
const msIdxBase = measure("DataTable primitive row indexOf baseline (10k x 10k)", () => {
  let sum = 0;
  for (let i = 0; i < 10_000; i++) {
    sum += keys10k.indexOf(keys10k[i]);
  }
  return sum;
});
const msIdxMap = measure("DataTable Map.get row lookup (10k x 10k)", () => {
  const map = new Map();
  for (let i = 0; i < keys10k.length; i++) map.set(keys10k[i], i);
  let sum = 0;
  for (let i = 0; i < 10_000; i++) {
    sum += map.get(keys10k[i]) ?? -1;
  }
  return sum;
});
console.log(`  -> DataTable row index lookup speedup: ${(msIdxBase / Math.max(msIdxMap, 0.01)).toFixed(1)}x`);

const msSort = measure("DataTable Schwartzian sort with defaultCompareValues (10k rows)", () => {
  const decorated = rows10k.map((row, index) => ({ row, index, val: row.score }));
  decorated.sort((a, b) => defaultCompareValues(a.val, b.val) || a.index - b.index);
  return decorated[0].row.score;
});
