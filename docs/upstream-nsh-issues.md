# Upstream `longbridge/nsh` Issues & PR Candidates

Tracks bugs, platform discrepancies, and primitive gaps in `longbridge/nsh` (and `nsh-icon`) discovered while building `nsh-neobrutalism`, so the maintainer can upstream clean fixes and retire local workarounds.

## Logging Protocol (for Agents)

Whenever a session encounters an NSH runtime, compiler, `nsh/base`, or `nsh/test` defect that requires a local workaround:

1. Append a new entry under the matching section below (or update an existing entry if new evidence arrives).
2. Include:
   - **Status**: `Ready for PR` | `Candidate` | `Submitted` | `Fixed Upstream`
   - **Affected `nsh` version**: exact version (e.g. `0.9.0`)
   - **Symptom / Repro**: minimal command or TSX snippet
   - **Upstream location & root cause**: crate/file/line if directly observed
   - **Proposed upstream fix**: concrete change for `longbridge/nsh`
   - **Local workaround**: where and how `nsh-neobrutalism` works around it today (so it can be cleaned up later)
3. Highlight any newly added or updated entry in your final response to the user.

---

## Ready for PR

### 1. `nsh-testing v0.9.0` fails to compile on `wasm32-unknown-unknown` (`nsh dev --target web` / `nsh test --target web`)

- **Status**: Ready for PR
- **Affected `nsh` version**: `0.9.0`
- **Symptom / Repro**:
  - In any app depending on a Rust `nshm` (e.g., `nsh-icon`), running `nsh dev --target web` or `nsh test --target web` enables `nsh-platform-web/dev`, which pulls in `nsh-testing 0.9.0` (`features = ["agent"]`) on `wasm32-unknown-unknown`.
  - Fails with `error[E0599]: &screen::Screen is not an iterator` in `nsh-testing-0.9.0/src/screen.rs:2789:14` inside `hit_pointer_for`.
- **Upstream location & root cause**:
  - `nsh-testing/src/screen.rs` lines `3128-3129`: `Screen::chain(&self, id: NodeId) -> Vec<NodeId>` is gated with `#[cfg(not(target_arch = "wasm32"))]`, while `Screen::hit_pointer_for` (lines `2787-2793`) is compiled on `wasm32` and calls `self.chain(target)`.
- **Proposed upstream fix**:
  - Remove `#[cfg(not(target_arch = "wasm32"))]` from `Screen::chain` in `nsh-testing/src/screen.rs` (it is pure `self.nodes` tree traversal with no non-wasm dependencies).
- **Local workaround**:
  - Use `make preview-web` (`nsh package --target web --run`, which uses `nsh-platform-web/browser` without `nsh-testing`) and CI `pages.yml` (`nsh package --target web`). `make test-web` is temporarily waived on `nsh 0.9.0` in Spec `#22`.
- **2026-12-10 release audit**: Reproduced the same `E0599` with `nsh 0.9.0 (24aaed6)` at `nsh-testing/src/screen.rs:2789`. The packaged Showcase built and ran in Chrome. The audit compares browser interactions on that package with the real macOS fixtures. [Web test failure](v1.0-fidelity-evidence/shared/test-web.log) · [Web package build](v1.0-fidelity-evidence/shared/package-web.log)

---

## Submitted Upstream

### 2. Scoped `transition` behavior on palette / property updates

- **Status**: Submitted (PR opened upstream by maintainer)
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom**: `transition-all` caused noticeable color lag during runtime palette switches (`setTheme`) and interacted poorly with Neobrutalist hard shadows.
- **Local workaround**: Components scope transitions to `150ms` `transform, box-shadow` (or `transform`) via `ViewStyle` and avoid `transition-all` (`docs/adr/0004-visual-interaction-contract.md`).

---

## Candidates (Evaluate for Upstream Issue / PR)

### 3. Unanchored `<Overlay>` with `self-center` left-aligns on macOS

- **Status**: Candidate
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom / Repro**: Placing `class="self-center"` on a horizontally centered unanchored `<Overlay>` (e.g. `Toaster` at `topCenter` / `bottomCenter`) docks to the left edge on macOS.
- **Proposed upstream fix**: Align macOS `Overlay` root cross-axis layout with Web/CSS fixed positioning so `self-center` centers horizontally.
- **Local workaround**: Use `left-0 right-0 items-center` (`docs/adr/0004-visual-interaction-contract.md`).

### 4. `nsh/base` `Dialog` panel docks to `(0, 0)` instead of centering in viewport

- **Status**: Candidate
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom / Repro**: A bare `<Dialog>` panel renders at top-left `(0, 0)` unless wrapped in an explicit viewport-filling centering container.
- **Proposed upstream fix**: Document or provide a default centered backdrop/container convention in `nsh/base` `Dialog`.
- **Local workaround**: `Dialog` and `AlertDialog` wrap panel content in an explicit centering overlay container (`docs/adr/0004-visual-interaction-contract.md`, Spec `#22`).

