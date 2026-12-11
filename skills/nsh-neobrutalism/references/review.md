# `nsh-neobrutalism` Review Checklist

Run this review after passing static lint (`oxlint` or `node lint/cli.mjs`) to catch semantic, composition, and NSH 0.9 runtime pitfalls before handing off UI work.

## What lint already checks

The preset and CLI report these automatically (`nsh-neobrutalism/*`):
- `no-restyle`: appearance classes (`bg-*`, `p-*`, `border-*`, `rounded-*`, `shadow-*`, color `text-*`, `font-*`) passed via a component's `class` prop
- `no-raw-tokens`: raw Tailwind color scales (`bg-gray-*`), blurred shadows (`shadow-md`), and off-system radii (`rounded-lg`)
- `no-raw-base-import`: importing wrapped components directly from `"nsh/base"`
- `icon-button-needs-label`: icon-only `<Button>` without `accessibilityLabel`
- `no-list-child-spacing`: `m*` margin classes on direct children of list/menu/group/radio containers
- `no-classname-prop`: using `className` instead of `class`
- `no-nsh-pitfalls`: `transition-all`, `order-*`, `row-start-*` before `row-span-*`, interactive controls in `TooltipContent`, and action `<Button>` inside `DialogClose` / `AlertDialogCancel`

## Flag on sight

Inspect every modified screen for these composition and platform issues that static single-file AST rules can miss:

| Pattern / Symptom | Required Fix & Reference |
| --- | --- |
| App renders unstyled or white boxes on frame 1 | Call `applyPalette()` or `applyTheme()` before `mount()` (`/agents/setup.md`) |
| Props spread (`{...props}`) smuggles `className`, `bg-*`, `p-*`, or `rounded-*` into a component | Restrict spread or strip appearance keys; wrap in `<View>` with semantic tokens (`/agents/tokens.md`) |
| Local button wrapper sets both `disabled` and loading opacity without `accessibilityState={{ busy: true }}` | Preserve keyboard focusability and expose busy state (`/agents/foundations.md`) |
| Primary save/delete action submits and closes in one press inside `<DialogClose>` or `<AlertDialogCancel>` wrapper | Keep async/mutating confirm `<Button>` outside close wrapper so errors stay visible (`/agents/foundations.md`) |
| `Scroll` or edge-docked `Overlay` wraps shadowed (`shadow-[4px_4px_0_0_var(--border)]`) or `reverse` controls with `p-0` | Reserve `>= 4px` inner padding (`p-2` or `p-4`) so shadows are not clipped (`/agents/foundations.md`) |
| Unanchored `<Overlay>` uses `self-center` | Use `left-0 right-0 items-center` so centering works on macOS AppKit (`/agents/foundations.md`) |
| Filled radio indicator uses `<Icon icon={Circle} />` | Render `<View class="size-2 rounded-full bg-current" />` (`/agents/foundations.md`) |
| Hover reveals a hidden action button | Make actions visible or accessible via explicit keyboard/focus triggers (`/agents/foundations.md`) |
| Mixing `lucide-react` or font icons with `nsh-icon-lucide` | Import `<Icon>` from `"nsh-icon"` and icons from `"nsh-icon-lucide"` (`/agents/foundations.md`) |
| RTL layout reorders JSX visually with CSS | Use `style={{ direction: "rtl" }}` on `<View>`, `writingDirection: "rtl"` on `<Text>`, and `ms-*`/`me-*` utilities (`/agents/foundations.md`) |
