import { expect, open, test, type App } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

const WIDTH = 800;
const HEIGHT = 600;
const DRAWER_PADDING = 24; // p-6
const SIDE_DRAWER_WIDTH = 320; // w-80
const BORDER_WIDTH = 2; // border-{l,r,t,b}-2

/**
 * `nsh/base` `Sheet` renders its animated backdrop without a `backdropTestID` prop.
 * On real macOS, synthesizing a press at a background control's coordinates hits the
 * topmost modal backdrop directly (leaving the covered background control unpressed).
 * In headless mode, `app.press` rejects with `ERR_NSH_TEST_COVERED` naming the covering
 * `view:<id>` backdrop node, which we then press at an uncovered viewport corner.
 */
async function pressDrawerBackdrop(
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

test("Drawer uses bottom-first defaults (grabber, no close X), supports opt-in showCloseButton, docks to all 4 edges, and updates palette live", async () => {
  const app = await open("./fixtures/drawer.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  expect(app.texts()).toContain("Uncontrolled: closed (0)");
  expect(app.texts()).toContain("ControlledOpen: closed");
  expect(app.texts()).toContain("Palette: blue");
  expect(app.shows("id:drawer-default-body")).toBe(false);
  await snap(app, "drawer", "default");

  // 1. Uncontrolled Drawer defaults: side="bottom", grabber=true ("Resize drawer"), showCloseButton=false
  await app.press("id:trigger-default");
  await app.waitFor("id:drawer-default-body");
  await app.wait(250);
  expect(app.texts()).toContain("Uncontrolled: open (1)");
  expect(app.texts()).toContain("Move Goal");
  expect(app.shows("id:close-x-default")).toBe(false);
  expect(app.shows("label:Close")).toBe(false);
  expect(app.shows("label:Resize drawer")).toBe(true);

  const defaultBody = app.layout("id:drawer-default-body");
  const defaultFooter = app.layout("id:drawer-default-footer");
  const defaultGrabber = app.layout("label:Resize drawer");
  expect(defaultBody).not.toBeNull();
  expect(defaultFooter).not.toBeNull();
  expect(defaultGrabber).not.toBeNull();
  expect(defaultGrabber!.clipped).toBe(false);
  expect(Math.abs(defaultGrabber!.x + defaultGrabber!.width / 2 - WIDTH / 2)).toBeLessThanOrEqual(2);
  expect(defaultBody!.y).toBeGreaterThan(HEIGHT / 2);
  expect(defaultBody!.x).toBe(DRAWER_PADDING);
  expect(defaultBody!.width).toBe(WIDTH - DRAWER_PADDING * 2);
  expect(defaultFooter!.y + defaultFooter!.height).toBe(HEIGHT - DRAWER_PADDING);
  expect(defaultBody!.clipped).toBe(false);
  await snap(app, "drawer", "bottom-default");

  await app.press("id:drawer-close-default");
  await app.waitFor("id:drawer-default-body", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed (2)");

  // 2. Controlled 4-side Drawer with opt-in showCloseButton={true} and 2px inner-edge borders
  // Bottom edge: grabber visible, showCloseButton=true visible
  await app.press("id:open-side-bottom");
  await app.waitFor("id:drawer-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("ControlledOpen: open");
  expect(app.texts()).toContain("Active side: bottom");
  expect(app.shows("id:close-x-controlled")).toBe(true);
  expect(app.shows("label:Resize drawer")).toBe(true);
  const bottomHeader = app.layout("id:drawer-controlled-header");
  const bottomBody = app.layout("id:drawer-controlled-body");
  const bottomFooter = app.layout("id:drawer-controlled-footer");
  expect(bottomHeader!.y).toBeGreaterThan(HEIGHT / 2);
  expect(bottomBody!.x).toBe(DRAWER_PADDING);
  expect(bottomBody!.width).toBe(WIDTH - DRAWER_PADDING * 2);
  expect(bottomFooter!.y + bottomFooter!.height).toBe(HEIGHT - DRAWER_PADDING);
  expect(bottomBody!.clipped).toBe(false);
  await app.press("id:close-x-controlled");
  await app.waitFor("id:drawer-controlled-body", { state: "gone" });

  // Top edge: grabber hidden by default (side !== "bottom"), docked to y=0 with border-b-2
  await app.press("id:open-side-top");
  await app.waitFor("id:drawer-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: top");
  expect(app.shows("label:Resize drawer")).toBe(false);
  const topHeader = app.layout("id:drawer-controlled-header");
  const topBody = app.layout("id:drawer-controlled-body");
  const topFooter = app.layout("id:drawer-controlled-footer");
  expect(topHeader!.y).toBe(DRAWER_PADDING);
  expect(topBody!.x).toBe(DRAWER_PADDING);
  expect(topBody!.width).toBe(WIDTH - DRAWER_PADDING * 2);
  expect(topFooter!.y + topFooter!.height).toBeLessThan(HEIGHT / 2);
  expect(topBody!.clipped).toBe(false);
  await snap(app, "drawer", "side-top");
  await app.press("id:drawer-close-controlled");
  await app.waitFor("id:drawer-controlled-body", { state: "gone" });

  // Left edge: w-80 with border-r-2
  await app.press("id:open-side-left");
  await app.waitFor("id:drawer-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: left");
  expect(app.shows("label:Resize drawer")).toBe(false);
  const leftHeader = app.layout("id:drawer-controlled-header");
  const leftBody = app.layout("id:drawer-controlled-body");
  const leftFooter = app.layout("id:drawer-controlled-footer");
  expect(leftHeader!.y).toBe(DRAWER_PADDING);
  expect(leftBody!.x).toBe(DRAWER_PADDING);
  expect(leftBody!.x + leftBody!.width).toBe(SIDE_DRAWER_WIDTH - BORDER_WIDTH - DRAWER_PADDING);
  expect(leftFooter!.y + leftFooter!.height).toBe(HEIGHT - DRAWER_PADDING);
  expect(leftBody!.clipped).toBe(false);
  await snap(app, "drawer", "side-left");
  await app.press("id:drawer-close-controlled");
  await app.waitFor("id:drawer-controlled-body", { state: "gone" });

  // Right edge: w-80 with border-l-2
  await app.press("id:open-side-right");
  await app.waitFor("id:drawer-controlled-body");
  await app.wait(250);
  expect(app.texts()).toContain("Active side: right");
  expect(app.shows("label:Resize drawer")).toBe(false);
  const rightHeader = app.layout("id:drawer-controlled-header");
  const rightBody = app.layout("id:drawer-controlled-body");
  const rightFooter = app.layout("id:drawer-controlled-footer");
  expect(rightHeader!.y).toBe(DRAWER_PADDING);
  expect(rightBody!.x).toBe(WIDTH - SIDE_DRAWER_WIDTH + BORDER_WIDTH + DRAWER_PADDING);
  expect(rightBody!.x + rightBody!.width).toBe(WIDTH - DRAWER_PADDING);
  expect(rightFooter!.y + rightFooter!.height).toBe(HEIGHT - DRAWER_PADDING);
  expect(rightBody!.clipped).toBe(false);
  await snap(app, "drawer", "side-right");
  await app.press("id:drawer-close-controlled");
  await app.waitFor("id:drawer-controlled-body", { state: "gone" });

  // 3. Opt-in closeIcon + closeButtonAccessibilityLabel override works and closes drawer
  await app.press("id:trigger-custom-icon");
  await app.waitFor("id:close-custom-icon");
  expect(app.shows("label:Dismiss drawer")).toBe(true);
  await app.wait(250);
  await snap(app, "drawer", "custom-close-icon");
  await app.press("label:Dismiss drawer");
  await app.waitFor("id:close-custom-icon", { state: "gone" });

  // 4. Live palette switch updates drawer styling cleanly
  await app.press("id:drawer-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:trigger-default");
  await app.waitFor("id:drawer-default-body");
  await app.wait(250);
  await snap(app, "drawer", "palette-emerald");
  await app.press("id:drawer-close-default");
  await app.waitFor("id:drawer-default-body", { state: "gone" });
});

test("Drawer exposes modal role=dialog semantics, traps Tab focus, dismisses on Escape, and restores focus to trigger", async () => {
  const app = await open("./fixtures/drawer.tsx", {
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
  await snap(app, "drawer", "focus-visible");
  await app.keyboard.press("Enter");
  await app.waitFor("id:drawer-default-body");
  await app.wait(250);

  // Auto-linked accessibilityLabel from DrawerTitle + modal role="dialog"
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Move Goal",
  });

  const realTarget = await isRealTarget(app);

  // In headless mode, `autoFocus={true}` focuses the drawer's first focusable stop
  // (`Resize drawer` grabber, before `Save Goal` and `Cancel`), so 1 `Tab` moves to
  // `Save Goal` and wrapping takes 3 `Tab`s. On real macOS (`nsh 0.9.0`), `autoFocus`
  // stays on the trigger until the first `Tab` (Upstream Issue #8) AND `Sheet`'s
  // `grabber` is skipped by the `NSWindow` key-view loop, so 1 `Tab` lands directly
  // on `Save Goal` and wrapping takes 2 `Tab`s (`Save Goal` -> `Cancel` -> `Save Goal`).
  await app.keyboard.press("Tab");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("InnerClicks: 1");
  expect(app.texts()).toContain("BgClicks: 0");

  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  if (!realTarget) {
    await app.keyboard.press("Tab");
  }
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("InnerClicks: 2");
  expect(app.texts()).toContain("BgClicks: 0");

  // Escape dismisses drawer and fires onCancel
  await app.keyboard.press("Escape");
  await app.waitFor("id:drawer-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 1");
  expect(app.accessibility("id:trigger-default")).toMatchObject({
    role: "button",
    expanded: false,
  });

  // Focus restores to trigger on close: pressing Enter immediately re-opens the drawer
  await app.keyboard.press("Enter");
  await app.waitFor("id:drawer-default-body");
  expect(app.shows("id:drawer-default-body")).toBe(true);

  await app.keyboard.press("Escape");
  await app.waitFor("id:drawer-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 2");
});

test("Drawer cycles NSH-native detents via grabber and controlled state, dismisses on backdrop press, and honors lock props", async () => {
  const app = await open("./fixtures/drawer.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  // Backdrop press closes default bottom drawer without leaking through to background action
  await app.press("id:trigger-default");
  await app.waitFor("id:drawer-default-body");
  await app.wait(250);
  await pressDrawerBackdrop(app, "id:bg-action", { x: 20, y: 20 });
  await app.waitFor("id:drawer-default-body", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 1");
  expect(app.texts()).toContain("BgClicks: 0");

  // Explicit accessibilityLabel overrides DrawerTitle fallback
  await app.press("id:open-side-left");
  await app.waitFor("id:drawer-controlled-body");
  await app.wait(250);
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Controlled left drawer",
  });
  await app.keyboard.press("Escape");
  await app.waitFor("id:drawer-controlled-body", { state: "gone" });

  // Locked drawer blocks Escape & backdrop dismissal while still firing onCancel
  await app.press("id:trigger-locked");
  await app.waitFor("id:close-locked-btn");
  await app.wait(250);
  const cancelsBeforeLocked = app.texts().find((t) => t.startsWith("Cancels:"));
  await app.keyboard.press("Escape");
  await app.wait(100);
  expect(app.shows("id:close-locked-btn")).toBe(true);
  expect(app.texts().find((t) => t.startsWith("Cancels:"))).not.toBe(cancelsBeforeLocked);

  const cancelsAfterEscape = app.texts().find((t) => t.startsWith("Cancels:"));
  await pressDrawerBackdrop(app, "id:bg-action", { x: 20, y: 20 });
  await app.wait(100);
  expect(app.shows("id:close-locked-btn")).toBe(true);
  expect(app.texts().find((t) => t.startsWith("Cancels:"))).not.toBe(cancelsAfterEscape);

  await app.press("id:close-locked-btn");
  await app.waitFor("id:close-locked-btn", { state: "gone" });

  // Uncontrolled detents cycle medium -> large -> medium via DrawerSwipeHandle grabber.
  await app.press("id:trigger-detents");
  await app.waitFor("id:drawer-detents-body");
  await app.wait(250);
  expect(app.shows("label:Resize drawer")).toBe(true);
  expect(app.texts()).toContain("Detent: medium");
  expect(app.texts()).toContain("Current detent: medium");
  const mediumCloseBtn = app.layout("id:close-detents-btn");
  expect(mediumCloseBtn).not.toBeNull();
  expect(mediumCloseBtn!.y + mediumCloseBtn!.height).toBeLessThanOrEqual(HEIGHT);
  await snap(app, "drawer", "detent-medium");

  await app.press("label:Resize drawer");
  await app.wait(250);
  expect(app.texts()).toContain("Detent: large");
  expect(app.texts()).toContain("Current detent: large");
  await snap(app, "drawer", "detent-large");

  await app.press("label:Resize drawer");
  await app.wait(250);
  expect(app.texts()).toContain("Detent: medium");

  await app.press("id:close-detents-btn");
  await app.waitFor("id:drawer-detents-body", { state: "gone" });

  // Controlled detent updates via both grabber press and external controls
  await app.press("id:trigger-controlled-detent");
  await app.waitFor("id:close-controlled-detent-btn");
  await app.wait(250);
  expect(app.shows("id:custom-swipe-handle")).toBe(true);
  expect(app.shows("label:Adjust drawer height")).toBe(true);
  expect(app.texts()).toContain("ControlledDetent: fraction:0.4");

  await app.press("label:Adjust drawer height");
  await app.wait(250);
  expect(app.texts()).toContain("ControlledDetent: fraction:0.8");

  await app.press("id:set-detent-40");
  await app.wait(250);
  expect(app.texts()).toContain("ControlledDetent: fraction:0.4");

  await app.press("id:set-detent-80");
  await app.wait(250);
  expect(app.texts()).toContain("ControlledDetent: fraction:0.8");

  await app.press("id:close-controlled-detent-btn");
  await app.waitFor("id:close-controlled-detent-btn", { state: "gone" });
});

test("Standalone DrawerContent with defaultOpen closes via opt-in X button, DrawerClose, and Escape", async () => {
  const app = await open("./fixtures/drawer.tsx", {
    platform: "macos",
    width: WIDTH,
    height: HEIGHT,
  });

  expect(app.shows("id:drawer-standalone-body")).toBe(false);
  expect(app.texts()).toContain("StandaloneCloses: 0");

  // Mount standalone DrawerContent with defaultOpen -> closes via opt-in X close button
  await app.press("id:toggle-standalone-drawer");
  await app.waitFor("id:drawer-standalone-body");
  expect(app.accessibility("role:dialog")).toMatchObject({
    role: "dialog",
    label: "Standalone DefaultOpen Drawer",
  });
  await app.press("id:close-x-standalone");
  await app.waitFor("id:drawer-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 1");

  // Unmount and remount standalone DrawerContent -> closes via DrawerClose
  await app.press("id:toggle-standalone-drawer");
  await app.press("id:toggle-standalone-drawer");
  await app.waitFor("id:drawer-standalone-body");
  await app.press("id:drawer-standalone-close");
  await app.waitFor("id:drawer-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 2");

  // Unmount and remount standalone DrawerContent -> closes via Escape
  await app.press("id:toggle-standalone-drawer");
  await app.press("id:toggle-standalone-drawer");
  await app.waitFor("id:drawer-standalone-body");
  await app.keyboard.press("Escape");
  await app.waitFor("id:drawer-standalone-body", { state: "gone", timeout: 1500 });
  expect(app.texts()).toContain("StandaloneCloses: 3");
});
