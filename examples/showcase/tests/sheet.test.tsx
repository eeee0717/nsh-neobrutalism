import { expect, open, test, type App } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

const WIDTH = 800;
const HEIGHT = 600;
const SHEET_PADDING = 24; // p-6
const SIDE_SHEET_WIDTH = 320; // w-80
const BORDER_WIDTH = 2; // border-{l,r,t,b}-2

/**
 * `nsh/base` `Sheet` renders its animated backdrop without a `backdropTestID` prop.
 * On real macOS, synthesizing a press at a background control's coordinates hits the
 * topmost modal backdrop directly (leaving the covered background control unpressed).
 * In headless mode, `app.press` rejects with `ERR_NSH_TEST_COVERED` naming the covering
 * `view:<id>` backdrop node, which we then press at an uncovered viewport corner.
 */
async function pressSheetBackdrop(
  app: App,
  coveredBgSelector: string,
  position: { x: number; y: number },
): Promise<void> {
  try {
    await app.press(coveredBgSelector);
  } catch (error) {
    const err = error as { code?: string; message?: string };
    expect(err.code).toBe("ERR_NSH_TEST_COVERED");
    const match = (err.message ?? String(error)).match(/view:\d+/);
    expect(match).not.toBeNull();
    await app.press(match![0], { position });
  }
}

