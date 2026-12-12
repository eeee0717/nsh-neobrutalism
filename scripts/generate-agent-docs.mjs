#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const BASE_URL = "https://eeee0717.github.io/nsh-neobrutalism";
const SKILL_REVISION = 1;

const WRAPPED_BASE_COMPONENTS = [
  "Accordion",
  "AccordionHeader",
  "AccordionItem",
  "AccordionPanel",
  "AccordionTrigger",
  "Alert",
  "Avatar",
  "AvatarGroup",
  "Badge",
  "Button",
  "Calendar",
  "Card",
  "Carousel",
  "CarouselContent",
  "CarouselItem",
  "CarouselNext",
  "CarouselPagination",
  "CarouselPaginationItem",
  "CarouselPrevious",
  "Checkbox",
  "Collapsible",
  "Combobox",
  "Command",
  "ContextMenu",
  "DataTable",
  "Dialog",
  "HoverCard",
  "Input",
  "Label",
  "Menu",
  "MenuItem",
  "MenuSeparator",
  "OtpInput",
  "Pagination",
  "Popover",
  "Progress",
  "Radio",
  "RadioGroup",
  "ResizablePanel",
  "ResizablePanelGroup",
  "ScrollArea",
  "Scrollbar",
  "Select",
  "Sheet",
  "Slider",
  "Spinner",
  "Submenu",
  "Switch",
  "Tab",
  "Table",
  "TableBody",
  "TableCaption",
  "TableCell",
  "TableFooter",
  "TableHead",
  "TableHeader",
  "TableRow",
  "Tabs",
  "Toast",
  "ToastManager",
  "ToastStack",
  "Toggle",
  "ToggleGroup",
  "Tooltip",
].sort();

const LIST_CONTAINERS = [
  "BreadcrumbList",
  "ButtonGroup",
  "ContextMenu",
  "ContextMenuGroup",
  "ContextMenuRadioGroup",
  "ContextMenuSubContent",
  "DropdownMenu",
  "DropdownMenuGroup",
  "DropdownMenuRadioGroup",
  "DropdownMenuSubContent",
  "FieldGroup",
  "InputGroup",
  "ItemGroup",
  "KbdGroup",
  "RadioGroup",
  "SidebarGroupContent",
  "SidebarMenu",
  "SidebarMenuSub",
  "TabsList",
  "ToggleGroup",
].sort();

const CLOSE_WRAPPERS = [
  "AlertDialogCancel",
  "DialogClose",
  "DrawerClose",
  "SheetClose",
].sort();

function stripFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx !== -1) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^"|"$/g, "");
      meta[key] = val;
    }
  }
  return { meta, body: match[2].trimStart() };
}

function renderDoDontMarkdown(block) {
  const prop = (name) => {
    const re = new RegExp(`${name}=(?:"([^"]*)"|\\{'([\\s\\S]*?)'\\}|\\{\`([\\s\\S]*?)\`\\}\\s*)`);
    const m = block.match(re);
    if (!m) return "";
    const raw = m[1] ?? m[2] ?? m[3] ?? "";
    return raw.replace(/\\n/g, " ").replace(/\s+/g, " ").trim();
  };
  return [
    `- **Do — ${prop("doTitle")}**: \`${prop("doCode")}\` — ${prop("doNote")}`,
    `- **Don't — ${prop("dontTitle")}**: \`${prop("dontCode")}\` — ${prop("dontNote")}`,
  ].join("\n");
}