### 5. `AccessibilityRole` omits `"status"`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0`
- **Symptom / Repro**: NSH's `AccessibilityRole` union does not include `"status"` (ARIA live status region), preventing `Spinner` or live status banners from declaring `role="status"`.
- **Proposed upstream fix**: Add `"status"` to `AccessibilityRole` and map it to platform accessibility traits (`NSAccessibilityGroupRole` / ARIA `role="status"`).
- **Local workaround**: `Spinner` uses `role="progressbar"` with `accessibilityState={{ busy: true }}` and default `accessibilityLabel="Loading"` (Spec `#22`).

### 6. Headless `nsh/test` `viewStyle()` omits border, shadow, and radius fields

- **Status**: Candidate
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom / Repro**: `viewStyle()` in `nsh/test` does not expose `borderWidth`, `borderColor`, `boxShadow`, or `borderRadius`, preventing headless visual-contract assertions.
- **Proposed upstream fix**: Expose resolved border/shadow/radius properties on `nsh/test` `viewStyle()`.
- **Local workaround**: Test `*Variants()` class outputs in pure contract tests (`tests/contracts.test.ts`) and verify rendered borders/shadows via real-target `snap()` screenshots (`docs/adr/0005-showcase-and-verification-bar.md`).

### 7. `nshm` cannot auto-register default theme tokens or augment `tokens.d.ts` on `nsh add`

- **Status**: Candidate (RFC / enhancement)
- **Affected `nsh` version**: `0.8.1` / `0.9.0`
- **Symptom / Repro**: Installing a component library `nshm` via `nsh add` does not register its theme tokens into the host app's `.nsh/types/nsh/tokens.d.ts`, causing `unknown class` build warnings if the library references custom token names without the consumer manually adding `theme.json`.
- **Proposed upstream fix**: Allow `nshm` manifests to declare default theme tokens / token schema or merge package `theme.json` defaults into `.nsh/types`.
- **Local workaround**: Library components target built-in NSH theme slots (`bg-primary`, `bg-secondary`, `rounded-(--radius)`, `shadow-[4px_4px_0_0_var(--border)]`) while `applyPalette()`/`applyTheme()` dual-write both NSH and Neobrutalism tokens at runtime (`docs/adr/0002-package-theme-customization-contract.md`).

### 8. `nsh/base` `Sheet`: `autoFocus={true}` discrepancy between headless and real macOS

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: When opening `<Sheet open={open()} autoFocus={true}>` from keyboard (`Tab` -> `Enter`), headless `nsh test` focuses the panel's first stop immediately on open, whereas real macOS (`nsh-platform-macos 0.9.0`) keeps `NSWindow` focus on the background trigger behind the dimmed backdrop until the user presses `Tab`. Once `Tab` is pressed on macOS, focus enters the sheet panel, traps strictly inside the modal stops, and restores cleanly to the trigger on `Escape`.
- **Proposed upstream fix**: Move `NSWindow` first-responder focus into the `Sheet` panel's first focusable node immediately on open when `autoFocus={true}`, matching headless `nsh test` and `Dialog`.
- **Local workaround**: Forward `autoFocus={own.autoFocus ?? true}` cleanly to `nsh/base` `Sheet`, render the top-right close button first in JSX (with `zIndex: 10`) so tree Tab order matches macOS AppKit's top-to-bottom spatial key-view loop, and guard the initial modal-entry `Tab` on real targets via `isRealTarget(app)` in `examples/showcase/tests/sheet.test.tsx`.

### 9. `nsh/base` `Sheet`: `SheetProps` omits `backdropTestID`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `SheetProps`)
- **Symptom / Repro**: Unlike `nsh/base` `DialogProps` (which exposes `backdropTestID`), `SheetProps` exposes `backdropClass` and `backdropStyle` without a `backdropTestID` prop, and its backdrop view sets `accessibility_elements_hidden(true)` with no label or role. As a result, headless `nsh/test` has no direct selector for pressing the backdrop.
- **Proposed upstream fix**: Add `backdropTestID?: string` to `nsh/base` `SheetProps` and forward it to the backdrop view, matching `DialogProps`.
- **Local workaround**: In `examples/showcase/tests/sheet.test.tsx`, `pressSheetBackdrop()` attempts to press a covered background control; on real macOS the synthesized pointer click hits the backdrop directly, while in headless mode `ERR_NSH_TEST_COVERED` reports the covering `view:<id>` backdrop node, which is then pressed at an uncovered corner.

### 10. `nsh/base` `ToastManager` serializes `value` across the JS/Rust boundary

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `ToastManager`)
- **Symptom / Repro**: `ToastManager.push(id, value, opts)` serializes `value` across the JS/Rust boundary, dropping `Infinity` to `null` and stripping closures (`action.onPress`, `onDismiss`) and JSX elements (`title`, `description`, `icon`).
- **Proposed upstream fix**: Store JS toast payloads in a JS-side map keyed by `id` inside `nsh/base` `ToastManager` (or document `value` as JSON-serializable data only).
- **Local workaround**: `createToastManager()` in `src/internal/toast-manager.ts` (re-exported from `src/components/Toast.tsx`) keeps rich `ToastData` payloads in a JS-side `Map<string, ToastData>`, passes only `data.id` to Rust, and prunes entries in sync with `advance().removed` and `dispose()`.

