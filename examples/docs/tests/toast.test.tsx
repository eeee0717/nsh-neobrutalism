import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

let cachedRealTarget: boolean | undefined;

test("Toast renders variants, role=alert accessibility, ToastAction, ToastClose, icon overrides, and live palette updates", async () => {
  const app = await open("./fixtures/toast.tsx", {
    platform: "macos",
    width: 720,
    height: 560,
  });
  cachedRealTarget = await isRealTarget(app);

  // Idle Toaster renders no overlay
  expect(app.texts()).toContain("Active: 0");
  expect(app.shows("id:toast-overlay")).toBe(false);

  // Trigger default, success, and error toasts (fills default limit of 3)
  await app.press("id:trigger-default");
  await app.press("id:trigger-success");
  await app.press("id:trigger-error");
  expect(app.texts()).toContain("Active: 3");
  expect(app.shows("id:toast-default")).toBe(true);
  expect(app.shows("id:toast-success")).toBe(true);
  expect(app.shows("id:toast-error")).toBe(true);
  expect(app.texts()).toContain("Event created");
  expect(app.texts()).toContain("Changes saved");
  expect(app.texts()).toContain("Deployment failed");

  // Accessibility: role="alert" and synthesized label from title + description
  const errA11y = app.accessibility("id:toast-error");
  expect(errA11y).toMatchObject({ role: "alert" });
  expect(errA11y?.label).toContain("Deployment failed");
  expect(errA11y?.label).toContain("Could not reach build worker.");

  // ADR-0004 >= 4px edge clearance around ToastStack inside Overlay
  const errLayout = app.layout("id:toast-error");
  expect(errLayout).not.toBeNull();
  expect(errLayout!.clipped).toBe(false);
  expect(errLayout!.x + errLayout!.width).toBeLessThanOrEqual(720 - 4);
  expect(errLayout!.y + errLayout!.height).toBeLessThanOrEqual(560 - 4);

  await snap(app, "toast", "stack-variants");

  // Hovering the stack expands it and shows all 3 stacked variants clearly
  await app.hover("id:toast-error");
  expect(app.texts()).toContain("Expanded: yes");
  await snap(app, "toast", "stack-expanded");
  await app.hover("id:hover-away");

  // Dismiss all and inspect info + warning + loading variants (with spinning LoaderCircle)
  await app.press("id:dismiss-all");
  await app.waitUntil(() => !app.shows("id:toast-error"), { timeout: 2000 });

  await app.press("id:trigger-info");
  await app.press("id:trigger-warning");
  await app.press("id:trigger-loading");
  expect(app.texts()).toContain("Update available");
  expect(app.texts()).toContain("Storage almost full");
  expect(app.texts()).toContain("Publishing package...");
  await app.hover("id:toast-loading");
  await snap(app, "toast", "info-warning-loading");
  await app.hover("id:hover-away");

  // Clean slate for Action + Close + useToastManager + Chrome Icon overrides
  await app.press("id:dismiss-all");
  await app.waitUntil(() => !app.shows("id:toast-loading"), { timeout: 2000 });

  await app.press("id:trigger-action");
  expect(app.shows("id:toast-action")).toBe(true);
  expect(app.shows("id:toast-action-btn")).toBe(true);
  await snap(app, "toast", "with-action");

  await app.press("id:toast-action-btn");
  expect(app.texts()).toContain("Actions: 1");
  await app.waitUntil(() => !app.shows("id:toast-action"), { timeout: 2000 });

  // Chrome Icon overrides + explicit ToastClose button dismissal
  await app.press("id:toggle-custom-icons");
  await app.press("id:trigger-success");
  expect(app.shows("id:custom-success-icon")).toBe(true);
  expect(app.shows("id:custom-close-icon")).toBe(true);
  await app.press("label:Close");
  await app.waitUntil(() => !app.shows("id:toast-success"), { timeout: 2000 });

  // useToastManager context trigger + live palette switch
  await app.press("id:trigger-via-context");
  expect(app.shows("id:toast-ctx")).toBe(true);
  expect(app.texts()).toContain("Context toast");
  await app.press("id:palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "toast", "palette-emerald");
});

test("Toast supports promise lifecycle (loading -> success and loading -> error) and centered positions", async () => {
  const app = await open("./fixtures/toast.tsx", {
    platform: "macos",
    width: 720,
    height: 560,
  });

  // Switch to bottomCenter and verify ADR-0004 horizontal centering (left-0 right-0 items-center)
  await app.press("id:pos-bottomCenter");
  expect(app.texts()).toContain("Position: bottomCenter");

  await app.press("id:trigger-promise");
  expect(app.shows("id:toast-promise")).toBe(true);
  expect(app.texts()).toContain("Saving record...");

  const centeredLayout = app.layout("id:toast-promise");
  expect(centeredLayout).not.toBeNull();
  const centerX = centeredLayout!.x + centeredLayout!.width / 2;
  expect(Math.abs(centerX - 360)).toBeLessThan(20);
  expect(centeredLayout!.y + centeredLayout!.height).toBeLessThanOrEqual(560 - 4);
  await snap(app, "toast", "bottom-center-loading");

  // Resolve promise -> updates in place to success
  await app.press("id:resolve-promise");
  expect(app.texts()).toContain("Saved Invoice #42");
  expect(app.texts()).not.toContain("Saving record...");

  // Move to topCenter and verify horizontal centering + top edge clearance
  await app.press("id:pos-topCenter");
  const topCenteredLayout = app.layout("id:toast-promise");
  expect(topCenteredLayout).not.toBeNull();
  expect(topCenteredLayout!.clipped).toBe(false);
  expect(Math.abs(topCenteredLayout!.x + topCenteredLayout!.width / 2 - 360)).toBeLessThan(20);
  expect(topCenteredLayout!.y).toBeGreaterThanOrEqual(4);
  await snap(app, "toast", "top-center-success");

  // Verify remaining 3 edge positions preserve >= 4px shadow clearance
  await app.press("id:pos-topLeft");
  const topLeftLayout = app.layout("id:toast-promise");
  expect(topLeftLayout).not.toBeNull();
  expect(topLeftLayout!.clipped).toBe(false);
  expect(topLeftLayout!.x).toBeGreaterThanOrEqual(4);
  expect(topLeftLayout!.y).toBeGreaterThanOrEqual(4);
  expect(topLeftLayout!.x).toBeLessThan(100);

  await app.press("id:pos-topRight");
  const topRightLayout = app.layout("id:toast-promise");
  expect(topRightLayout).not.toBeNull();
  expect(topRightLayout!.clipped).toBe(false);
  expect(topRightLayout!.x + topRightLayout!.width).toBeLessThanOrEqual(720 - 4);
  expect(topRightLayout!.y).toBeGreaterThanOrEqual(4);
  expect(topRightLayout!.x).toBeGreaterThan(300);

  await app.press("id:pos-bottomLeft");
  const bottomLeftLayout = app.layout("id:toast-promise");
  expect(bottomLeftLayout).not.toBeNull();
  expect(bottomLeftLayout!.clipped).toBe(false);
  expect(bottomLeftLayout!.x).toBeGreaterThanOrEqual(4);
  expect(bottomLeftLayout!.y + bottomLeftLayout!.height).toBeLessThanOrEqual(560 - 4);
  expect(bottomLeftLayout!.x).toBeLessThan(100);
  expect(bottomLeftLayout!.y).toBeGreaterThan(350);

  // Dismiss and test promise rejection -> updates in place to error
  await app.press("id:dismiss-all");
  await app.waitUntil(() => !app.shows("id:toast-promise"), { timeout: 2000 });

  await app.press("id:pos-bottomRight");
  await app.press("id:trigger-promise");
  expect(app.texts()).toContain("Saving record...");
  await app.press("id:reject-promise");
  expect(app.texts()).toContain("Save failed: network offline");
  await snap(app, "toast", "promise-error");
});

test("Toast dismisses newest on Escape and supports swipe-to-dismiss via app.drag()", async () => {
  const app = await open("./fixtures/toast.tsx", {
    platform: "macos",
    width: 720,
    height: 560,
  });

  // Push two toasts: default (older), then error (newest)
  await app.press("id:trigger-default");
  await app.press("id:trigger-error");
  expect(app.shows("id:toast-default")).toBe(true);
  expect(app.shows("id:toast-error")).toBe(true);

  // Escape dismisses newest toast first (error), keeping older (default)
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:toast-error"), { timeout: 2000 });
  expect(app.shows("id:toast-default")).toBe(true);

  // Drag right past swipeThreshold (50) dismisses the remaining toast
  await app.drag("id:toast-default", { x: 160, y: 0 });
  await app.waitUntil(() => !app.shows("id:toast-default"), { timeout: 2000 });
  expect(app.texts()).toContain("Active: 0");
});

test("Toast pauses auto-dismiss on hover and completes deterministic auto-hide & exit cleanup under manual clock (headless)", async () => {
  if (cachedRealTarget === true || Boolean(process.env?.NSH_TEST_TARGET)) {
    return;
  }
  if (cachedRealTarget === undefined) {
    const probe = await open("./fixtures/toast.tsx", {
      platform: "macos",
      width: 720,
      height: 560,
    });
    if (await isRealTarget(probe)) {
      return;
    }
  }

  const app = await open("./fixtures/toast.tsx", {
    platform: "macos",
    width: 720,
    height: 560,
    clock: {},
  });

  // Trigger toast with 1000ms timeout
  await app.press("id:trigger-auto");
  expect(app.shows("id:toast-auto")).toBe(true);
  expect(app.texts()).toContain("Active: 1");

  // Advance past enter duration (~400ms) so toast is present, then hover to pause timeout
  await app.clock!.runFor(500);
  expect(app.shows("id:toast-auto")).toBe(true);

  await app.hover("id:toast-auto");
  expect(app.texts()).toContain("Expanded: yes");

  // Wait well beyond the 1000ms timeout while hovered -> must remain visible!
  await app.clock!.runFor(2500);
  expect(app.shows("id:toast-auto")).toBe(true);
  expect(app.texts()).toContain("Active: 1");

  // Move pointer away -> timeout resumes, expires, exits, and cleans up completely
  await app.hover("id:hover-away");
  expect(app.texts()).toContain("Expanded: no");
  await app.clock!.runFor(2500);
  expect(app.shows("id:toast-auto")).toBe(false);
  expect(app.texts()).toContain("Active: 0");
  expect(app.shows("id:toast-overlay")).toBe(false);
});
