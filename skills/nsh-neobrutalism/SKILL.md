---
name: nsh-neobrutalism
description: Build, edit, or review Native Shell (NSH) TSX interfaces with `nsh-neobrutalism`, choose semantic tokens or components, or resolve `nsh-neobrutalism/*` lint diagnostics.
---

Use this skill whenever writing, editing, or reviewing UI built with `nsh-neobrutalism` across Native Shell Desktop, Web, and Mobile targets.

## Workflow

1. **Read docs before writing TSX.**
   Fetch the plain-Markdown page for the job or component first (`curl -fsSL https://eeee0717.github.io/nsh-neobrutalism/agents/<page>.md`), or read the local repository equivalent when working inside a checkout (`website/src/markdown/native/<slug>.mdx` and `src/components/*.tsx`):

   | Job | Fetch URL / Path |
   | --- | --- |
   | App bootstrap & `applyPalette()` | `/agents/setup.md` |
   | Design & NSH platform rules | `/agents/foundations.md` |
   | Token ladder & custom `<View>` wrappers | `/agents/tokens.md` |
   | Pre-handoff checklist | `/agents/review.md` (or [`references/review.md`](references/review.md)) |
   | Specific component API & samples | `/agents/<component-slug>.md` (53 slugs in `/agents/index.md`) |

2. **Follow NSH + Neobrutalism invariants.**
   - Call `applyPalette()` (or `applyTheme()`) before `mount()`.
   - Use NSH's `class` prop rather than React's `className`.
   - Keep `class` on `nsh-neobrutalism` components **layout-only** (widths, heights, outer margins, positioning, flex/grid placement).
   - Compose custom `<View>` and `<Text>` wrappers with semantic tokens (`bg-background`, `bg-secondary`, `bg-primary`, `text-foreground`, `text-primary-foreground`, `text-muted-foreground`, `border-border`, `ring-ring`, `rounded-(--radius)`, `shadow-[4px_4px_0_0_var(--border)]`) instead of raw Tailwind palette classes (`bg-gray-100`), blurred shadows (`shadow-md`), or off-system radii (`rounded-lg`).
   - Use `nsh-icon` (`<Icon>`) with `nsh-icon-lucide` glyphs inside slots without ad-hoc color/size classes; give every icon-only `<Button>` a descriptive `accessibilityLabel`.
   - Place `gap-*` on list/menu/group parents rather than child margins (`mt-*`, `ms-*`).

3. **Handle refused classes in three steps (never fork or suppress).**
   When lint rejects an appearance class on a component `class` prop:
   1. Check the component doc for a built-in prop (`variant`, `size`, `side`, `orientation`, `collapsible`, `align`) or sub-component part.
   2. Wrap the component in your own `<View>` styled with semantic tokens and layout spacing.
   3. Report a missing variant or prop to the `nsh-neobrutalism` repository instead of modifying component internals or disabling lint.

4. **Verify before finishing.**
   - Run the project's lint check (`oxlint` with `lint/preset.mjs`, or zero-dependency `node .../lint/cli.mjs <paths...>`) and fix every finding.
   - Read [`references/review.md`](references/review.md) and confirm every checkable item passes on modified TSX files.