### 11. `nsh/base` `ContextMenu` `rightClick` auto-focus discrepancy between headless and real macOS

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: Opening `<ContextMenu>` via pointer `rightClick` leaves keyboard focus unset in headless `nsh test` until `Home` or `ArrowDown` is pressed, whereas real macOS (`nsh-platform-macos 0.9.0`) immediately focuses the first enabled item.
- **Proposed upstream fix**: Align initial menu-item focus after pointer-triggered `ContextMenu` open across headless `nsh test` and `nsh-platform-macos`.
- **Local workaround**: In `examples/showcase/tests/context-menu.test.tsx`, press `Home` after `rightClick` before `ArrowDown` so keyboard navigation starts deterministically on the first enabled item on both targets.

### 12. `nsh/base` `Menu` opened via `ArrowUp` loses trigger focus restoration on close on real macOS

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: When a focused `<Menu>` trigger is opened via `ArrowUp` (focusing the last enabled item) and then closed via `Escape` or `Enter` item selection, headless `nsh test` restores keyboard focus to the trigger button, whereas real macOS (`nsh-platform-macos 0.9.0`) leaves `NSWindow` focus unset so subsequent trigger keys (`ArrowDown` / `ArrowUp`) no longer re-open the menu. Menus opened via `Enter`, `Space`, or `ArrowDown` restore trigger focus properly on macOS.
- **Proposed upstream fix**: Ensure the `ArrowUp` trigger-open path in `nsh/base` `Menu` captures and restores the trigger's focus target identically to the `Enter`, `Space`, and `ArrowDown` open paths on `nsh-platform-macos`.
- **Local workaround**: In `examples/showcase/tests/dropdown-menu.test.tsx`, verify `Enter`, `Space`, and `ArrowDown` trigger-open + focus restoration first, then run the `ArrowUp` trigger-open + last-item selection assertion as the final keyboard sequence on that trigger.

### 13. `nsh/base` `Combobox` `Home` and `End` keys do not move list highlight while input has focus

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `Combobox`)
- **Symptom / Repro**: `nsh/base` `Combobox` JSDoc documents `"The keys move the highlight (Up, Down, Home, End, Page Up and Down)"`, but when the popup list is open with focus inside the `Combobox` `<Input>`, pressing `Home` or `End` is consumed by the input's line-cursor editing keymap and leaves the highlighted list item unchanged (whereas `PageUp` and `PageDown` move the highlight to the first/last enabled item).
- **Proposed upstream fix**: Allow `Home` and `End` to jump the highlighted list item in `nsh/base` `Combobox` while the popup is open (at least when the query is empty or before falling through to text cursor movement), or update JSDoc if `PageUp`/`PageDown` are the intended bound jumps while editing.
- **Local workaround**: In `examples/showcase/tests/combobox.test.tsx`, assert `PageDown` (jumps to last item) and `PageUp` (jumps to first item) alongside `ArrowUp`, `ArrowDown`, `Enter`, `Cmd+Enter`, and `Escape`.

### 14. `nsh/base` `Carousel` RTL `ArrowLeft`/`ArrowRight` key mapping does not reverse to match JSDoc

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `Carousel`, headless `nsh test` & `nsh test --target macos`)
- **Symptom / Repro**: Under `style={{ direction: "rtl" }}`, `Carousel` reverses slide layout (`rtl1.x < rtl0.x`) and control order (`CarouselPrevious` to the right of `CarouselNext`), and `base.d.ts` JSDoc documents `"in a right-to-left layout, where the slides run from the right, Right and Left"` move to previous and next slide. However, on both headless `nsh test` and `nsh test --target macos`, `ArrowRight` still advances `0 -> 1` (next) and `ArrowLeft` still decrements `1 -> 0` (previous).
- **Proposed upstream fix**: Flip `ArrowLeft`/`ArrowRight` slide stepping in `nsh/base` `Carousel` when the carousel layout direction is RTL (matching its JSDoc and native horizontal RTL scroll semantics), or update the JSDoc if logical-order keys were intended.
- **Local workaround**: `src/components/Carousel.tsx` maps logical slide indices and previous/next controls to the native track's physical order for horizontal RTL. It reads the inherited layout direction from a small noninteractive layout marker. The Showcase keeps the demo mounted while its direction changes. Verify the selected page against the card hit at the viewport center, plus Previous, Next, Home and End, before removing this mapping. [Web RTL evidence](v1.0-p0-evidence/after/web/carousel.json)
- **2026-12-10 release audit**: Runtime RTL also displays the wrong slide before a key is pressed. In a bare four-slide horizontal Carousel on packaged Web, navigate to logical page 4 and flip the ancestor direction. The readout stays on 4, Next remains disabled, and the visible center hits page 1. Controlled and uncontrolled modes both reproduce. `nsh-base/src/carousel.rs:149–152,285–315` sorts positions by physical origin and indexes that list by the logical page. The equal-width snap list stays `[0,320,640,960]` when the slide order reverses. Map stable slide identity to its physical offset on re-layout and verify the reverse mapping after navigation. This Web observation extends the earlier keyboard repro. [Bare repro and source locations](v1.0-fidelity-evidence/b5/carousel/bare-web-repro.json) · [Frame traces](v1.0-fidelity-evidence/b5/carousel/bare-web-traces.json)

