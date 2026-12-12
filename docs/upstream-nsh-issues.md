# Upstream `longbridge/nsh` Issues & PR Candidates

Tracks bugs, platform discrepancies, and primitive gaps in `longbridge/nsh` (and `nsh-icon`) discovered while building `nsh-neobrutalism`, so the maintainer can upstream clean fixes and retire local workarounds.

## Logging Protocol (for Agents)

Whenever a session encounters an NSH runtime, compiler, `nsh/base`, or `nsh/test` defect that requires a local workaround:

1. Update the existing entry when there is new evidence and preserve its number. Remove symptoms once an equivalent upstream PR covers them. For partial coverage, keep the remaining symptoms under the same number.
2. Include:
   - **Status**: confirmed defect, capability candidate, pending verification, or fork draft
   - **Affected `nsh` version**: exact version (e.g. `0.9.0`)
   - **Symptom / Repro**: minimal command or TSX snippet
   - **Upstream location & root cause**: crate/file/line if directly observed
   - **Proposed upstream fix**: concrete change for `longbridge/nsh`
   - **Local workaround**: where and how `nsh-neobrutalism` works around it today (so it can be cleaned up later)
3. Highlight any newly added or updated entry in your final response to the user.

---

The December 11, 2026 source and PR review checked official `main` at [`a80eba60784a85e97890a91f7728c1a99082c690`](https://github.com/longbridge/nsh/commit/a80eba60784a85e97890a91f7728c1a99082c690). Independent reproductions used `b579d2e4155dd02fdd3c79fd900d4df1a0fba675` with QuickJS headless, macOS AppKit on Apple Silicon, and Chrome 158 where applicable. Combined fork compatibility verification used `d2ef42c959c80cc36f6373ed61d3dd9a8970cd68`.

## Fork Draft PRs

All nine drafts are open in `eeee0717/nsh` for approval before upstream submission. The combined verification passed all 40 `cargo xtask compat` tests. The Slider draft also passed 25 targeted Rust tests.

| Entry | Change | Fork draft | Files changed | Lines added / deleted |
| --- | --- | --- | ---: | ---: |
| 6 (shadows) | Exposes resolved `boxShadow` layers and colors through `app.viewStyle()` and tests that clearing the style clears the reported shadows. | [#12](https://github.com/eeee0717/nsh/pull/12) | 11 | +177 / −43 |
| 10 | Documents the JSON payload contract of `ToastManager.push` in generated declarations and bilingual guidance. Rich JS payloads can stay in the caller's map keyed by toast ID. | [#5](https://github.com/eeee0717/nsh/pull/5) | 3 | +6 / −2 |
| 12 | Preserves logical focus as an AppKit overlay moves into its panel. A Menu opened with Up restores its trigger on Escape or Return and can be reopened. | [#7](https://github.com/eeee0717/nsh/pull/7) | 4 | +30 / −5 |
| 14 | Keeps the selected slide visible when runtime direction changes in controlled and uncontrolled Carousel modes. Left and Right follow the track's direction. | [#9](https://github.com/eeee0717/nsh/pull/9) | 5 | +113 / −45 |
| 15 (callback order) | Emits focus exits before entries for the same move between controls, including adjacent Carousels. | [#11](https://github.com/eeee0717/nsh/pull/11) | 4 | +36 / −3 |
| 21 | Keeps left and right PlotAxis labels on their physical edges and respects inside/outside placement under RTL. | [#8](https://github.com/eeee0717/nsh/pull/8) | 5 | +63 / −8 |
| 23 | Uses the horizontal Slider track's local direction for single-value and range geometry, pointer hit testing and arrow keys. | [#13](https://github.com/eeee0717/nsh/pull/13) | 10 | +166 / −16 |
| 25 | Suspends CSS snapping during programmatic Web scrolling so Carousel navigation paints intermediate offsets, then restores snapping. | [#6](https://github.com/eeee0717/nsh/pull/6) | 6 | +70 / −5 |
| 33 | Resolves Web Sheet detents against the presented modal viewport in viewport mode and updates them on viewport resize. | [#10](https://github.com/eeee0717/nsh/pull/10) | 8 | +92 / −4 |

---

## Verification Findings

These entries record existing behavior or discrepancies the bare repro did not reproduce.

| Entry | Result |
| --- | --- |
| 3 | Unanchored Overlay `self-center` aligns the cross axis of its default row. Headless, AppKit and Chrome agreed. A full-width row centers its 100-point child at x=250 in a 600-point viewport. |
| 4 | A bare Dialog starts at `(0, 0)` on headless, AppKit and Chrome. The component leaves panel placement to the caller. The local wrapper composes a viewport-filling centering container. |
| 11 | Pointer-opened ContextMenu has no active item before keyboard navigation in the headless and AppKit repros. The reported AppKit auto-focus difference did not reproduce. |
| 19 | A Sheet with a grabber focuses it on open in headless, AppKit and Chrome. Return changes the detent, and the first Tab advances to the body. The no-grabber case remains open in #8. |
| 22 | DataTable kept physical column order in RTL in headless, AppKit and Chrome. The bare headers had eight points of padding per side and no divider overlap. Full column mirroring would be a capability request. |

## Remaining Issues

### 8. Sheet without a grabber misses initial autofocus

- **Status**: Confirmed defect on headless, AppKit and Chrome.
- **Repro**: Tab to the trigger, press Enter to open a bare Sheet with `autoFocus={true}`, no grabber and two focusable TSX children. Focus should enter the first child on open. It remains on the trigger, and the next Tab enters the first child.
- **Observed cause**: The modal root attempts autofocus before the TSX child controls mount. The grabber case in #19 has a focusable stop at that point.
- **Local workaround**: The Sheet showcase test accounts for the extra Tab on real targets.

### 27. Medium-detent Sheet cannot scroll its last row above the pinned footer

- **Status**: Confirmed defect on Chrome and AppKit.
- **Repro**: Open a bare bottom Sheet at `"medium"` with `["medium", "large"]`, a body Scroll and a native footer in an 850×450 viewport. The last row should be reachable above the footer. Chrome reaches its maximum scroll offset of 348 points with the last row at y=597 and the footer at y=402. The AppKit screenshot also shows that the last row cannot be reached.
- **Observed cause**: The panel lays out at the largest detent and translates down at smaller detents. The footer lifts separately, leaving the body Scroll measured against a taller viewport than it presents.
- **Local workaround**: `src/internal/modal.tsx` reserves the offscreen portion at the resting detent below a flexing body Scroll. [Sheet](v1.0-p0-evidence/after/web/sheet.json) · [Drawer](v1.0-p0-evidence/after/web/drawer.json)

### 15. Carousel pointer presses change focus differently across hosts

- **Status**: Reproduced difference. The intended pointer-focus policy and Web behavior still need verification.
- **Repro**: Tab into a Carousel and press its Next control with `app.press()`. Headless emits `onBlur` and the next Left key leaves the index at 1. AppKit keeps focus inside and the next Left moves the index back to 0.
- **Local workaround**: Assert slide index and control bounds without requiring the same focus retention on both hosts.

### 17. Link owns its computed accessibility state

- **Status**: Reproduced on headless, AppKit and Chrome. A merge policy needs a design decision.
- **Repro**: On a `Link` with `href` and `current={true}`, pass `accessibilityState={{ selected: true, current: "page" }}`. Inspection reports `selected: false` because `Link` builds its state from `current` and defaults.
- **Design**: The base component guidance assigns roles and state to component roots. Any caller-state merge needs precedence rules for fields the component derives. [Component design](https://github.com/longbridge/nsh/blob/a80eba60784a85e97890a91f7728c1a99082c690/docs/dev/components.md) · [Link source](https://github.com/longbridge/nsh/blob/a80eba60784a85e97890a91f7728c1a99082c690/crates/nsh-base/src/link.rs)
- **Local workaround**: `PaginationLink` applies the active visual classes explicitly.

### Capability Candidates

#### 7. `nshm` cannot auto-register default theme tokens, augment `tokens.d.ts`, or restrict default Tailwind scales on `nsh add`

- **Status**: Candidate (RFC / enhancement)
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom / Repro**: Installing a component library `nshm` via `nsh add` does not register its theme tokens into the host app's `.nsh/types/nsh/tokens.d.ts`, causing `unknown class` build warnings if the library references custom token names without the consumer manually adding `theme.json`. Additionally, because NSH's Tailwind utility parser lives in the Rust compiler (`nsh-core`), a design-system `nshm` cannot disable or reset default color scales (`bg-gray-100`), blurred shadows (`shadow-md`), or off-system radii (`rounded-lg`) at compile time the way Tailwind CSS v4 themes do.
- **Proposed upstream fix**: Allow `nshm` manifests to declare default theme tokens / token schema or merge package `theme.json` defaults into `.nsh/types`, and optionally configure allowed/disabled utility namespaces.
- **Local workaround**: Library components target built-in NSH theme slots (`bg-primary`, `bg-secondary`, `rounded-(--radius)`, `shadow-[4px_4px_0_0_var(--border)]`) while `applyPalette()`/`applyTheme()` dual-write both NSH and Neobrutalism tokens at runtime (`docs/adr/0002-package-theme-customization-contract.md`), and `lint/` (`no-raw-tokens` / `no-restyle`) enforces scale restrictions statically in TSX.

#### 9. `nsh/base` `Sheet`: `SheetProps` omits `backdropTestID`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `SheetProps`)
- **Symptom / Repro**: Unlike `nsh/base` `DialogProps` (which exposes `backdropTestID`), `SheetProps` exposes `backdropClass` and `backdropStyle` without a `backdropTestID` prop, and its backdrop view sets `accessibility_elements_hidden(true)` with no label or role. As a result, headless `nsh/test` has no direct selector for pressing the backdrop.
- **Proposed upstream fix**: Add `backdropTestID?: string` to `nsh/base` `SheetProps` and forward it to the backdrop view, matching `DialogProps`.
- **Local workaround**: In `examples/showcase/tests/sheet.test.tsx`, `pressSheetBackdrop()` attempts to press a covered background control; on real macOS the synthesized pointer click hits the backdrop directly, while in headless mode `ERR_NSH_TEST_COVERED` reports the covering `view:<id>` backdrop node, which is then pressed at an uncovered corner.

#### 20. Headless `nsh/test` `app.layout()` and `app.viewStyle()` do not reflect live `Animated` `transform` values under manual clock (`{ clock: {} }`)

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless with `{ clock: {} }`)
- **Symptom / Repro**: When driving a view's `style={{ transform: [{ translateX: offset }] }}` via `Animated.loop(Animated.timing(offset, ...))` under `open(..., { clock: {} })`, advancing the manual clock with `app.clock!.runFor(ms)` updates `offset.getValue()` / `offset.stop()` accurately on the UI-thread animation state, but `app.layout(selector)` returns only the pre-transform layout box (as documented for `ViewRef.measure` in `types.d.ts`) and `app.viewStyle(selector)` exposes neither `transform` nor mid-animation values. As a result, pure external headless tests cannot observe `Animated` `translateX` progress or `AnimatedValue.stop()` freeze/resume offsets via `app.layout()` or `app.viewStyle()` alone.
- **Proposed upstream fix**: Expose resolved animated/transform properties (or an opt-in `animatedLayout` / `transform` inspection field) in `nsh/test` `ViewLayout` or `ViewStyle` during manual-clock runs.
- **Local workaround**: `MarqueeProps` in `src/components/Marquee.tsx` accepts an optional `offsetValue?: AnimatedValue` prop (paralleling `nsh` `ScrollProps.scrollValue`), which `examples/showcase/tests/fixtures/marquee.tsx` inspects via `getValue()` during manual-clock `pauseOnHover` tests.
- **Audit result**: At 500 ms, `getValue()` returned approximately 47.13 while `app.layout()` continued to report x=20. Presented Sheet content clipping is tracked separately in #27.

#### 24. Sheet exposes native detents and gestures but keeps its opening and closing timing internal

- **Status**: Candidate (enhancement).
- **Affected `nsh` version**: `0.9.0 (24aaed6)`.
- **Symptom / repro**: Open and close a bottom or side Sheet with normal motion. The public `SheetProps` has panel and backdrop style slots plus detent configuration. The timings of the containing sheet motion cannot be configured through them. The reference Sheet uses 500 ms on open and 300 ms on close. The reference Drawer uses a 450 ms entrance and a release-sensitive exit.
- **Upstream location**: `nsh-base/src/sheet.rs:38–132,238` constructs the native Sheet motion. `nsh-base/src/popup.rs:547–548,691–693,758–759` sets 280 ms/ease-out for entry and 200 ms/ease-in for exit. These timing controls differ from the detent spring.
- **Proposed fix**: Expose optional enter/exit timing and easing on `SheetProps`. Preserve the current defaults, reduce-motion behavior and interruption semantics. Document how the options apply when a gesture or detent operation starts during an entry or exit.
- **Local impact**: `Sheet` and `Drawer` retain native modal focus handling, gestures and detents per ADR-0003. Their wrappers currently inherit these timings. Their short-window content/footer bugs are tracked separately in the component audit. [Sheet motion evidence](v1.0-fidelity-evidence/b3/sheet) · [Drawer motion evidence](v1.0-fidelity-evidence/b3/drawer)

#### 26. Multi-month Calendar puts every month caption in a shared header

- **Status**: Candidate (composition enhancement).
- **Affected `nsh` version**: `0.9.0`.
- **Symptom / repro**: Use two months, a wrapping `bodyClass` and a container that fits one seven-day grid. Both months remain selectable. Their titles stay together in the navigation header across the top.
- **Upstream location**: `nsh-base/src/calendar.rs` constructs the titles and arrows together in `calendar_view`; `month` constructs the weekday and date rows. `CalendarProps` exposes item, header and month styles.
- **Proposed fix**: Offer a caption inside each month group, preserving the shared paging/selection model, keyboard navigation and custom item renderers.
- **Local handling**: The docs give two 252px grids, the 8px gutter and the calendar frame 540px in the desktop Range preview. The wrapper keeps the grids compact when stacked. Captions still occupy the native shared header. [Month bounds and selection](v1.0-p0-evidence/after/web/calendar.json)

#### 28. Native non-modal Sheet

A bare `Sheet modal={false}` remains modal on AppKit and Chrome, blocking background presses, scrolling and focus. The local **Drawer → Non Modal** preview uses an `Overlay`. Review split out the non-modal Sheet proposal, and the final merge contained only `List onPrefetch`. The PR review found no separate equivalent Sheet PR. [Upstream #5276](https://github.com/longbridge/nsh/pull/5276)

#### 29. Context menu placement cannot be requested per trigger

`ContextMenuProps` in NSH 0.9.0 (`24aaed6`) exposes `onPosition`, `margin` and `offset`. `ContextMenu` in `crates/nsh-base/src/menu.rs` sets `Surface.placement` to `Bottom` and flips when space is limited. The original **Context Menu → Sides** example explicitly requests top, right, bottom and left. The NSH example uses `View`'s context-menu and long-press events to open a controlled `Menu` from a one-point anchor at the pointer. `Menu` handles placement and collision fallback. An optional `placement` prop on `ContextMenu` defaulting to `Bottom` would let the example use the native context-menu trigger directly.

#### 31. The Web player lifecycle is tied to the page

The NSH Web player registers window input, environment and viewport listeners when it loads. `stop()` and `reset()` stop the app but leave those listeners installed for the next run in the same player. The documentation site reuses idle players across previews so client-side route changes can reuse these listeners and the WASM instance. A disposal method for the player would let the site release those resources when a preview unmounts permanently.

#### 32. Nested Sheets have no parent stack geometry

Each nested `nsh/base` Sheet has a separate modal layer but they share the same edge and dimensions. Each also draws a backdrop. The **Drawer → Nested** preview keeps the native focus and dismissal of each sheet, dims the page once, and uses the stack depth to offset and scale the parent panels.

#### 34. Progress value changes need a layout animation

`nsh/base` Progress applies determinate `value` as the fill's layout width. A `transition-all` indicator class does not animate that layout change in the Web player. The wrapper requests `ViewRef.animateLayout()` on the track or fill when the determinate value changes. This keeps the native progress semantics, and reduced-motion mode uses the updated width immediately.

#### 36. OTP caret and separator customization

`nsh/base` OtpInput supplies the cells and its own blinking caret. The wrapper can style the caret at 1×16 points but has no option for its blink curve or for the contents between groups. The `showSeparators` layout overlays non-interactive dots while the same input handles paste and completion across all groups.

#### 37. Unanchored overlays are positioned within embedded Web players

NSH 0.9.0 Web moves dialogs and anchored overlays into the browser's top layer in viewport mode. In Chrome, a bare unanchored overlay still used the bottom and right edges of a 320×200 player inside an 800×1000 browser viewport. The anchored control entered the top layer. The documentation fixes the toast examples to the page viewport with CSS and retains the NSH stack's sizing, motion and dismiss handling. [Upstream #2257 (anchored overlays)](https://github.com/longbridge/nsh/pull/2257)

#### 38. Web multiline Input has no user-resize option

On NSH `0.9.0 (24aaed6)`, Chromium computes `resize: none` for the `<textarea>` rendered by a multiline Input. The original Textarea examples use `resize: vertical`. NSH's Web stylesheet sets the value and the public Input props provide no resize mode. An opt-in resize mode should feed the user's height back into NSH layout so content below the editor moves with it. The documentation uses the original initial height and keeps the editor's multiline input and inner scrolling.

#### 40. Slider clips thumbs when the rail clips its fill

**Status** — Submitted upstream as an opt-in range clipping improvement. [PR #5625](https://github.com/longbridge/nsh/pull/5625) is open for review as of December 11, 2026.

On NSH 0.9.0 (`24aaed6`), a Slider with a 12px `indicatorClass` rail and `overflow-hidden` shows only a 12px slice of each 20px thumb. In `crates/nsh-base/src/slider.rs`, the range and the thumbs are children of the same indicator view. The library leaves this view unclipped and rounds the range itself. A separate clipped rail surface and an edge-alignment option would allow the filled range to follow the track shape while the thumbs and their focus rings remain visible.

#### 41. Layout styles do not support flex item `order`

NSH 0.9.0 (`24aaed6`) does not expose CSS flex item `order` in `ViewStyle` or parse `order-first` and `order-last`. The original Input Group uses these utilities to put its addons before or after the input regardless of declaration order. The docs samples declare leading addons before the field and trailing addons after it.

#### 42. Grid row spans can replace an earlier row start

**Status** — Submitted upstream as a documentation fix. [PR #5615](https://github.com/longbridge/nsh/pull/5615) is open for review as of December 11, 2026.

In NSH 0.9.0 (`24aaed6`), `col-start-2 row-start-1 row-span-2` leaves `CardAction` horizontally aligned in column two but places it below the title row. The `row-span` utility writes `GridRow` as a shorthand and replaces the earlier `GridRowStart`. `CardAction` uses `row-[1_/_3]` to request the start and end in one declaration. The direct header composition is covered by the macOS Card fixture and the Web spacing preview.

#### 43. Tooltip keyboard dismissal and macOS focus

**Status** — Submitted upstream as a documentation fix. [PR #5611](https://github.com/longbridge/nsh/pull/5611) is open for review as of December 11, 2026.

On NSH 0.9.0 (`24aaed6`), pressing Escape while a bare Web tooltip is open leaves it visible. The documented macOS primitive opens on pointer hover. The NSH Neobrutalism wrapper listens for Escape while a tooltip is open and lets the key reach the rest of the app. Its interactive documentation examples use focusable views with the Button styles to request a tooltip on macOS focus, as `nsh/base` Button does not expose `onFocus` or `onBlur`. The documentation host forwards Escape to its mounted Tooltip previews so a hover-opened tooltip also closes when a different preview has keyboard focus.

#### 44. Fragment links resolve against the embedded player asset path

**Status** — Fixed locally in the documentation preview.

The preview used to pass `/native/` as the site's `baseURL`, which resolved `href="#link-component"` to `/native/#link-component`. The host now passes `/native/` as `assetBase`, and the example uses a plain `#link-component` link. Chromium checks confirmed mouse and Enter activation on `/docs/breadcrumb/`, preservation of the page's query string, and successful loading of packaged preview resources.

#### 45. Resizable dividers lack desktop keyboard stops

**Status** — Submitted upstream as a keyboard accessibility improvement. [PR #5612](https://github.com/longbridge/nsh/pull/5612) is open for review as of December 11, 2026.

NSH 0.9.0 (`24aaed6`) exposes each automatic divider as an adjustable accessibility element, with pointer dragging and accessibility increment/decrement actions. In Chrome the divider has no Tab stop, and Arrow keys leave the panel position unchanged. The Resizable documentation sample adds focusable controls at the two boundaries and applies keyboard steps through panel `size` while the primitive continues to handle drags. The primitive can expose Tab focus and axis-specific Arrow keys through its existing resize calculation.

#### 46. Table captions and column sizing use ordinary flex layout

NSH 0.9.0 (`24aaed6`) lays out Table children in declaration order and gives each row independent flex sizing. The base primitive does not support bottom-caption placement or column spans. NSH Neobrutalism exposes a `caption` slot below the frame in the shared scroll area. The docs use matching column classes and a growing Total cell to keep the amount aligned with the header and body.

#### 47. Plot has no initial tooltip index

On NSH 0.9.0 (`24aaed6`), a Plot with `tooltipContent` starts without a hovered row. Its public props report pointer and keyboard changes with `onHoverChange` but expose no initial or controlled index. The Charts tooltip examples render a shared callout initialized to the second row and then update it from the Plot's pointer and keyboard events. An optional initial index would let the demo use the primitive's tooltip renderer from the first render.

#### 48. Bar paints its fill without a per-bar outline

On NSH 0.9.0 (`24aaed6`), the Web preview shows rounded filled bars even when `Bar` receives `stroke-border stroke-2`. The bar painter in `crates/nsh-base/src/plot/bar.rs` fills the bar path without stroking it. The gallery keeps Plot's scales and input handling and paints the bars with NSH Canvas so the outlines and square stack joins match the reference. A stroke pass over the native bar path would remove the gallery-specific paint step.

#### 49. Area and Line expose step-after but lack midpoint steps and monotone curves

NSH 0.9.0 (`24aaed6`) exposes `natural`, `linear` and `stepAfter` in `nsh/base/plot`. The reference Step charts change levels halfway between samples. The gallery adds two points at each midpoint for Step and samples monotone cubic segments for the Multiple and Interactive lines, while keeping the original rows for axes and tooltips. Exposing midpoint steps and monotone interpolation would avoid the gallery-specific sampling.

#### 50. Plot keyboard bindings can be lost after reusing an embedded Web player

With NSH `0.9.0 (24aaed6)` in Chrome, switching chart groups in place releases preview players to the docs pool and restarts them for the new group. After switching from Area to Bar, the Interactive Bar preview accepted the Mobile button press and pointer hover, but Home and End were handled as scroll keys instead of moving the Plot tooltip. Loading the same Bar preview in a fresh document restored both keys. The chart categories use separate document navigations so their previews start in a fresh player pool. The reset lifecycle still needs an isolated upstream repro.

#### 51. install.sh removes ~/.nsh/target while .built markers reference $NSH_HOME/target

On NSH `0.9.0 (24aaed6)`, compiled `nsh-icon` runner binaries and Cargo artifacts are stored under `~/.nsh/target` and referenced by `$NSH_HOME/target/...` paths inside `~/.nsh/builds/<hash>/.built/*.json`. However, `nsh.dev/install.sh`'s `place()` moves `~/.nsh` to `~/.nsh.old` and only carries over `nshms`, `builds`, and `source` when replacing the directory, discarding `~/.nsh/target`. If CI restores `~/.nsh/builds` before running `install.sh` (or omits `~/.nsh/target`), `nsh check` and `nsh test` rebuild the Rust crates from scratch on every run (~5–10 minutes). Official CI workflows avoid this by installing NSH via `native-shell/setup-nsh@v1` into `$RUNNER_TOOL_CACHE` and pinning `CARGO_TARGET_DIR` outside `~/.nsh` so `actions/cache@v4` preserves the compiled Cargo artifacts and prebuilt NSH runtimes cleanly.

## Independent Review of Entries 38–46

Verified on December 11, 2026 at official `main` [`402dad1d24faf2592ea98ef8056a392b3016ba2e`](https://github.com/longbridge/nsh/commit/402dad1d24faf2592ea98ef8056a392b3016ba2e), using the headless runner, Chromium 158, and AppKit on macOS 27.0.1 for entries 42, 43 and 45. The fixtures import NSH and `nsh/base` directly. The Web probe reads computed styles and link URLs from the rendered browser DOM.

| Entry | Result on the reviewed revision |
| --- | --- |
| 38 | **Capability gap.** A bare multiline `nsh/base` Input renders a `<textarea>` with computed `resize: none` in Chromium. The Web stylesheet sets it and the public Input props have no resize mode. |
| 40 | **Composition limitation.** Chromium measures a 20 pt thumb with 12 pt visible under a 12 pt `overflow-hidden` indicator. The same thumb has all 20 pt visible with the indicator unclipped. Keeping fill clipping separate from the thumb is a capability proposal. |
| 41 | **Capability gap.** `order-first` and `order-last` emit unknown-class warnings. The two bare flex children stay in declaration order at `x=16` and `x=46` in headless and Chromium, including when the first child is passed `style.order`. |
| 42 | **Documented cascade with a Tailwind portability difference.** Once the first cell in column two is occupied, `row-start-1 row-span-2` moves the span down 40 pt (`y=47` → `87`). Moving `row-start-1` to the end or using `row-[1_/_3]` restores `y=47` and the 80 pt span. NSH applies later classes last, and `row-span` sets both row boundaries. |
| 43 | **Documentation discrepancy.** Tab applies `focus-visible:` to the bare `Button` and `View` in both hosts. It shows their tooltips in Chromium. AppKit leaves them closed, following the intentional macOS/iOS policy in [upstream #3823](https://github.com/longbridge/nsh/pull/3823). Hover opens the tooltip in both hosts. Escape leaves it open under [upstream #4163](https://github.com/longbridge/nsh/pull/4163), and pointer exit dismisses it. Both the [Tooltip guide](https://github.com/longbridge/nsh/blob/402dad1d24faf2592ea98ef8056a392b3016ba2e/website/elements/tooltip.md) and the [common props guide](https://github.com/longbridge/nsh/blob/402dad1d24faf2592ea98ef8056a392b3016ba2e/website/elements/index.md#tooltips) still describe focus-triggered tooltips on every device. |
| 44 | **Embedding configuration.** With only an asset base of `/audit-assets/`, Chromium resolves the bare fragment to the current page (`/#heading`). Setting the site base to `/native/` resolves it to `/native/#heading`; the asset base still reads `/audit-assets/`. The preview passes its asset directory as `baseURL`, the option NSH treats as the site's navigation base. NSH already accepts a separate `assetBase`. [Web options](https://github.com/longbridge/nsh/blob/402dad1d24faf2592ea98ef8056a392b3016ba2e/website/docs/web.md) |
| 45 | **Keyboard accessibility gap.** The bare divider is `adjustable`, but Tab moves directly from the preceding button to the following button in headless, Chromium and AppKit. Right leaves the panel at 100 pt. In Chromium and AppKit, dragging the same handle by 35 pt expands the panel to 135 pt. |
| 46 | **Documented composition.** A caption declared first stays above the rows. With 70 pt and 110 pt leading cells, the second header and body cells start at `x=86` and `126` in both headless and Chromium. The static `Table` applies row-level flex layout and has no shared column-sizing or spanning API. |
