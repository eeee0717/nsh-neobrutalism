# Use official nsh-icon and nsh-icon-lucide for UI icons

Twenty-five of the 63 upstream `ekmas/neobrutalism-components` files import 22 distinct `lucide-react` icons (23 with `Minus` for indeterminate checkboxes), while NSH core provides no `<svg>` intrinsic and forbids static `.svg`/font imports inside TSX `nshm` packages. We will declare the official `native-shell/nsh-icon` crates (`nsh-icon ^0.2` and `nsh-icon-lucide ^0.2`) in `nsh.json` `"dependencies"`, render Chrome Icons directly with `nsh-icon`'s `<Icon>`, and avoid wrapping or re-exporting Lucide icon sets. This gives full 1,818-icon Lucide 1.43.0 parity, release tree-shaking, native `currentColor` inheritance, accessibility support, and zero-Cargo macOS development/packaging (via NSH's pre-linked host) without maintaining a custom vector library.

## Considered Options

- **Bundled pure-TSX `<Canvas>` + `Path2D` subset (~23 icons)**: Keeps all targets free of Rust toolchain dependencies, but duplicates vector definitions and drawing logic that `native-shell/nsh-icon` already provides as an official first-party ecosystem crate.
- **Pure-TSX inline `data:image/svg+xml` on `<Image>`**: Avoids Rust dependencies, but `<Image>` does not inherit `currentColor` automatically (requiring manual `tintColor`) and decodes asynchronously.
- **Alternative `nsh-icon-*` sets (Phosphor, Tabler, Heroicons, Remix)**: Supported by the same `nsh-icon` runtime, but deviates from upstream `neobrutalism-components` visual fidelity; consumers remain free to pass icons from any set into component slots.

## Consequences

- **Toolchain boundary**: `nsh-neobrutalism` stays pure-TSX in source, but carries a transitive dependency on the official Rust `nshm` `nsh-icon`. macOS development and Apple Silicon release packaging require no Cargo build (NSH pre-links `nsh-icon ^0.2`), while Web, iOS, Android, Linux, and Windows builds require a Rust toolchain until NSH pre-links `nsh-icon` on those targets.
- **Public surface**: `nsh-neobrutalism` does not re-export `Icon` or Lucide icon constants; consumers import `<Icon>` from `nsh-icon` and icons from `nsh-icon-lucide` (or any other `nsh-icon-*` set) directly. Every `nsh-icon-lucide` constant is already a `data:image/svg+xml,...` string, so it also plugs directly into `nsh/desktop` `MenuItem.icon`.
- **Styling & special shapes**: Chrome Icons keep `nsh-icon` defaults (`size={16}`, Lucide's `strokeWidth={2}`, inherited `text-*` `currentColor`). Because `nsh-icon-lucide`'s `Circle` has `fill='none'` baked into its SVG URI, filled radio dots (`RadioGroup`, `MenuRadioItem`) render as `<View class="size-2 rounded-full bg-current" />` instead of `<Icon icon={Circle} />`. `Spinner`/`Toast` use `LoaderCircle` with `animate-spin` (to be verified on macOS/Web during prototype validation).
- **Slots & overrides**: Content Icons use open JSX `children` / `JSX.Element` slots. Chrome Icons support per-component optional `JSX.Element` prop overrides (aligned with `nsh/base`'s `indicator`/`searchPrefix`/`clearButton`); v0.1 omits a global `IconProvider` and rejects raw `string` overrides to avoid SVG-URI vs text ambiguity.
- **Terminal TUI**: Terminal TUI is out of scope, so no `ChromeIcon` TUI fallback wrapper is required; components render `nsh-icon`'s `<Icon>` directly.
