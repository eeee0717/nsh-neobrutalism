#!/usr/bin/env python3
"""Generate agent-first static Markdown docs, llms.txt bundles, and skill discovery manifests."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = "https://eeee0717.github.io/nsh-neobrutalism"
SKILL_REVISION = 1

WRAPPED_BASE_COMPONENTS = sorted(
    [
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
    ]
)

LIST_CONTAINERS = sorted(
    [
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
    ]
)

CLOSE_WRAPPERS = sorted(
    [
        "AlertDialogCancel",
        "DialogClose",
        "DrawerClose",
        "SheetClose",
    ]
)


def strip_frontmatter(text: str) -> tuple[dict[str, str], str]:
    match = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.DOTALL)
    if not match:
        return {}, text
    meta: dict[str, str] = {}
    for line in match.group(1).splitlines():
        if ":" in line:
            key, val = line.split(":", 1)
            meta[key.strip()] = val.strip().strip('"')
    return meta, match.group(2).lstrip()


def _render_dodont_markdown(match: re.Match[str]) -> str:
    block = match.group(0)

    def prop(name: str) -> str:
        m = re.search(rf'{name}=(?:"([^"]*)"|\{{\'([\s\S]*?)\'\}}|\{{`([\s\S]*?)`\}}\s*)', block)
        if not m:
            return ""
        raw = m.group(1) if m.group(1) is not None else (m.group(2) if m.group(2) is not None else (m.group(3) or ""))
        return raw.replace("\\n", "\n")

    do_code = " ".join(prop("doCode").split())
    dont_code = " ".join(prop("dontCode").split())
    return (
        f"- **Do — {prop('doTitle')}**: `{do_code}` — {prop('doNote')}\n"
        f"- **Don't — {prop('dontTitle')}**: `{dont_code}` — {prop('dontNote')}"
    )


def clean_mdx_body(body: str) -> str:
    body = re.sub(r'<Link\s+href="([^"]+)"[^>]*>(.*?)</Link>', r"[\2](" + BASE_URL + r"\1)", body)
    body = re.sub(r"<[A-Z][A-Za-z]+Playground[^>]*/>", "", body)
    body = re.sub(r"<DoDont[\s\S]*?/>", _render_dodont_markdown, body)
    body = re.sub(r"\n?#{2,3}\s+[^\n]+\n+<NativeSample[^\n]+/>\n?", "\n", body)
    body = re.sub(r"<NativeSample[^\n]+/>", "", body)
    body = re.sub(r"\n?## Examples\s*(?=\n|$)", "", body)
    body = re.sub(r"\n{3,}", "\n\n", body)
    return body.strip()


def extract_types_and_props(component_src: str) -> tuple[dict[str, str], dict[str, list[tuple[str, str]]]]:
    type_aliases: dict[str, str] = {}
    for match in re.finditer(r"export\s+type\s+([A-Z]\w*)\s*=\s*([^;]+);", component_src, re.DOTALL):
        name, rhs = match.group(1), re.sub(r"^\|\s*", "", " ".join(match.group(2).split()))
        if len(rhs) <= 140:
            type_aliases[name] = rhs

    prop_interfaces: dict[str, list[tuple[str, str]]] = {}
    for match in re.finditer(r"export\s+interface\s+([A-Z]\w*Props)\b[^{]*\{([^}]*)\}", component_src, re.DOTALL):
        iface_name, body = match.group(1), match.group(2)
        fields: list[tuple[str, str]] = []
        for raw_line in body.splitlines():
            line = raw_line.strip()
            if not line or line.startswith("//") or line.startswith("/*") or line.startswith("*"):
                continue
            field_match = re.match(r"^(\w+\??)\s*:\s*(.+?);?$", line)
            if field_match:
                fname = field_match.group(1)
                ftype = " ".join(field_match.group(2).split()).rstrip(";")
                if ftype in type_aliases and "|" in type_aliases[ftype]:
                    ftype = f"{ftype} ({type_aliases[ftype]})"
                fields.append((fname, ftype))
        if fields:
            prop_interfaces[iface_name] = fields
    return type_aliases, prop_interfaces


def parse_index_exports(src_index: str, exports_map: dict[str, str]) -> dict[str, dict]:
    file_to_slug: dict[str, str] = {}
    for spec, rel_path in exports_map.items():
        if spec.startswith("nsh-neobrutalism/") and rel_path.startswith("src/components/"):
            slug = spec.split("/", 1)[1]
            file_to_slug[Path(rel_path).stem] = slug

    metadata: dict[str, dict] = {}
    for spec, rel_path in sorted(exports_map.items()):
        if not spec.startswith("nsh-neobrutalism/") or not rel_path.startswith("src/components/"):
            continue
        slug = spec.split("/", 1)[1]
        comp_path = ROOT / rel_path
        src = comp_path.read_text()
        _, prop_interfaces = extract_types_and_props(src)

        exported_symbols = re.findall(r"export\s+(?:function|const)\s+([A-Z]\w*)", src)
        seen: set[str] = set()
        components: list[str] = []
        for sym in exported_symbols:
            if sym not in seen:
                seen.add(sym)
                components.append(sym)

        metadata[slug] = {
            "slug": slug,
            "importPath": spec,
            "sourcePath": rel_path,
            "components": components,
            "propInterfaces": prop_interfaces,
        }
    return metadata


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.rstrip() + "\n", encoding="utf-8")


def sync_lint_metadata(component_meta: dict[str, dict]) -> None:
    entries: dict[str, dict] = {}
    for slug, info in sorted(component_meta.items()):
        prop_ifaces = info["propInterfaces"]
        for comp in info["components"]:
            fields = prop_ifaces.get(f"{comp}Props", [])
            prop_names = [f[0].rstrip("?") for f in fields if f[0].rstrip("?") not in ("class", "className", "style", "children", "ref")]
            entries[comp] = {
                "module": info["importPath"],
                "slug": slug,
                "props": prop_names,
            }

    lines = [
        "// Auto-generated by scripts/generate-agent-docs.py --sync-lint-metadata. Do not edit manually.",
        "",
        f"export const COMPONENT_EXPORTS = {json.dumps(entries, indent=2)};",
        "",
        "export const NEOBRUTALISM_COMPONENT_NAMES = new Set(Object.keys(COMPONENT_EXPORTS));",
        "",
        f"export const WRAPPED_BASE_COMPONENTS = new Set({json.dumps(WRAPPED_BASE_COMPONENTS, indent=2)});",
        "",
        f"export const LIST_CONTAINERS = new Set({json.dumps(LIST_CONTAINERS, indent=2)});",
        "",
        f"export const CLOSE_WRAPPERS = new Set({json.dumps(CLOSE_WRAPPERS, indent=2)});",
        "",
    ]
    write_text(ROOT / "lint" / "component-metadata.mjs", "\n".join(lines))


def build_foundations_bundle(version: str) -> tuple[str, list[tuple[str, str, str]]]:
    foundation_order = [
        "color",
        "borders-and-shadows",
        "typography-and-radius",
        "spacing-and-layout",
        "interaction-and-motion",
        "icons",
        "accessibility",
    ]
    sections: list[str] = [
        f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. Index: {BASE_URL}/agents/index.md",
        "",
        "# Foundations",
        "",
        "Prescriptive design and Native Shell (NSH) platform rules for building cross-platform interfaces with `nsh-neobrutalism`.",
    ]
    toc: list[tuple[str, str, str]] = []
    foundations_dir = ROOT / "website" / "src" / "markdown" / "docs" / "foundations"
    for slug in foundation_order:
        meta, body = strip_frontmatter((foundations_dir / f"{slug}.mdx").read_text())
        title = meta.get("title", slug)
        desc = meta.get("description", "")
        toc.append((slug, title, desc))
        sections.extend(["", f"## {title}", "", clean_mdx_body(body)])
    return "\n".join(sections), toc


def build_tokens_doc(version: str) -> str:
    return "\n".join(
        [
            f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. Index: {BASE_URL}/agents/index.md",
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
        ]
    )


def build_setup_doc(version: str) -> str:
    install_meta, install_body = strip_frontmatter(
        (ROOT / "website" / "src" / "markdown" / "docs" / "installation.mdx").read_text()
    )
    for_agents_meta, for_agents_body = strip_frontmatter(
        (ROOT / "website" / "src" / "markdown" / "docs" / "for-agents.mdx").read_text()
    )
    return "\n".join(
        [
            f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. Index: {BASE_URL}/agents/index.md",
            "",
            f"# {install_meta.get('title', 'Installation & Setup')}",
            "",
            clean_mdx_body(install_body),
            "",
            f"## {for_agents_meta.get('title', 'For Agents')}",
            "",
            clean_mdx_body(for_agents_body),
        ]
    )


def build_component_doc(version: str, slug: str, info: dict) -> tuple[str, str, str]:
    mdx_path = ROOT / "website" / "src" / "markdown" / "native" / f"{slug}.mdx"
    meta, body = strip_frontmatter(mdx_path.read_text())
    title = meta.get("title", slug)
    description = meta.get("description", "")

    lines = [
        f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. Index: {BASE_URL}/agents/index.md",
        "",
        f"# {title}",
        "",
        description,
        "",
        "## Imports",
        "",
        f"- Root barrel: `import {{ {', '.join(info['components'])} }} from \"nsh-neobrutalism\"`",
        f"- Subpath: `import {{ {', '.join(info['components'])} }} from \"{info['importPath']}\"`",
        f"- Docs page: {BASE_URL}/docs/{slug}/",
        "",
        "## Exported components & own props",
        "",
        "All components also accept NSH host `class` (layout-only), `style`, `classList`, accessibility, and event props.",
        "",
    ]

    prop_ifaces = info["propInterfaces"]
    for comp in info["components"]:
        fields = prop_ifaces.get(f"{comp}Props", [])
        if fields:
            formatted = ", ".join(f"`{fname}: {ftype}`" for fname, ftype in fields[:14])
            if len(fields) > 14:
                formatted += f", ... (+{len(fields) - 14} more)"
            lines.append(f"- **`{comp}`**: {formatted}")
        else:
            lines.append(f"- **`{comp}`**")

    lines.extend(["", clean_mdx_body(body)])

    sample_dir = ROOT / "examples" / "docs" / "samples" / slug
    sample_files = sorted(sample_dir.glob("*.tsx"))
    if sample_files:
        lines.extend(["", "## Reference examples"])
        for sample_file in sample_files:
            heading = sample_file.stem.replace("-", " ").title()
            lines.extend(["", f"### {heading}", "", "```tsx", sample_file.read_text().strip(), "```"])

    return title, description, "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--sync-lint-metadata", action="store_true", help="Also regenerate lint/component-metadata.mjs")
    args = parser.parse_args()

    nsh_json = json.loads((ROOT / "nsh.json").read_text())
    version = nsh_json["version"]
    component_meta = parse_index_exports(
        (ROOT / "src" / "index.tsx").read_text(),
        nsh_json["exports"],
    )

    if args.sync_lint_metadata:
        sync_lint_metadata(component_meta)

    public_dir = ROOT / "website" / "public"
    agents_dir = public_dir / "agents"
    if agents_dir.exists():
        shutil.rmtree(agents_dir)
    agents_dir.mkdir(parents=True, exist_ok=True)

    setup_md = build_setup_doc(version)
    foundations_md, foundation_toc = build_foundations_bundle(version)
    tokens_md = build_tokens_doc(version)
    review_md = "\n".join(
        [
            f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. Index: {BASE_URL}/agents/index.md",
            "",
            (ROOT / "skills" / "nsh-neobrutalism" / "references" / "review.md").read_text().strip(),
        ]
    )

    write_text(agents_dir / "setup.md", setup_md)
    write_text(agents_dir / "foundations.md", foundations_md)
    write_text(agents_dir / "tokens.md", tokens_md)
    write_text(agents_dir / "review.md", review_md)

    component_docs: list[tuple[str, str, str, str]] = []
    for slug, info in sorted(component_meta.items()):
        title, desc, comp_md = build_component_doc(version, slug, info)
        write_text(agents_dir / f"{slug}.md", comp_md)
        component_docs.append((slug, title, desc, comp_md))

    # Build agents/index.md
    index_lines = [
        f"> Documents nsh-neobrutalism {version}. Skill revision {SKILL_REVISION}. All pages: {BASE_URL}/llms.txt",
        "",
        "# nsh-neobrutalism Agent Reference Index",
        "",
        "## Core guides",
        "",
        f"- [setup]({BASE_URL}/agents/setup.md): Installation, `applyPalette()` bootstrap, skill setup, and lint preset",
        f"- [foundations]({BASE_URL}/agents/foundations.md): Fixed design and NSH platform rules across colors, shadows, layout, motion, icons, and accessibility",
        f"- [tokens]({BASE_URL}/agents/tokens.md): Allowed semantic NSH tokens, forbidden raw Tailwind classes, and layout-only `class` rules",
        f"- [review]({BASE_URL}/agents/review.md): Flag-on-sight review checklist before handing off UI work",
        "",
        f"## Components ({len(component_docs)})",
        "",
    ]
    for slug, title, desc, _ in component_docs:
        index_lines.append(f"- [{slug}]({BASE_URL}/agents/{slug}.md): **{title}** — {desc}")
    write_text(agents_dir / "index.md", "\n".join(index_lines))

    # Build llms.txt
    llms_lines = [
        "# nsh-neobrutalism",
        "",
        f"> Neobrutalism component library (`v{version}`) for cross-platform Native Shell (`nsh >= 0.9`) apps across Desktop, Web, and Mobile. Full bundle: {BASE_URL}/llms-full.txt. Agent index: {BASE_URL}/agents/index.md. Skill discovery: {BASE_URL}/.well-known/agent-skills/index.json.",
        "",
        "## Get started",
        f"- [Introduction]({BASE_URL}/docs/): Overview of the 53-component NSH port",
        f"- [Installation]({BASE_URL}/agents/setup.md): Package installation, `applyPalette()`, first app, and lint preset",
        "",
        "## Foundations",
    ]
    for fslug, ftitle, fdesc in foundation_toc:
        llms_lines.append(f"- [{ftitle}]({BASE_URL}/docs/foundations/{fslug}/): {fdesc}")
    llms_lines.extend(
        [
            "",
            "## Agent Guides",
            f"- [Foundations Bundle]({BASE_URL}/agents/foundations.md): Consolidated foundations specification for agents",
            f"- [Tokens]({BASE_URL}/agents/tokens.md): Semantic token slots and disallowed raw scales",
            f"- [Review Checklist]({BASE_URL}/agents/review.md): Pre-handoff flag-on-sight checks",
            "",
            "## Components",
        ]
    )
    for slug, title, desc, _ in component_docs:
        llms_lines.append(f"- [{title}]({BASE_URL}/agents/{slug}.md): {desc}")
    write_text(public_dir / "llms.txt", "\n".join(llms_lines))

    # Build llms-full.txt
    full_parts = [
        f"# nsh-neobrutalism v{version} — Complete Documentation",
        "",
        setup_md,
        "",
        foundations_md,
        "",
        tokens_md,
        "",
        review_md,
    ]
    for _, _, _, comp_md in component_docs:
        full_parts.extend(["", "---", "", comp_md])
    write_text(public_dir / "llms-full.txt", "\n".join(full_parts))

    # Publish .well-known/agent-skills/index.json
    well_known_dir = public_dir / ".well-known" / "agent-skills"
    if well_known_dir.exists():
        shutil.rmtree(well_known_dir)
    skill_dest = well_known_dir / "nsh-neobrutalism"
    skill_src = ROOT / "skills" / "nsh-neobrutalism"
    shutil.copytree(skill_src, skill_dest)

    skill_files = sorted(p for p in skill_dest.rglob("*") if p.is_file())
    skill_manifest_files = []
    for fpath in skill_files:
        rel = fpath.relative_to(skill_dest).as_posix()
        digest = hashlib.sha256(fpath.read_bytes()).hexdigest()
        skill_manifest_files.append(
            {
                "path": rel,
                "url": f"{BASE_URL}/.well-known/agent-skills/nsh-neobrutalism/{rel}",
                "sha256": f"sha256:{digest}",
            }
        )

    skill_md_digest = hashlib.sha256((skill_dest / "SKILL.md").read_bytes()).hexdigest()
    index_payload = {
        "schemaVersion": "1",
        "skills": [
            {
                "name": "nsh-neobrutalism",
                "description": "Build, edit, or review Native Shell (NSH) TSX interfaces with nsh-neobrutalism, choose semantic tokens or components, or resolve nsh-neobrutalism/* lint diagnostics.",
                "type": "skill-md",
                "url": f"{BASE_URL}/.well-known/agent-skills/nsh-neobrutalism/SKILL.md",
                "digest": f"sha256:{skill_md_digest}",
                "files": [f["path"] for f in skill_manifest_files],
            }
        ],
    }
    write_text(well_known_dir / "index.json", json.dumps(index_payload, indent=2))
    print(f"Generated agent docs for {len(component_docs)} components (v{version}) -> {public_dir}")


if __name__ == "__main__":
    main()
