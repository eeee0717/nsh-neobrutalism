# nsh-neobrutalism

[![CI](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/ci.yml/badge.svg)](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/ci.yml)
[![Deploy Docs](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/pages.yml/badge.svg)](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/pages.yml)
[![Release](https://img.shields.io/github/v/release/eeee0717/nsh-neobrutalism)](https://github.com/eeee0717/nsh-neobrutalism/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

[Docs](https://eeee0717.github.io/nsh-neobrutalism/docs/) · [Foundations](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/color/) · [Styling](https://eeee0717.github.io/nsh-neobrutalism/styling/) · [For Agents](https://eeee0717.github.io/nsh-neobrutalism/docs/for-agents/) · [`llms.txt`](https://eeee0717.github.io/nsh-neobrutalism/llms.txt)

Cross-platform [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) (`nsh >= 0.9`) port of [ekmas/neobrutalism-components](https://github.com/ekmas/neobrutalism-components) ([neobrutalism.dev](https://www.neobrutalism.dev/)), built in pure TSX on top of `nsh/base` and NSH's native Tailwind CSS v4 engine.

Write your UI once and run the same TSX components across Native Shell GUI targets:

- **Supported GUI targets**: **Desktop** (macOS, Linux, Windows), **Web**, and **Mobile** (iOS, Android)
- **Interactive verification**: 1:1 visual calibration and automated screenshot/UI tests currently run continuously on **macOS** and **Web** (Chromium), with portable `nsh/base` + Tailwind primitives across Desktop and Mobile
- **Out of scope**: Terminal TUI

## Highlights

- **53 Components**: Full catalog from layout primitives, menus, modals, and forms to charts (`ChartContainer`), virtualized `DataTable`, `Sidebar`, and `Command`
- **30 Built-in Palettes**: 17 monochromatic and 13 duotone Neobrutalism palettes with runtime `applyPalette()` and `applyTheme()`
- **Zero-Warning Theme DX**: Components map internally to NSH's built-in `default-theme.json` slots (`primary`, `secondary`, `background`, `border`, `ring`, `radius`) while dual-writing upstream Neobrutalism alias tokens at runtime (`main`, `secondary-background`, `radius-base`, etc.)
- **Foundations & Interactive Playgrounds**: Prescriptive rules across Color, Borders & Shadows, Typography & Radius, Spacing & Layout, Interaction & Motion, Icons, and Accessibility
- **Agent-First Packaging**: Installable consumer [Skill](./skills/nsh-neobrutalism/SKILL.md), `/llms.txt` + `/agents/*.md` endpoints, `/.well-known/agent-skills/index.json`, plus an Oxlint JS plugin preset & zero-dependency CLI (`lint/`)

## Installation

Add `nsh-neobrutalism` to any Native Shell TSX app (`nsh >= 0.9`):

```sh
nsh add github:eeee0717/nsh-neobrutalism
```

Or install from a sibling local checkout:

```sh
nsh add --path ../nsh-neobrutalism
```

`nsh-neobrutalism` declares official `nsh-icon` (`^0.2`) and `nsh-icon-lucide` (`^0.2`) dependencies. When cross-compiling `nsh-icon` to `--target web` on macOS, install Homebrew `llvm` (`brew install llvm`) and source [`scripts/web-env.sh`](./scripts/web-env.sh).

## Quick Start

Call `applyPalette()` before `mount()` for frame-1 Neobrutalism styling with zero `nsh.json` edits or build warnings:

```tsx
import { mount, signal, Text, View } from "nsh";
import {
  applyPalette,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

applyPalette(); // defaults to "blue" ("monochromatic")

function App() {
  const count = signal(0);
  return (
    <View class="flex-1 bg-background p-6">
      <Card>
        <CardHeader>
          <CardTitle>Neobrutalism Card</CardTitle>
          <CardDescription>Cross-platform Native Shell UI</CardDescription>
          <CardAction>
            <Button
              label="Emerald"
              size="xs"
              variant="neutral"
              onPress={() => applyPalette("emerald")}
            />
          </CardAction>
        </CardHeader>
        <CardContent>
          <Text class="text-foreground">{`Count: ${count()}`}</Text>
        </CardContent>
        <CardFooter class="gap-2">
          <Button label="Increment" onPress={() => count.update((n) => n + 1)} />
          <Button label="Reverse" variant="reverse" onPress={() => count.update((n) => n + 1)} />
        </CardFooter>
      </Card>
    </View>
  );
}

mount(App);
```

Copy [`theme.json`](./theme.json) into your app manifest (`"theme": "theme.json"`) if you want typed `token("main")` / `token("secondary-background")` lookups or `setTheme(null)` reset support, or pass custom colors and overrides via `applyTheme(paletteInput, overrides)` from `nsh-neobrutalism/theme`.

## Foundations & For Agents

`nsh-neobrutalism` ships prescriptive system constraints, a consumer agent skill, plain-Markdown documentation endpoints, and a zero-dependency lint preset so humans and coding agents build consistent UI:

- **Foundations**: [Color](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/color/), [Borders & Shadows](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/borders-and-shadows/), [Typography & Radius](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/typography-and-radius/), [Spacing & Layout](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/spacing-and-layout/), [Interaction & Motion](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/interaction-and-motion/), [Icons](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/icons/), and [Accessibility](https://eeee0717.github.io/nsh-neobrutalism/docs/foundations/accessibility/)
- **For Agents**: [Setup Guide](https://eeee0717.github.io/nsh-neobrutalism/docs/for-agents/) · [`/llms.txt`](https://eeee0717.github.io/nsh-neobrutalism/llms.txt) · [`/llms-full.txt`](https://eeee0717.github.io/nsh-neobrutalism/llms-full.txt) · [`/agents/index.md`](https://eeee0717.github.io/nsh-neobrutalism/agents/index.md) · [`/.well-known/agent-skills/index.json`](https://eeee0717.github.io/nsh-neobrutalism/.well-known/agent-skills/index.json)
- **Consumer Skill**: [`skills/nsh-neobrutalism/SKILL.md`](./skills/nsh-neobrutalism/SKILL.md) — install with `npx skills add eeee0717/nsh-neobrutalism`
- **Lint Preset & CLI**: Oxlint `jsPlugins` preset ([`lint/preset.mjs`](./lint/preset.mjs)) and standalone CLI (`node lint/cli.mjs src/`)

## Components & Exports (53 Components)

### Entry Points ([`nsh.json`](./nsh.json))

- Root barrel: `nsh-neobrutalism`
- Theme & helpers: `nsh-neobrutalism/theme`, `nsh-neobrutalism/cn`
- Per-component subpaths: `nsh-neobrutalism/<component-kebab>`

### Exported Components

| Category | Components & Subpath |
| --- | --- |
| Layout & Display | `Alert` (`/alert`), `Avatar` (`/avatar`), `Badge` (`/badge`), `Card` (`/card`), `Carousel` (`/carousel`), `Empty` (`/empty`), `ImageCard` (`/image-card`), `Item` (`/item`), `Kbd` (`/kbd`), `Resizable` (`/resizable`), `ScrollArea` (`/scroll-area`), `Skeleton` (`/skeleton`), `Table` (`/table`) |
| Actions, Navigation & Disclosure | `Accordion` (`/accordion`), `Breadcrumb` (`/breadcrumb`), `Button` (`/button`), `ButtonGroup` (`/button-group`), `Collapsible` (`/collapsible`), `Pagination` (`/pagination`), `Sidebar` (`/sidebar`), `Tabs` (`/tabs`) |
| Overlays & Dialogs | `AlertDialog` (`/alert-dialog`), `Dialog` (`/dialog`), `Drawer` (`/drawer`), `HoverCard` (`/hover-card`), `Popover` (`/popover`), `Sheet` (`/sheet`), `Tooltip` (`/tooltip`) |
| Menus | `ContextMenu` (`/context-menu`), `DropdownMenu` (`/dropdown-menu`) |
| Form Inputs & Selection | `Calendar` (`/calendar`), `Checkbox` (`/checkbox`), `Combobox` (`/combobox`), `Command` (`/command`), `Field` (`/field`), `Input` (`/input`), `InputGroup` (`/input-group`), `InputOTP` (`/input-otp`), `Label` (`/label`), `RadioGroup` (`/radio-group`), `Select` (`/select`), `Slider` (`/slider`), `Switch` (`/switch`), `Textarea` (`/textarea`), `Toggle` (`/toggle`), `ToggleGroup` (`/toggle-group`) |
| Feedback | `Progress` (`/progress`), `Spinner` (`/spinner`), `Toast` (`/toast`) |
| Charts, Data & Forms | `ChartContainer` (`/chart`), `DataTable` (`/data-table`), `Form` (`/form`) |
| Motion | `Marquee` (`/marquee`) |

## Local Development

Requires Node.js 22 (with Corepack) and the project's NSH toolchain. Native component examples live in [`examples/docs/samples/`](./examples/docs/samples/), component guides live in [`website/src/markdown/`](./website/src/markdown/), and the Astro documentation site builds from [`website/`](./website/).

```sh
pnpm check         # Type-check library, examples, and MDX snippets
pnpm test          # Run headless nsh/test suite
pnpm lint:test     # Run lint preset & CLI unit tests
pnpm docs:agent    # Generate llms.txt, agents/*.md, and skill discovery manifest
pnpm dev:macos     # Open native component previews on macOS
pnpm dev:web       # Start Astro docs development server
pnpm preview:web   # Build and serve full static documentation site
pnpm test:macos    # Run tests + capture macOS screenshots
pnpm test:web      # Run tests + capture Web screenshots
```

(`npm run <script>` works identically if you prefer `npm`.)

## License & Attribution

MIT — see [LICENSE](./LICENSE).

Ported from [neobrutalism.dev](https://www.neobrutalism.dev/) ([`ekmas/neobrutalism-components`](https://github.com/ekmas/neobrutalism-components), MIT, Copyright (c) 2023 Samuel Breznjak) and inspired by [shadcn/ui](https://ui.shadcn.com/) (MIT), built on [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) and [`native-shell/nsh-icon`](https://github.com/native-shell/nsh-icon).
