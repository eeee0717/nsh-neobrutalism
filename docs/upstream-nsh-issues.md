# Upstream `longbridge/nsh` Issues & Primitive Gaps

Tracked upstream `longbridge/nsh` (`nsh 0.9.0`) bugs, platform discrepancies, and primitive gaps encountered while building `nsh-neobrutalism`, along with our local workarounds.

## `nsh/base` `Sheet`: `autoFocus={true}` discrepancy between headless and real macOS

- **Observed in**: `nsh 0.9.0` (`nsh test` headless vs `nsh test --target macos`)
- **Symptom**: When opening `<Sheet open={open()} autoFocus={true}>` from keyboard (`Tab` -> `Enter`), headless `nsh test` focuses the panel's first stop immediately on open, whereas real macOS (`nsh-platform-macos 0.9.0`) keeps `NSWindow` focus on the background trigger behind the dimmed backdrop until the user presses `Tab`. Once `Tab` is pressed on macOS, focus enters the sheet panel, traps strictly inside the modal stops, and restores cleanly to the trigger on `Escape`.
- **Local workaround**: Forward `autoFocus={own.autoFocus ?? true}` cleanly to `nsh/base` `Sheet`, render the top-right close button first in JSX (with `zIndex: 10`) so tree Tab order matches macOS AppKit's top-to-bottom spatial key-view loop, and guard the initial modal-entry `Tab` on real targets via `isRealTarget(app)` in `examples/showcase/tests/sheet.test.tsx`.

## `nsh/base` `Sheet`: `SheetProps` omits `backdropTestID`

- **Observed in**: `nsh 0.9.0` (`nsh/base` `SheetProps`)
- **Symptom**: Unlike `nsh/base` `DialogProps` (which exposes `backdropTestID`), `SheetProps` exposes `backdropClass` and `backdropStyle` without a `backdropTestID` prop, and its backdrop view sets `accessibility_elements_hidden(true)` with no label or role. As a result, headless `nsh/test` has no direct selector for pressing the backdrop.
- **Local workaround**: In `examples/showcase/tests/sheet.test.tsx`, `pressSheetBackdrop()` attempts to press a covered background control; on real macOS the synthesized pointer click hits the backdrop directly, while in headless mode `ERR_NSH_TEST_COVERED` reports the covering `view:<id>` backdrop node, which is then pressed at an uncovered corner.