test("Sheet opens and closes in uncontrolled and controlled modes, supports showCloseButton/closeIcon, docks to all 4 edges, and updates palette live", async () => {
  const app = await open("./fixtures/sheet.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  expect(app.texts()).toContain("Uncontrolled: closed (0)");
  expect(app.texts()).toContain("ControlledOpen: closed");
  expect(app.texts()).toContain("Palette: blue");
  expect(app.shows("id:sheet-default-body")).toBe(false);
  await snap(app, "sheet", "default");

  // 1. Uncontrolled Sheet opens via SheetTrigger, displays header/body/footer, closes via default X button
  await app.press("id:trigger-default");
  await app.waitFor("id:sheet-default-body");
  expect(app.texts()).toContain("Uncontrolled: open (1)");
  expect(app.texts()).toContain("Edit Profile");
  expect(app.texts()).toContain("Update your workspace profile details and preferences.");
  expect(app.shows("id:close-x-default")).toBe(true);
  expect(app.shows("label:Close")).toBe(true);
  await app.wait(250);
  await snap(app, "sheet", "side-right");

  await app.press("id:close-x-default");
  await app.waitFor("id:sheet-default-body", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed (2)");

  // Re-open and close via SheetClose
  await app.press("id:trigger-default");
  await app.waitFor("id:sheet-default-body");
  await app.press("id:sheet-close-default");
  await app.waitFor("id:sheet-default-body", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed (4)");

  // 2. Controlled Sheet docks cleanly to all 4 edges with 2px inner-edge borders (verified via app.layout())
  // Right edge: panel spans x=[480..800], y=[0..600], inner border-l-2 + p-6
  await app.press("id:open-side-right");
  await app.waitFor("id:sheet-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("ControlledOpen: open");
  expect(app.texts()).toContain("Active side: right");
  const rightHeader = app.layout("id:sheet-controlled-header");
  const rightBody = app.layout("id:sheet-controlled-body");
  const rightFooter = app.layout("id:sheet-controlled-footer");
  expect(rightHeader).not.toBeNull();
  expect(rightBody).not.toBeNull();
  expect(rightFooter).not.toBeNull();
  expect(rightHeader!.y).toBe(SHEET_PADDING);
  expect(rightBody!.x).toBe(WIDTH - SIDE_SHEET_WIDTH + BORDER_WIDTH + SHEET_PADDING);
  expect(rightBody!.x + rightBody!.width).toBe(WIDTH - SHEET_PADDING);
  expect(rightFooter!.y + rightFooter!.height).toBe(HEIGHT - SHEET_PADDING);
  expect(rightBody!.clipped).toBe(false);
  await app.press("id:sheet-close-controlled");
  await app.waitFor("id:sheet-controlled-body", { state: "gone" });
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Left edge: panel spans x=[0..320], y=[0..600], inner border-r-2 + p-6
  await app.press("id:open-side-left");
  await app.waitFor("id:sheet-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: left");
  const leftHeader = app.layout("id:sheet-controlled-header");
  const leftBody = app.layout("id:sheet-controlled-body");
  const leftFooter = app.layout("id:sheet-controlled-footer");
  expect(leftHeader).not.toBeNull();
  expect(leftBody).not.toBeNull();
  expect(leftFooter).not.toBeNull();
  expect(leftHeader!.y).toBe(SHEET_PADDING);
  expect(leftBody!.x).toBe(SHEET_PADDING);
  expect(leftBody!.x + leftBody!.width).toBe(SIDE_SHEET_WIDTH - BORDER_WIDTH - SHEET_PADDING);
  expect(leftFooter!.y + leftFooter!.height).toBe(HEIGHT - SHEET_PADDING);
  expect(leftBody!.clipped).toBe(false);
  await snap(app, "sheet", "side-left");
  await app.press("id:sheet-close-controlled");
  await app.waitFor("id:sheet-controlled-body", { state: "gone" });

  // Top edge: panel spans full width x=[0..800] at y=0, inner border-b-2 + p-6
  await app.press("id:open-side-top");
  await app.waitFor("id:sheet-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: top");
  const topHeader = app.layout("id:sheet-controlled-header");
  const topBody = app.layout("id:sheet-controlled-body");
  const topFooter = app.layout("id:sheet-controlled-footer");
  expect(topHeader).not.toBeNull();
  expect(topBody).not.toBeNull();
  expect(topFooter).not.toBeNull();
  expect(topHeader!.y).toBe(SHEET_PADDING);
  expect(topBody!.x).toBe(SHEET_PADDING);
  expect(topBody!.width).toBe(WIDTH - SHEET_PADDING * 2);
  expect(topFooter!.y + topFooter!.height).toBeLessThan(HEIGHT / 2);
  expect(topBody!.clipped).toBe(false);
  await snap(app, "sheet", "side-top");
  await app.press("id:sheet-close-controlled");
  await app.waitFor("id:sheet-controlled-body", { state: "gone" });

  // Bottom edge: panel spans full width x=[0..800] docked to y=HEIGHT, inner border-t-2 + p-6
  await app.press("id:open-side-bottom");
  await app.waitFor("id:sheet-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: bottom");
  const bottomHeader = app.layout("id:sheet-controlled-header");
  const bottomBody = app.layout("id:sheet-controlled-body");
  const bottomFooter = app.layout("id:sheet-controlled-footer");
  expect(bottomHeader).not.toBeNull();
  expect(bottomBody).not.toBeNull();
  expect(bottomFooter).not.toBeNull();
  expect(bottomHeader!.y).toBeGreaterThan(HEIGHT / 2);
  expect(bottomBody!.x).toBe(SHEET_PADDING);
  expect(bottomBody!.width).toBe(WIDTH - SHEET_PADDING * 2);
  expect(bottomFooter!.y + bottomFooter!.height).toBe(HEIGHT - SHEET_PADDING);
  expect(bottomBody!.clipped).toBe(false);
  await snap(app, "sheet", "side-bottom");
  await app.press("id:sheet-close-controlled");
  await app.waitFor("id:sheet-controlled-body", { state: "gone" });

  // 3. showCloseButton={false} hides X close button
  await app.press("id:trigger-no-close");
  await app.waitFor("id:close-no-x");
  expect(app.shows("id:close-x-hidden")).toBe(false);
  expect(app.shows("label:Close")).toBe(false);
  await app.press("id:close-no-x");
  await app.waitFor("id:close-no-x", { state: "gone" });

  // 4. Custom closeIcon + closeButtonAccessibilityLabel override works and closes sheet
  await app.press("id:trigger-custom-icon");
  await app.waitFor("id:close-custom-icon");
  expect(app.shows("label:Dismiss panel")).toBe(true);
  await app.wait(250);
  await snap(app, "sheet", "custom-close-icon");
  await app.press("label:Dismiss panel");
  await app.waitFor("id:close-custom-icon", { state: "gone" });

  // 5. Live palette switch updates sheet styling cleanly
  await app.press("id:sheet-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:trigger-default");
  await app.waitFor("id:sheet-default-body");
  await app.wait(250);
  await snap(app, "sheet", "palette-emerald");
  await app.press("id:close-x-default");
  await app.waitFor("id:sheet-default-body", { state: "gone" });
});

test("Sheet exposes modal role=dialog semantics, traps Tab focus, dismisses on Escape, and restores focus to trigger", async () => {
  const app = await open("./fixtures/sheet.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  expect(app.accessibility("id:trigger-default")).toMatchObject({
    role: "button",
    expanded: false,
  });

  // Tab to first trigger and open via keyboard
  await app.keyboard.press("Tab");
  await snap(app, "sheet", "focus-visible");
  await app.keyboard.press("Enter");
  await app.waitFor("id:sheet-default-body");
  await app.wait(250);

  // Auto-linked accessibilityLabel from SheetTitle + modal role="dialog"
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Edit Profile",
  });

  // In headless mode, `autoFocus={true}` immediately focuses the sheet's first stop
  // (`Close X`), so one `Tab` moves to "Save Profile". On real macOS (`nsh 0.9.0`),
  // `NSWindow` firstResponder does not enter the modal until the first `Tab` lands on
  // `Close X`, so an extra `Tab` enters the sheet onto `Close X` before moving to "Save Profile".
  if (await isRealTarget(app)) {
    await app.keyboard.press("Tab");
    await snap(app, "sheet", "focus-close-x");
  }
  await app.keyboard.press("Tab");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("InnerClicks: 1");
  expect(app.texts()).toContain("BgClicks: 0");

  // Tab wraps strictly around the 3 stops inside the modal (Save Profile -> Cancel -> Close X -> Save Profile)
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("InnerClicks: 2");
  expect(app.texts()).toContain("BgClicks: 0");

  // Escape dismisses sheet and fires onCancel
  await app.keyboard.press("Escape");
  await app.waitFor("id:sheet-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 1");
  expect(app.accessibility("id:trigger-default")).toMatchObject({
    role: "button",
    expanded: false,
  });

  // Focus restores to trigger on close: pressing Enter immediately re-opens the sheet
  await app.keyboard.press("Enter");
  await app.waitFor("id:sheet-default-body");
  expect(app.shows("id:sheet-default-body")).toBe(true);

  await app.keyboard.press("Escape");
  await app.waitFor("id:sheet-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 2");
});

test("Sheet dismisses on backdrop press, respects closeOnEscape/closeOnBackdropPress, and forwards detents/grabber/footer", async () => {
  const app = await open("./fixtures/sheet.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  // Backdrop press closes default right sheet without leaking through to background action
  await app.press("id:trigger-default");
  await app.waitFor("id:sheet-default-body");
  await app.wait(250);
  await pressSheetBackdrop(app, "id:bg-action", { x: 20, y: 20 });
  await app.waitFor("id:sheet-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 1");
  expect(app.texts()).toContain("BgClicks: 0");

  // Explicit accessibilityLabel on SheetContent overrides SheetTitle fallback
  await app.press("id:open-side-left");
  await app.waitFor("id:sheet-controlled-body");
  await app.wait(250);
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Controlled left sheet",
  });
  await app.keyboard.press("Escape");
  await app.waitFor("id:sheet-controlled-body", { state: "gone" });

  // Locked sheet blocks Escape & backdrop dismissal while still firing onCancel
  await app.press("id:trigger-locked");
  await app.waitFor("id:close-locked-btn");
  await app.wait(250);
  const cancelsBeforeLocked = app.texts().find((t) => t.startsWith("Cancels:"));
  await app.keyboard.press("Escape");
  await app.wait(100);
  expect(app.shows("id:close-locked-btn")).toBe(true);
  expect(app.texts().find((t) => t.startsWith("Cancels:"))).not.toBe(cancelsBeforeLocked);

  const cancelsAfterEscape = app.texts().find((t) => t.startsWith("Cancels:"));
  await pressSheetBackdrop(app, "id:bg-action", { x: 20, y: 20 });
  await app.wait(100);
  expect(app.shows("id:close-locked-btn")).toBe(true);
  expect(app.texts().find((t) => t.startsWith("Cancels:"))).not.toBe(cancelsAfterEscape);

  await app.press("id:close-locked-btn");
  await app.waitFor("id:close-locked-btn", { state: "gone" });

  // Forwarded nsh/base bottom sheet capabilities: detents, defaultDetent, grabber, closeOnSwipe, autoFocus, footer
  await app.press("id:trigger-bottom-detents");
  await app.waitFor("id:close-detents-btn");
  await app.wait(250);
  expect(app.shows("id:sheet-native-footer")).toBe(true);
  expect(app.texts()).toContain("Native Footer Bar");
  expect(app.shows("label:Resize bottom sheet")).toBe(true);
  expect(app.texts()).toContain("Detent: medium");
  await snap(app, "sheet", "bottom-detents");

  await app.press("label:Resize bottom sheet");
  await app.wait(200);
  expect(app.texts()).toContain("Detent: large");

  await app.press("id:close-detents-btn");
  await app.waitFor("id:close-detents-btn", { state: "gone" });
});

test("Standalone SheetContent with defaultOpen closes via X close button, SheetClose, and Escape", async () => {
  const app = await open("./fixtures/sheet.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  expect(app.shows("id:sheet-standalone-body")).toBe(false);
  expect(app.texts()).toContain("StandaloneCloses: 0");

  // Mount standalone SheetContent with defaultOpen -> closes via X close button
  await app.press("id:toggle-standalone-sheet");
  await app.waitFor("id:sheet-standalone-body");
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Standalone DefaultOpen Sheet",
  });
  await app.press("id:close-x-standalone");
  await app.waitFor("id:sheet-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 1");

  // Unmount and remount standalone SheetContent -> closes via SheetClose
  await app.press("id:toggle-standalone-sheet");
  await app.press("id:toggle-standalone-sheet");
  await app.waitFor("id:sheet-standalone-body");
  await app.press("id:sheet-standalone-close");
  await app.waitFor("id:sheet-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 2");

  // Unmount and remount standalone SheetContent -> closes via Escape
  await app.press("id:toggle-standalone-sheet");
  await app.press("id:toggle-standalone-sheet");
  await app.waitFor("id:sheet-standalone-body");
  await app.keyboard.press("Escape");
  await app.waitFor("id:sheet-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 3");
});
