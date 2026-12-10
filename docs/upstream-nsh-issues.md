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
- **Local workaround**: `src/components/Carousel.tsx` forwards native RTL styles unchanged; `examples/showcase/tests/carousel.test.tsx` verifies reversed RTL slide/control geometry alongside `ArrowRight`/`ArrowLeft` stepping.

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