### 15. `nsh/base` `Carousel` `onBlur` fires after adjacent `Carousel` `onFocus` and `app.press` focus differs between headless and macOS

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `Carousel`, `nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: When tabbing directly from one `Carousel` into another, the previous `Carousel`'s `onBlur` callback can fire after the next `Carousel`'s `onFocus` callback. Additionally, pressing a `CarouselNext` control via `app.press()` blurs the `Carousel` in headless `nsh test` (`onBlur` fires), whereas on `nsh test --target macos` focus remains inside the `Carousel` (`onBlur` does not fire).
- **Proposed upstream fix**: Dispatch `onBlur` before `onFocus` on focus transitions between `Carousel` instances, and align pointer-press focus retention across headless `nsh test` and `nsh-platform-macos`.
- **Local workaround**: Track per-carousel focus signals in `examples/showcase/tests/fixtures/carousel.tsx` and assert slide index / disabled bounds after `app.press("id:car-rtl-next")` without assuming focus-blur vs focus-retain parity across targets.

### 16. `nsh/base` `Pagination` unused item pool slots become visible if `itemClass` includes `flex`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `Pagination`)
- **Symptom / Repro**: Passing a Tailwind display utility such as `flex` or `flex-row` inside `Pagination`'s `itemClass` (for example `"flex items-center justify-center border-2 ..."`) overrides `display: none` on unused slots in `nsh/base` `Pagination`'s internal 15-slot item pool, rendering empty bordered boxes for truncated pages and `compact` mode.
- **Proposed upstream fix**: Apply `display: none` / visibility hiding after `itemClass` (or omit rendering unused pool slots) in `nsh/base` `Pagination`.
- **Local workaround**: `DATA_ITEM_CLASSES` in `src/components/Pagination.tsx` omits `flex` / `flex-row` (relying on `nsh/base`'s default flex layout on visible slots while keeping `items-center justify-center`).

### 17. `nsh/base` `Link` overwrites `accessibilityState` and `nsh/test` `AccessibilityNode` omits `current`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `Link`, `nsh/test` `AccessibilityNode`)
- **Symptom / Repro**: Passing `accessibilityState={{ selected: true, current: "page" }}` alongside `href` and `current={true}` on `nsh/base` `Link` results in `app.accessibility(...)` reporting `selected: false` because `Link` overwrites `accessibilityState` instead of merging caller `accessibilityState`. Additionally, `nsh/test` `AccessibilityNode` does not expose `AccessibilityState.current` (`aria-current="page"`), so `current="page"` on `Link` or `View` cannot be inspected directly in `nsh/test`.
- **Proposed upstream fix**: Merge caller `accessibilityState` into `nsh/base` `Link`'s computed accessibility state, and expose `current?: boolean | string | null` on `nsh/test` `AccessibilityNode`.
- **Local workaround**: `PaginationLink` in `src/components/Pagination.tsx` explicitly applies active Neobrutalism classes when `isActive` is true (in addition to `selected:` and `current={isActive()}`), and `tests/pagination.test.tsx` / `tests/breadcrumb.test.tsx` assert `role: "link"`, `disabled`, and `selected` (on button items) alongside visual `snap()` checks.

### 18. `nsh/test` `app.layout()` reflects `translate-x`/`translate-y` transforms on real macOS but not in headless mode

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: When a sibling inside a `flex-row` container with `gap: 8` has `aria-pressed:translate-x-[4px]` active (e.g. a pressed `outline` `ToggleGroupItem` next to an unpressed item), `app.layout()` reports the pre-transform box in headless `nsh test` (`nextItem.x - (pressedItem.x + pressedItem.width) === 8`), whereas `nsh test --target macos` reports the post-transform frame (`nextItem.x - (pressedItem.x + pressedItem.width) === 4`).
- **Proposed upstream fix**: Document whether `app.layout()` returns pre-transform layout frames or transformed visual bounds, and align headless `nsh test` with `nsh-platform-macos`.
- **Local workaround**: In `examples/showcase/tests/toggle-group.test.tsx`, assert `>= 4` visual gap while the left item is pressed (`translate-x-[4px]`) and `>= 7` after clearing pressed state.

### 19. `nsh/base` `Sheet`: initial `Tab` into a `grabber={true}` sheet enters at body/footer button on macOS instead of `grabber`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom / Repro**: Inside `<Sheet side="bottom" grabber>` with `showCloseButton={false}` and two focusable buttons (`Save Goal`, `Cancel`), headless `nsh test` initially focuses the `grabber` (`Resize drawer`) on open so the first `Tab` moves to `Save Goal` (`[Resize drawer, Save Goal, Cancel]`). On real macOS (`nsh-platform-macos 0.9.0`), `autoFocus` leaves focus on the trigger on open (issue #8) and the first `Tab` enters at the first body/footer button (`Save Goal`) rather than the `grabber`, while full modal Tab wrapping still visits all 3 stops (`Save Goal -> Cancel -> Resize drawer -> Save Goal`).
- **Proposed upstream fix**: Align initial modal focus / `NSWindow` key-view entry order for `Sheet` `grabber` across headless `nsh test` and `nsh-platform-macos`.
- **Local workaround**: In `examples/showcase/tests/drawer.test.tsx`, press `Tab` once after opening to reach `Save Goal` on both targets and press `Tab` 3 times unconditionally to wrap cleanly back to `Save Goal`.

### 20. Headless `nsh/test` `app.layout()` and `app.viewStyle()` do not reflect live `Animated` `transform` values under manual clock (`{ clock: {} }`)

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh test` headless with `{ clock: {} }`)
- **Symptom / Repro**: When driving a view's `style={{ transform: [{ translateX: offset }] }}` via `Animated.loop(Animated.timing(offset, ...))` under `open(..., { clock: {} })`, advancing the manual clock with `app.clock!.runFor(ms)` updates `offset.getValue()` / `offset.stop()` accurately on the UI-thread animation state, but `app.layout(selector)` returns only the pre-transform layout box (as documented for `ViewRef.measure` in `types.d.ts`) and `app.viewStyle(selector)` exposes neither `transform` nor mid-animation values. As a result, pure external headless tests cannot observe `Animated` `translateX` progress or `AnimatedValue.stop()` freeze/resume offsets via `app.layout()` or `app.viewStyle()` alone.
- **Proposed upstream fix**: Expose resolved animated/transform properties (or an opt-in `animatedLayout` / `transform` inspection field) in `nsh/test` `ViewLayout` or `ViewStyle` during manual-clock runs.
- **Local workaround**: `MarqueeProps` in `src/components/Marquee.tsx` accepts an optional `offsetValue?: AnimatedValue` prop (paralleling `nsh` `ScrollProps.scrollValue`), which `examples/showcase/tests/fixtures/marquee.tsx` inspects via `getValue()` during manual-clock `pauseOnHover` tests.
- **Related Sheet observation (0.9.0)**: At 850×450 with a medium detent and a pinned footer, the last line initially reads y=134 in headless and y=359 on macOS. The 225pt difference matches the panel's half-window translation. Both report the body's scroll displacement. Headless still reports the line as clipped after scrolling, while the macOS screenshot and presented clipping flag show it fully above the footer. The regression checks scroll displacement on both hosts and the presented clipping flag on the real host. [Short-window comparison](v1.0-p0-evidence/after/web/sheet.json)

