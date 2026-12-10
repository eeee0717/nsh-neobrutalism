# nsh-neobrutalism

[![CI](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/ci.yml/badge.svg)](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/ci.yml)
[![Deploy Showcase](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/pages.yml/badge.svg)](https://github.com/eeee0717/nsh-neobrutalism/actions/workflows/pages.yml)

**Live Web Showcase**: https://eeee0717.github.io/nsh-neobrutalism/

A Native Shell (`longbridge/nsh`, `nsh >= 0.8`) port of [ekmas/neobrutalism-components](https://github.com/ekmas/neobrutalism-components) (`neobrutalism.dev`), layered on top of `nsh/base` and NSH's native Tailwind CSS v4 engine.

- **Tier 1 Targets (`v0.1`–`v1.0`)**: Desktop (**macOS** primary) and **Web**
- **Deferred (post-`v1.0`)**: Mobile (`iOS` / `Android`)
- **Out of scope**: Terminal TUI

## Design System

- **Light-only Neobrutalism**: Faithful to upstream `ekmas/neobrutalism-components` with crisp `2px` `#000000` borders, `4px 4px 0px 0px #000000` zero-blur hard offset shadows (`shadow-[4px_4px_0_0_var(--border)]`), `5px` base radius, and `150ms` scoped `transform, box-shadow` press/hover displacement.
- **30 Built-in Palettes**:
  - **17 Monochromatic palettes**: `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue` (default), `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`.
  - **13 Duotone palettes**: `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `violet`, `fuchsia`, `rose`.
- **Zero-Warning Theme DX**: Components map internally to NSH's built-in `default-theme.json` slots (`primary`, `secondary`, `background`, `border`, `ring`, `radius`) while `applyPalette()` / `applyTheme()` dual-write both NSH and upstream Neobrutalism tokens (`main`, `main-foreground`, `secondary-background`, `radius-base`, etc.) at runtime with zero `unknown class` build warnings.

## Installation (`nshm`)

```sh
nsh add github:eeee0717/nsh-neobrutalism
```

`nsh-neobrutalism` depends on the official `nsh-icon` (`^0.2`) and `nsh-icon-lucide` (`^0.2`) packages. For Web builds on macOS, ensure Homebrew `llvm` is installed (`brew install llvm`) and source `scripts/web-env.sh` when cross-compiling `nsh-icon`.

## Quick Start

Call `applyPalette()` before `mount()` for zero-config, zero-warning Neobrutalism styling (no `theme.json` required in your app):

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
    <View class="flex-1 bg-secondary p-6">
      <Card>
        <CardHeader>
          <CardTitle>Neobrutalism Card</CardTitle>
          <CardDescription>Ported from ekmas/neobrutalism-components</CardDescription>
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
        <CardFooter>
          <Button label="Increment" onPress={() => count.update((n) => n + 1)} />
          <Button label="Reverse" variant="reverse" onPress={() => count.update((n) => n + 1)} />
        </CardFooter>
      </Card>
    </View>
  );
}

mount(App);
```

To get typed `token("main")` / `token("secondary-background")` lookups in your own app code, copy [`theme.json`](./theme.json) into your app and reference `"theme": "theme.json"` in `nsh.json`. You can also customize any palette with `applyTheme(paletteInput, overrides)` from `nsh-neobrutalism/theme`.

## Components & Exports (v0.3.0 — 48 Components)

### Package Entry Points (`nsh.json`)

- Barrel: `nsh-neobrutalism`
- Utilities & Theme: `nsh-neobrutalism/theme`, `nsh-neobrutalism/cn`
- Per-component subpaths: `nsh-neobrutalism/<component-kebab>`

### Exported Components

| Category | Components & Subpath |
|---|---|
| Layout & Display | `Alert` (`/alert`), `Avatar` (`/avatar`), `Badge` (`/badge`), `Card` (`/card`), `Carousel` (`/carousel`), `Empty` (`/empty`), `ImageCard` (`/image-card`), `Item` (`/item`), `Kbd` (`/kbd`), `Resizable` (`/resizable`), `ScrollArea` (`/scroll-area`), `Skeleton` (`/skeleton`), `Table` (`/table`) |
| Actions, Navigation & Disclosure | `Accordion` (`/accordion`), `Breadcrumb` (`/breadcrumb`), `Button` (`/button`), `ButtonGroup` (`/button-group`), `Collapsible` (`/collapsible`), `Pagination` (`/pagination`), `Sidebar` (`/sidebar`), `Tabs` (`/tabs`) |
| Overlays & Dialogs | `AlertDialog` (`/alert-dialog`), `Dialog` (`/dialog`), `HoverCard` (`/hover-card`), `Popover` (`/popover`), `Sheet` (`/sheet`), `Tooltip` (`/tooltip`) |
| Menus | `ContextMenu` (`/context-menu`), `DropdownMenu` (`/dropdown-menu`) |
| Form Inputs & Selection | `Calendar` (`/calendar`), `Checkbox` (`/checkbox`), `Combobox` (`/combobox`), `Command` (`/command`), `Field` (`/field`), `Input` (`/input`), `InputGroup` (`/input-group`), `InputOTP` (`/input-otp`), `Label` (`/label`), `RadioGroup` (`/radio-group`), `Select` (`/select`), `Slider` (`/slider`), `Switch` (`/switch`), `Textarea` (`/textarea`), `Toggle` (`/toggle`), `ToggleGroup` (`/toggle-group`) |
| Feedback | `Progress` (`/progress`), `Spinner` (`/spinner`), `Toast` (`/toast`) |

## Showcase & Development

The `examples/showcase` app is a registry-driven multi-component workbench featuring category/milestone filtering, a live 30-palette switcher, and RTL toggle.

```sh
make check        # Type-check root tsconfig.json + examples/showcase
make test         # Run headless nsh/test suite
make dev-macos    # Launch macOS native showcase with hot reload
make preview-web  # Build & serve static Web showcase (nsh package --target web --run)
make dev-web      # Launch Web dev server (note: blocked on nsh 0.9.0 upstream nsh-testing wasm32 bug; use preview-web)
make test-macos   # Run tests + macOS screenshots
make test-web     # Run tests + Web screenshots
```

## License & Attribution

MIT — see [LICENSE](./LICENSE).

Ported from [neobrutalism.dev](https://www.neobrutalism.dev/) ([`ekmas/neobrutalism-components`](https://github.com/ekmas/neobrutalism-components), MIT, Copyright (c) 2023 Samuel Breznjak) and inspired by [shadcn/ui](https://ui.shadcn.com/) (MIT), built on [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) and [`native-shell/nsh-icon`](https://github.com/native-shell/nsh-icon).