function cleanMdxBody(body) {
  return body
    .replace(/<Link\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/Link>/g, `[$2](${BASE_URL}$1)`)
    .replace(/<[A-Z][A-Za-z]+Playground[^>]*\/>/g, "")
    .replace(/<DoDont[\s\S]*?\/>/g, renderDoDontMarkdown)
    .replace(/\n?#{2,3}\s+[^\n]+\n+<NativeSample[^\n]+\/>\n?/g, "\n")
    .replace(/<NativeSample[^\n]+\/>/g, "")
    .replace(/\n?## Examples\s*(?=\n|$)/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractTypesAndProps(componentSrc) {
  const typeAliases = {};
  for (const match of componentSrc.matchAll(/export\s+type\s+([A-Z]\w*)\s*=\s*([^;]+);/g)) {
    const name = match[1];
    const rhs = match[2].replace(/\s+/g, " ").trim().replace(/^\|\s*/, "");
    if (rhs.length <= 140) typeAliases[name] = rhs;
  }

  const propInterfaces = {};
  for (const match of componentSrc.matchAll(/export\s+interface\s+([A-Z]\w*Props)\b[^{]*\{([^}]*)\}/g)) {
    const ifaceName = match[1];
    const fields = [];
    for (const rawLine of match[2].split("\n")) {
      const line = rawLine.trim();
      if (!line || line.startsWith("//") || line.startsWith("/*") || line.startsWith("*")) continue;
      const fieldMatch = line.match(/^(\w+\??)\s*:\s*(.+?);?$/);
      if (fieldMatch) {
        const fname = fieldMatch[1];
        let ftype = fieldMatch[2].replace(/\s+/g, " ").trim().replace(/;$/, "");
        if (typeAliases[ftype] && typeAliases[ftype].includes("|")) {
          ftype = `${ftype} (${typeAliases[ftype]})`;
        }
        fields.push([fname, ftype]);
      }
    }
    if (fields.length > 0) propInterfaces[ifaceName] = fields;
  }
  return { typeAliases, propInterfaces };
}

function parseComponentMetadata(exportsMap) {
  const metadata = {};
  for (const [spec, relPath] of Object.entries(exportsMap).sort(([a], [b]) => a.localeCompare(b))) {
    if (!spec.startsWith("nsh-neobrutalism/") || !relPath.startsWith("src/components/")) continue;
    const slug = spec.split("/", 2)[1];
    const src = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    const { propInterfaces } = extractTypesAndProps(src);

    const seen = new Set();
    const components = [];
    for (const match of src.matchAll(/export\s+(?:function|const)\s+([A-Z]\w*)/g)) {
      const sym = match[1];
      if (!seen.has(sym)) {
        seen.add(sym);
        components.push(sym);
      }
    }

    metadata[slug] = {
      slug,
      importPath: spec,
      sourcePath: relPath,
      components,
      propInterfaces,
    };
  }
  return metadata;
}

function writeText(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, `${content.trimEnd()}\n`, "utf8");
}

function syncLintMetadata(componentMeta) {
  const entries = {};
  for (const slug of Object.keys(componentMeta).sort()) {
    const info = componentMeta[slug];
    for (const comp of info.components) {
      const fields = info.propInterfaces[`${comp}Props`] || [];
      const propNames = fields
        .map(([fname]) => fname.replace(/\?$/, ""))
        .filter((name) => !["class", "className", "style", "children", "ref"].includes(name));
      entries[comp] = {
        module: info.importPath,
        slug,
        props: propNames,
      };
    }
  }

  const compactEntries = Object.entries(entries).map(
    ([comp, val]) => `  ${JSON.stringify(comp)}: ${JSON.stringify(val)},`,
  );

  const lines = [
    "// Auto-generated by scripts/generate-agent-docs.mjs --sync-lint-metadata. Do not edit manually.",
    "",
    "export const COMPONENT_EXPORTS = {",
    ...compactEntries,
    "};",
    "",
    "export const NEOBRUTALISM_COMPONENT_NAMES = new Set(Object.keys(COMPONENT_EXPORTS));",
    "",
    `export const WRAPPED_BASE_COMPONENTS = new Set(${JSON.stringify(WRAPPED_BASE_COMPONENTS)});`,
    "",
    `export const LIST_CONTAINERS = new Set(${JSON.stringify(LIST_CONTAINERS)});`,
    "",
    `export const CLOSE_WRAPPERS = new Set(${JSON.stringify(CLOSE_WRAPPERS)});`,
    "",
  ];
  writeText(path.join(ROOT, "lint", "component-metadata.mjs"), lines.join("\n"));
}

function buildFoundationsBundle(version) {
  const order = [
    "color",
    "borders-and-shadows",
    "typography-and-radius",
    "spacing-and-layout",
    "interaction-and-motion",
    "icons",
    "accessibility",
  ];
  const sections = [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. Index: ${BASE_URL}/agents/index.md`,
    "",
    "# Foundations",
    "",
    "Prescriptive design and Native Shell (NSH) platform rules for building cross-platform interfaces with `nsh-neobrutalism`.",
  ];
  const toc = [];
  const foundationsDir = path.join(ROOT, "website", "src", "markdown", "docs", "foundations");
  for (const slug of order) {
    const { meta, body } = stripFrontmatter(fs.readFileSync(path.join(foundationsDir, `${slug}.mdx`), "utf8"));
    const title = meta.title || slug;
    const desc = meta.description || "";
    toc.push([slug, title, desc]);
    sections.push("", `## ${title}`, "", cleanMdxBody(body));
  }
  return { foundationsMd: sections.join("\n"), toc };
}

function buildTokensDoc(version) {
  return [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. Index: ${BASE_URL}/agents/index.md`,
    "",
    "# Tokens & Styling Contract",
    "",
    "Use this reference when styling your own `<View>` and `<Text>` wrappers around `nsh-neobrutalism` components.",
    "",
    "## Zero-warning built-in NSH slots (default)",
    "",
    "Always call `applyPalette()` (or `applyTheme()`) before `mount()`. Components map internally to built-in NSH slots so apps compile with zero `nsh.json` edits:",
    "",
    "| Utility | Semantic Role |",
    "| --- | --- |",
    "| `bg-background` | Page canvas |",
    "| `bg-secondary` / `bg-card` | Cards, panels, and inputs (stepped above canvas) |",
    "| `bg-primary` | Primary buttons, active navigation, brand fills |",
    "| `text-foreground` | Primary copy on canvas and cards |",
    "| `text-primary-foreground` | Text and icons on `primary` fills |",
    "| `text-muted-foreground` | Metadata, hints, descriptions |",
    "| `border-border` | `2px` component borders and hard shadow color (`var(--border)`) |",
    "| `ring-ring` | Focus ring outline |",
    "| `bg-destructive` / `text-destructive-foreground` | Destructive actions and errors |",
    "| `rounded-(--radius)` | Single source of truth corner radius (default `5px`) |",
    "| `shadow-[4px_4px_0_0_var(--border)]` | Zero-blur Neobrutalism offset shadow |",
    "",
    "## Opt-in alias tokens (when `theme.json` is added to `nsh.json`)",
    "",
    "`bg-main`, `bg-secondary-background`, `text-main-foreground`, `bg-overlay`, `rounded-(--radius-base)`, `chart-1`–`chart-5`, `chart-active-dot`.",
    "",
    "## Disallowed raw Tailwind utilities",
    "",
    "- **Raw color palettes**: `bg-gray-100`, `text-slate-700`, `border-blue-500`, etc. (breaks `applyPalette()`).",
    "- **Blurred elevation**: `shadow-2xs`, `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`.",
    "- **Off-system radii**: `rounded-xs`, `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`.",
    "",
    "## Layout-only classes allowed on components",
    "",
    "Pass only sizing (`w-*`, `min-w-*`, `max-w-*`, `h-*`, `size-*`), outer margins (`m-*`, `mt-*`, `mx-*`, `ms-*`), positioning (`relative`, `absolute`, `inset-*`, `z-*`), and flex/grid placement (`flex-1`, `self-*`, `col-span-*`, `row-[1_/_3]`) in component `class` props.",
  ].join("\n");
}

function buildSetupDoc(version) {
  const { meta: installMeta, body: installBody } = stripFrontmatter(
    fs.readFileSync(path.join(ROOT, "website", "src", "markdown", "docs", "installation.mdx"), "utf8"),
  );
  const { meta: agentsMeta, body: agentsBody } = stripFrontmatter(
    fs.readFileSync(path.join(ROOT, "website", "src", "markdown", "docs", "for-agents.mdx"), "utf8"),
  );
  return [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. Index: ${BASE_URL}/agents/index.md`,
    "",
    `# ${installMeta.title || "Installation & Setup"}`,
    "",
    cleanMdxBody(installBody),
    "",
    `## ${agentsMeta.title || "For Agents"}`,
    "",
    cleanMdxBody(agentsBody),
  ].join("\n");
}

function buildComponentDoc(version, slug, info) {
  const mdxPath = path.join(ROOT, "website", "src", "markdown", "native", `${slug}.mdx`);
  const { meta, body } = stripFrontmatter(fs.readFileSync(mdxPath, "utf8"));
  const title = meta.title || slug;
  const description = meta.description || "";

  const lines = [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. Index: ${BASE_URL}/agents/index.md`,
    "",
    `# ${title}`,
    "",
    description,
    "",
    "## Imports",
    "",
    `- Root barrel: \`import { ${info.components.join(", ")} } from "nsh-neobrutalism"\``,
    `- Subpath: \`import { ${info.components.join(", ")} } from "${info.importPath}"\``,
    `- Docs page: ${BASE_URL}/docs/${slug}/`,
    "",
    "## Exported components & own props",
    "",
    "All components also accept NSH host `class` (layout-only), `style`, `classList`, accessibility, and event props.",
    "",
  ];

  for (const comp of info.components) {
    const fields = info.propInterfaces[`${comp}Props`] || [];
    if (fields.length > 0) {
      let formatted = fields
        .slice(0, 14)
        .map(([fname, ftype]) => `\`${fname}: ${ftype}\``)
        .join(", ");
      if (fields.length > 14) formatted += `, ... (+${fields.length - 14} more)`;
      lines.push(`- **\`${comp}\`**: ${formatted}`);
    } else {
      lines.push(`- **\`${comp}\`**`);
    }
  }

  lines.push("", cleanMdxBody(body));

  const sampleDir = path.join(ROOT, "examples", "docs", "samples", slug);
  if (fs.existsSync(sampleDir)) {
    const sampleFiles = fs.readdirSync(sampleDir).filter((f) => f.endsWith(".tsx")).sort();
    if (sampleFiles.length > 0) {
      lines.push("", "## Reference examples");
      for (const file of sampleFiles) {
        const heading = path
          .basename(file, ".tsx")
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        lines.push("", `### ${heading}`, "", "```tsx", fs.readFileSync(path.join(sampleDir, file), "utf8").trim(), "```");
      }
    }
  }

  return { title, description, compMd: lines.join("\n") };
}

function collectFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function main() {
  const syncLint = process.argv.includes("--sync-lint-metadata");
  const nshJson = JSON.parse(fs.readFileSync(path.join(ROOT, "nsh.json"), "utf8"));
  const version = nshJson.version;
  const componentMeta = parseComponentMetadata(nshJson.exports);

  if (syncLint) {
    syncLintMetadata(componentMeta);
  }

  const publicDir = path.join(ROOT, "website", "public");
  const agentsDir = path.join(publicDir, "agents");
  fs.rmSync(agentsDir, { recursive: true, force: true });
  fs.mkdirSync(agentsDir, { recursive: true });

  const setupMd = buildSetupDoc(version);
  const { foundationsMd, toc: foundationToc } = buildFoundationsBundle(version);
  const tokensMd = buildTokensDoc(version);
  const reviewMd = [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. Index: ${BASE_URL}/agents/index.md`,
    "",
    fs.readFileSync(path.join(ROOT, "skills", "nsh-neobrutalism", "references", "review.md"), "utf8").trim(),
  ].join("\n");

  writeText(path.join(agentsDir, "setup.md"), setupMd);
  writeText(path.join(agentsDir, "foundations.md"), foundationsMd);
  writeText(path.join(agentsDir, "tokens.md"), tokensMd);
  writeText(path.join(agentsDir, "review.md"), reviewMd);

  const componentDocs = [];
  for (const slug of Object.keys(componentMeta).sort()) {
    const { title, description, compMd } = buildComponentDoc(version, slug, componentMeta[slug]);
    writeText(path.join(agentsDir, `${slug}.md`), compMd);
    componentDocs.push({ slug, title, description, compMd });
  }

  const indexLines = [
    `> Documents nsh-neobrutalism ${version}. Skill revision ${SKILL_REVISION}. All pages: ${BASE_URL}/llms.txt`,
    "",
    "# nsh-neobrutalism Agent Reference Index",
    "",
    "## Core guides",
    "",
    `- [setup](${BASE_URL}/agents/setup.md): Installation, \`applyPalette()\` bootstrap, skill setup, and lint preset`,
    `- [foundations](${BASE_URL}/agents/foundations.md): Fixed design and NSH platform rules across colors, shadows, layout, motion, icons, and accessibility`,
    `- [tokens](${BASE_URL}/agents/tokens.md): Allowed semantic NSH tokens, forbidden raw Tailwind classes, and layout-only \`class\` rules`,
    `- [review](${BASE_URL}/agents/review.md): Flag-on-sight review checklist before handing off UI work`,
    "",
    `## Components (${componentDocs.length})`,
    "",
    ...componentDocs.map(({ slug, title, description }) => `- [${slug}](${BASE_URL}/agents/${slug}.md): **${title}** — ${description}`),
  ];
  writeText(path.join(agentsDir, "index.md"), indexLines.join("\n"));

  const llmsLines = [
    "# nsh-neobrutalism",
    "",
    `> Neobrutalism component library (\`v${version}\`) for cross-platform Native Shell (\`nsh >= 0.9\`) apps across Desktop, Web, and Mobile. Full bundle: ${BASE_URL}/llms-full.txt. Agent index: ${BASE_URL}/agents/index.md. Skill discovery: ${BASE_URL}/.well-known/agent-skills/index.json.`,
    "",
    "## Get started",
    `- [Introduction](${BASE_URL}/docs/): Overview of the 53-component NSH port`,
    `- [Installation](${BASE_URL}/agents/setup.md): Package installation, \`applyPalette()\`, first app, and lint preset`,
    "",
    "## Foundations",
    ...foundationToc.map(([fslug, ftitle, fdesc]) => `- [${ftitle}](${BASE_URL}/docs/foundations/${fslug}/): ${fdesc}`),
    "",
    "## Agent Guides",
    `- [Foundations Bundle](${BASE_URL}/agents/foundations.md): Consolidated foundations specification for agents`,
    `- [Tokens](${BASE_URL}/agents/tokens.md): Semantic token slots and disallowed raw scales`,
    `- [Review Checklist](${BASE_URL}/agents/review.md): Pre-handoff flag-on-sight checks`,
    "",
    "## Components",
    ...componentDocs.map(({ slug, title, description }) => `- [${title}](${BASE_URL}/agents/${slug}.md): ${description}`),
  ];
  writeText(path.join(publicDir, "llms.txt"), llmsLines.join("\n"));

  const fullParts = [
    `# nsh-neobrutalism v${version} — Complete Documentation`,
    "",
    setupMd,
    "",
    foundationsMd,
    "",
    tokensMd,
    "",
    reviewMd,
    ...componentDocs.flatMap(({ compMd }) => ["", "---", "", compMd]),
  ];
  writeText(path.join(publicDir, "llms-full.txt"), fullParts.join("\n"));

  const wellKnownDir = path.join(publicDir, ".well-known", "agent-skills");
  fs.rmSync(wellKnownDir, { recursive: true, force: true });
  const skillDest = path.join(wellKnownDir, "nsh-neobrutalism");
  fs.cpSync(path.join(ROOT, "skills", "nsh-neobrutalism"), skillDest, { recursive: true });

  const skillFiles = collectFiles(skillDest).map((fpath) => path.relative(skillDest, fpath).split(path.sep).join("/"));
  const indexPayload = {
    schemaVersion: "1",
    skills: [
      {
        name: "nsh-neobrutalism",
        description:
          "Build, edit, or review Native Shell (NSH) TSX interfaces with nsh-neobrutalism, choose semantic tokens or components, or resolve nsh-neobrutalism/* lint diagnostics.",
        type: "skill-md",
        url: `${BASE_URL}/.well-known/agent-skills/nsh-neobrutalism/SKILL.md`,
        digest: `sha256:${sha256(path.join(skillDest, "SKILL.md"))}`,
        files: skillFiles,
      },
    ],
  };
  writeText(path.join(wellKnownDir, "index.json"), JSON.stringify(indexPayload, null, 2));
  console.log(`Generated agent docs for ${componentDocs.length} components (v${version}) -> ${publicDir}`);
}

main();