### 21. `nsh/base/plot` `PlotAxis` (`placement="left"`) draws tick labels inward over plot gridlines and bars under ancestor RTL

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base/plot` `PlotAxis` on `nsh-platform-macos 0.9.0`)
- **Symptom / Repro**: When `<Plot>` is rendered inside an ancestor with `style={{ direction: "rtl" }}` (such as Showcase's RTL mode or an RTL `<ChartContainer>`), `<PlotAxis placement="left" />` with default `labelPlacement="outside"` inherits `direction: "rtl"` and aligns its Y-axis tick labels (`0`, `100`, `200`, `300`) inward over the plot's gridlines and leftmost bars instead of outside to the left of the plot edge.
- **Proposed upstream fix**: Keep `PlotAxis` `labelPlacement="outside"` positioned outside its edge regardless of inherited `direction` (or isolate Cartesian `Plot` / `PlotAxis` layout direction so `placement="left"` tick labels stay left of the left plot edge).
- **Local workaround**: `ChartPlot` in `src/components/Chart.tsx` defaults `style={mergeStyleProps({ direction: "ltr" }, own.style)}` on `<Plot>` (so explicit `style={{ direction: "rtl" }}` on `ChartPlot` still overrides if requested), while `ChartContainer`, `ChartLegend`, and `ChartTooltipContent` continue to mirror natively under ancestor RTL.

### 22. `nsh/base` `DataTable` keeps LTR column order and misaligns `headerContent` padding under `direction: "rtl"`

- **Status**: Candidate
- **Affected `nsh` version**: `0.9.0` (`nsh/base` `DataTable` on `nsh-platform-macos 0.9.0`)
- **Symptom / Repro**: When `<DataTable>` is rendered inside an ancestor with `style={{ direction: "rtl" }}` (observed in `data-table/rtl.png` on macOS), column order remains LTR (`Name`, `Role`, `Plan`, `Score` from left to right) while `headerContent` inherits `direction: "rtl"` padding/alignment that causes header titles to drift toward the right edge of each cell and overlap column dividers.
- **Proposed upstream fix**: Either support full RTL column mirroring in `nsh/base` `DataTable` with symmetric `headerContent` inline padding/alignment, or isolate `DataTable` header/cell directional layout consistently so `headerContent` never overlaps column dividers under ancestor `direction: "rtl"`.
- **Local workaround**: `src/components/DataTable.tsx` preserves `nsh/base` `DataTable` defaults (without adding `headerContent: "px-2"` overrides that could alter LTR column-header alignment) while Showcase toolbar/pagination controls mirror natively under RTL.

### 23. Horizontal Slider uses surface direction for geometry, hit testing and arrow keys inside a locally mirrored subtree

- **Status**: Candidate (reproduced independently on packaged Web).
- **Affected `nsh` version**: `0.9.0 (24aaed6)`, Chrome 158.
- **Symptom / repro**: Put a bare horizontal `nsh/base` Slider under a View with locally overridden `direction`. On an LTR surface with an RTL ancestor, Home places 0 at x=32 and End places 100 at x=768. Left from 50 gives 45. Clicking the left quarter gives 25. An RTL surface with an LTR ancestor gives the reverse results. A reference text in the same container mirrors correctly. The two same-direction combinations behave as expected.
- **Upstream location**: `nsh-base/src/slider.rs:626,649,693` and `nsh-base/src/keys.rs:67` consult `layout_rtl()`. `nsh-core/src/element/ambient.rs:447–458` reads the owning surface's `env.rtl`. The primitive uses this value for several related decisions.
- **Proposed fix**: Resolve the slider node's effective direction and share it between track/selection geometry, hit-to-value conversion and keyboard mapping. Exercise all four surface/ancestor combinations. Extend coverage to range sliders and native macOS before making cross-platform claims.
- **Local impact**: The Showcase's RTL switch changes an ancestor on an LTR surface. `src/components/Slider.tsx` delegates to the primitive. The current wrapper exposes this mismatch. [Bare repro, source and results](v1.0-fidelity-evidence/b2/slider/web/bare-slider/upstream-feedback.md)

### 24. Sheet exposes native detents and gestures but keeps its opening and closing timing internal

- **Status**: Candidate (enhancement).
- **Affected `nsh` version**: `0.9.0 (24aaed6)`.
- **Symptom / repro**: Open and close a bottom or side Sheet with normal motion. The public `SheetProps` has panel and backdrop style slots plus detent configuration. The timings of the containing sheet motion cannot be configured through them. The reference Sheet uses 500 ms on open and 300 ms on close. The reference Drawer uses a 450 ms entrance and a release-sensitive exit.
- **Upstream location**: `nsh-base/src/sheet.rs:38–132,238` constructs the native Sheet motion. `nsh-base/src/popup.rs:547–548,691–693,758–759` sets 280 ms/ease-out for entry and 200 ms/ease-in for exit. These timing controls differ from the detent spring.
- **Proposed fix**: Expose optional enter/exit timing and easing on `SheetProps`. Preserve the current defaults, reduce-motion behavior and interruption semantics. Document how the options apply when a gesture or detent operation starts during an entry or exit.
- **Local impact**: `Sheet` and `Drawer` retain native modal focus handling, gestures and detents per ADR-0003. Their wrappers currently inherit these timings. Their short-window content/footer bugs are tracked separately in the component audit. [Sheet motion evidence](v1.0-fidelity-evidence/b3/sheet) · [Drawer motion evidence](v1.0-fidelity-evidence/b3/drawer)

### 25. Web mandatory scroll snapping collapses Carousel's animated Next/Previous scroll into a jump

- **Status**: Candidate (reproduced with the bare primitive).
- **Affected `nsh` version**: `0.9.0 (24aaed6)`, packaged Web, Chrome 158, normal motion preference.
- **Symptom / repro**: Use four equal 320px slides with no gaps. A single Next in the bare Carousel paints scroll offsets 0 and 320 only, across three trials each for controlled and uncontrolled configurations.
- **Upstream location**: `nsh-platform-web/web/nsh.js:434–436,5843–5855` sets mandatory snapping and creates snap markers. `nsh.js:12008–12022,12053–12065` drives a 300ms animated scroll by assigning intermediate offsets. Instrumenting the DOM setter shows intermediate requests snapping directly to 0 or 320. Disabling only CSS snap for the diagnostic restores intermediate positions. Reduced motion uses the separate instant-scroll path.
- **Proposed fix**: Coordinate programmatic animation with browser scroll snapping for its duration. Restore the original snapping policy on completion or interruption and retain user-gesture snapping, re-targeting and reduced-motion behavior.
- **Local workaround**: The documentation Web player temporarily disables CSS snap on tracks during the runtime's programmatic scroll animation, restoring it on completion or interruption. The Carousel component continues to use the primitive for movement, drag, keyboard and reduced motion. Standalone consumers using the packaged NSH runtime need the upstream fix. [Controlled and uncontrolled repro](v1.0-fidelity-evidence/b5/carousel/bare-web-repro.json) · [Raw samples](v1.0-fidelity-evidence/b5/carousel/bare-web-traces.json)

### 26. Multi-month Calendar puts every month caption in a shared header

- **Status**: Candidate (composition enhancement).
- **Affected `nsh` version**: `0.9.0`.
- **Symptom / repro**: Use two months, a wrapping `bodyClass` and a container that fits one seven-day grid. Both months remain selectable. Their titles stay together in the navigation header across the top.
- **Upstream location**: `nsh-base/src/calendar.rs` constructs the titles and arrows together in `calendar_view`; `month` constructs the weekday and date rows. `CalendarProps` exposes item, header and month styles.
- **Proposed fix**: Offer a caption inside each month group, preserving the shared paging/selection model, keyboard navigation and custom item renderers.
- **Local handling**: The docs give two 252px grids, the 8px gutter and the calendar frame 540px in the desktop Range preview. The wrapper keeps the grids compact when stacked. Captions still occupy the native shared header. [Month bounds and selection](v1.0-p0-evidence/after/web/calendar.json)

### 27. Detented Sheet has no public measurement for a body viewport above its pinned footer

- **Status**: Candidate (layout enhancement).
- **Affected `nsh` version**: `0.9.0`.
- **Symptom / repro**: Open a bottom Sheet at medium with `["medium", "large"]` and a native footer. The native panel lays out at its largest detent and translates down; the independently lifted footer can cover body content at the smaller detent.
- **Upstream location**: `nsh-base/src/sheet.rs:18–29,349–372,685–699` resolves the detent heights, places content between grabber and footer and translates the footer.
- **Proposed fix**: Expose the visible body height or a body slot with a scroll viewport constrained to the current detent, including while dragging.
- **Local workaround**: `src/internal/modal.tsx` reserves the offscreen portion at the resting detent below a flexing body Scroll. Drawer uses the native footer slot for its persistent actions. [Sheet](v1.0-p0-evidence/after/web/sheet.json) · [Drawer](v1.0-p0-evidence/after/web/drawer.json)

### 28. Native sheet has no non-modal presentation mode

`nsh/base` 0.9.0 exposes `closeOnBackdropPress` and `closeOnEscape` on `SheetProps`. Neither option makes the surrounding controls interactive while a sheet is open. The NSH **Drawer → Non Modal** documentation example composes `DrawerTrigger` and `DrawerClose` with a right-aligned `Overlay`. On Web the anchored overlay goes to the page's viewport layer, leaving the rest of the document interactive. A native non-modal presentation option would let the example use `DrawerContent`.

### 29. Context menu placement cannot be requested per trigger

`ContextMenuProps` in NSH 0.9.0 (`24aaed6`) exposes `onPosition`, `margin` and `offset`. `ContextMenu` in `crates/nsh-base/src/menu.rs` sets `Surface.placement` to `Bottom` and flips when space is limited. The original **Context Menu → Sides** example explicitly requests top, right, bottom and left. The NSH example uses `View`'s context-menu and long-press events to open a controlled `Menu` from a one-point anchor at the pointer. `Menu` handles placement and collision fallback. An optional `placement` prop on `ContextMenu` defaulting to `Bottom` would let the example use the native context-menu trigger directly.

### 30. macOS Sheet does not dismiss on the first Escape after programmatically focusing an Input

In the **Sheet → Default** preview on NSH 0.9.0, calling `InputRef.focus()` from the Sheet's `onOpen` puts focus in the Name field. The first Escape press in the macOS test window leaves the Sheet open. The preview uses the primitive's initial focus handling so Escape can dismiss it immediately after opening.

### 31. The Web player lifecycle is tied to the page

The NSH Web player registers window input, environment and viewport listeners when it loads. `stop()` and `reset()` stop the app but leave those listeners installed for the next run in the same player. The documentation site reuses idle players across previews so client-side route changes can reuse these listeners and the WASM instance. A disposal method for the player would let the site release those resources when a preview unmounts permanently.

### 32. Nested Sheets have no parent stack geometry

Each nested `nsh/base` Sheet has a separate modal layer but they share the same edge and dimensions. Each also draws a backdrop. The **Drawer → Nested** preview keeps the native focus and dismissal of each sheet, dims the page once, and uses the stack depth to offset and scale the parent panels.

### 33. Viewport Sheet detents are capped at the embedded player height

On NSH Web, a player with `dialogs: "viewport"` can render a 1000px-tall modal layer from a 200px-tall player. `Sheet` resolves the heights in `Detents::new` against `window().height` of the player, so `{ height: 496 }` and `"large"` both resolve to 200px. The **Drawer → Snap Points** preview gives the player browser-viewport height and clips its ordinary content to the fitted preview. The modal itself uses the viewport layer and the native pinned footer.

### 34. Progress value changes need a layout animation

`nsh/base` Progress applies determinate `value` as the fill's layout width. A `transition-all` indicator class does not animate that layout change in the Web player. The wrapper requests `ViewRef.animateLayout()` on the track or fill when the determinate value changes. This keeps the native progress semantics, and reduced-motion mode uses the updated width immediately.

### 36. OTP caret and separator customization

`nsh/base` OtpInput supplies the cells and its own blinking caret. The wrapper can style the caret at 1×16 points but has no option for its blink curve or for the contents between groups. The `showSeparators` layout overlays non-interactive dots while the same input handles paste and completion across all groups.

### 37. Unanchored overlays are positioned within embedded Web players

NSH 0.9.0 Web moves dialogs and anchored overlays into the browser's top layer in viewport mode. In Chrome, a bare unanchored overlay still used the bottom and right edges of a 320×200 player inside an 800×1000 browser viewport. The anchored control entered the top layer. The documentation fixes the toast examples to the page viewport with CSS and retains the NSH stack's sizing, motion and dismiss handling. [Upstream #2257 (anchored overlays)](https://github.com/longbridge/nsh/pull/2257)

### 38. Web multiline Input has no user-resize option

On NSH `0.9.0 (24aaed6)`, Chromium computes `resize: none` for the `<textarea>` rendered by a multiline Input. The original Textarea examples use `resize: vertical`. NSH's Web stylesheet sets the value and the public Input props provide no resize mode. An opt-in resize mode should feed the user's height back into NSH layout so content below the editor moves with it. The documentation uses the original initial height and keeps the editor's multiline input and inner scrolling.

### 39. Context menu contents remount on each opening

NSH 0.9.0 (`24aaed6`) creates `ContextMenu` children on each opening. On Chrome, selecting a `ContextMenuCheckboxItem defaultChecked` closes the popup and the next opening recreates the item with its initial value. The documentation samples keep checkbox and radio state outside the popup and pass it in as controlled values. This follows the primitive's documented lifecycle.

### 40. Slider clips thumbs when the rail clips its fill

On NSH 0.9.0 (`24aaed6`), a Slider with a 12px `indicatorClass` rail and `overflow-hidden` shows only a 12px slice of each 20px thumb. In `crates/nsh-base/src/slider.rs`, the range and the thumbs are children of the same indicator view. The library leaves this view unclipped and rounds the range itself. A separate clipped rail surface and an edge-alignment option would allow the filled range to follow the track shape while the thumbs and their focus rings remain visible.

### 41. Layout styles do not support flex item `order`

NSH 0.9.0 (`24aaed6`) does not expose CSS flex item `order` in `ViewStyle` or parse `order-first` and `order-last`. The original Input Group uses these utilities to put its addons before or after the input regardless of declaration order. The docs samples declare leading addons before the field and trailing addons after it.

### 42. Grid row spans can replace an earlier row start

In NSH 0.9.0 (`24aaed6`), `col-start-2 row-start-1 row-span-2` leaves `CardAction` horizontally aligned in column two but places it below the title row. The `row-span` utility writes `GridRow` as a shorthand and replaces the earlier `GridRowStart`. `CardAction` uses `row-[1_/_3]` to request the start and end in one declaration. The direct header composition is covered by the macOS Card fixture and the Web spacing preview.

### 43. Tooltip keyboard dismissal and macOS focus

On NSH 0.9.0 (`24aaed6`), pressing Escape while a bare Web tooltip is open leaves it visible. The documented macOS primitive opens on pointer hover. The NSH Neobrutalism wrapper listens for Escape while a tooltip is open and lets the key reach the rest of the app. Its interactive documentation examples use focusable views with the Button styles to request a tooltip on macOS focus, as `nsh/base` Button does not expose `onFocus` or `onBlur`. The documentation host forwards Escape to its mounted Tooltip previews so a hover-opened tooltip also closes when a different preview has keyboard focus.

### 44. Fragment links resolve against the embedded player asset path

The Web player uses its asset base URL to resolve `href="#link-component"`, producing `/native/#link-component` in the Breadcrumb docs. The preview lives inline on `/docs/breadcrumb/`. The Link Component example supplies a path relative to the player asset directory that resolves to the documentation section, and the docs host handles activation of the same-page fragment. Separate base URLs for assets and page navigation would remove the example's dependency on that directory layout.

### 45. Resizable dividers lack desktop keyboard stops

NSH 0.9.0 (`24aaed6`) exposes each automatic divider as an adjustable accessibility element, with pointer dragging and accessibility increment/decrement actions. In Chrome the divider has no Tab stop, and Arrow keys leave the panel position unchanged. The Resizable documentation sample adds focusable controls at the two boundaries and applies keyboard steps through panel `size` while the primitive continues to handle drags. The primitive can expose Tab focus and axis-specific Arrow keys through its existing resize calculation.

### 46. Table captions and column sizing use ordinary flex layout

NSH 0.9.0 (`24aaed6`) lays out Table children in declaration order and gives each row independent flex sizing. The base primitive does not support bottom-caption placement or column spans. NSH Neobrutalism exposes a `caption` slot below the frame in the shared scroll area. The docs use matching column classes and a growing Total cell to keep the amount aligned with the header and body.

### 47. Plot has no initial tooltip index

On NSH 0.9.0 (`24aaed6`), a Plot with `tooltipContent` starts without a hovered row. Its public props report pointer and keyboard changes with `onHoverChange` but expose no initial or controlled index. The Charts tooltip examples render a shared callout initialized to the second row and then update it from the Plot's pointer and keyboard events. An optional initial index would let the demo use the primitive's tooltip renderer from the first render.

### 48. Bar paints its fill without a per-bar outline

On NSH 0.9.0 (`24aaed6`), the Web preview shows rounded filled bars even when `Bar` receives `stroke-border stroke-2`. The bar painter in `crates/nsh-base/src/plot/bar.rs` fills the bar path without stroking it. The gallery keeps Plot's scales and input handling and paints the bars with NSH Canvas so the outlines and square stack joins match the reference. A stroke pass over the native bar path would remove the gallery-specific paint step.

### 49. Area and Line expose step-after but lack midpoint steps and monotone curves

NSH 0.9.0 (`24aaed6`) exposes `natural`, `linear` and `stepAfter` in `nsh/base/plot`. The reference Step charts change levels halfway between samples. The gallery adds two points at each midpoint for Step and samples monotone cubic segments for the Multiple and Interactive lines, while keeping the original rows for axes and tooltips. Exposing midpoint steps and monotone interpolation would avoid the gallery-specific sampling.
