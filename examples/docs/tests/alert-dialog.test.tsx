import { expect, open, test } from "nsh/test";
import { snap, waitForVisual } from "./helpers/visual";

test("AlertDialog renders centered, exposes alertdialog semantics, blocks backdrop dismissal, and closes via Escape, Cancel or Action", async () => {
  const app = await open("./fixtures/alert-dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.shows("id:alert-content-default")).toBe(false);
  expect(app.dialogs()).toEqual([]);

  // Open via AlertDialogTrigger
  await app.press("id:alert-trigger-default");
  await app.waitFor("id:alert-content-default");
  expect(app.texts()).toContain("Uncontrolled: open");
  expect(app.texts()).toContain("Are you absolutely sure?");
  expect(app.shows("id:alert-media-default")).toBe(true);

  // Must NOT invoke imperative OS AlertDialog.show()
  expect(app.dialogs()).toEqual([]);

  // Explicit viewport centering (ADR-0004: never docked at (0, 0))
  const headerLayout = app.layout("id:alert-header-default");
  const footerLayout = app.layout("id:alert-footer-default");
  expect(headerLayout).not.toBeNull();
  expect(footerLayout).not.toBeNull();
  expect(headerLayout!.x).toBeGreaterThan(50);
  expect(headerLayout!.y).toBeGreaterThan(50);
  const centerX = headerLayout!.x + headerLayout!.width / 2;
  const centerY = (headerLayout!.y + footerLayout!.y + footerLayout!.height) / 2;
  expect(Math.abs(centerX - 400)).toBeLessThan(20);
  expect(Math.abs(centerY - 300)).toBeLessThan(20);

  // Backdrop scrim color is bg-black/80 (#000000cc)
  expect(app.viewStyle("id:alert-backdrop-default")?.backgroundColor).toBe("#000000cc");

  // Accessibility semantics: role="alertdialog" + auto-linked title & description
  expect(app.accessibility("id:alert-content-default")).toMatchObject({
    role: "alertdialog",
    label: "Are you absolutely sure?",
    description: "This action cannot be undone and permanently deletes your workspace data.",
  });

  await waitForVisual(app, 200);
  await snap(app, "alert-dialog", "open-default");

  // Escape dismisses by default and fires onCancel.
  await app.keyboard.press("Escape");
  await app.waitFor("id:alert-content-default", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("BlockedCancel: 1");
  await app.press("id:alert-trigger-default");
  await app.waitFor("id:alert-content-default");

  // Backdrop press is blocked by default and fires onCancel
  await app.press("id:alert-backdrop-default", { position: { x: 16, y: 16 } });
  expect(app.shows("id:alert-content-default")).toBe(true);
  expect(app.texts()).toContain("Uncontrolled: open");
  expect(app.texts()).toContain("BlockedCancel: 2");

  // AlertDialogCancel closes cleanly
  await app.press("id:alert-cancel-default");
  await app.waitFor("id:alert-content-default", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("Cancelled: 1");

  // Re-open and close via AlertDialogAction
  await app.press("id:alert-trigger-default");
  await app.waitFor("id:alert-content-default");
  await app.press("id:alert-action-default");
  await app.waitFor("id:alert-content-default", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("Confirmed: 1");
});

test("AlertDialog supports default vs sm widths, AlertDialogMedia, controlled open, closeOnPress={false}, and live applyPalette()", async () => {
  const app = await open("./fixtures/alert-dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  // Measure default width first
  await app.press("id:alert-trigger-default");
  await app.waitFor("id:alert-content-default");
  const defaultWidth = app.layout("id:alert-header-default")!.width;
  await app.press("id:alert-cancel-default");
  await app.waitFor("id:alert-content-default", { state: "gone" });

  // Open size="sm" and confirm narrower centered modal width
  await app.press("id:alert-trigger-sm");
  await app.waitFor("id:alert-content-sm");
  const smHeader = app.layout("id:alert-header-sm");
  expect(smHeader).not.toBeNull();
  expect(smHeader!.width).toBeLessThan(defaultWidth);
  expect(smHeader!.x).toBeGreaterThan(100);
  expect(Math.abs(smHeader!.x + smHeader!.width / 2 - 400)).toBeLessThan(20);
  expect(app.shows("id:alert-media-sm")).toBe(true);
  await waitForVisual(app, 200);
  await snap(app, "alert-dialog", "open-sm");
  await app.press("id:alert-cancel-sm");
  await app.waitFor("id:alert-content-sm", { state: "gone" });

  // Controlled open/close
  expect(app.texts()).toContain("Controlled: closed");
  await app.press("id:alert-trigger-controlled");
  await app.waitFor("id:alert-content-controlled");
  expect(app.texts()).toContain("Controlled: open");
  await app.press("id:alert-action-controlled");
  await app.waitFor("id:alert-content-controlled", { state: "gone" });
  expect(app.texts()).toContain("Controlled: closed");

  // AlertDialogAction with closeOnPress={false} runs handler without closing
  await app.press("id:alert-trigger-stay");
  await app.waitFor("id:alert-content-stay");
  await app.press("id:alert-action-stay");
  expect(app.texts()).toContain("StayOpenClicks: 1");
  expect(app.shows("id:alert-content-stay")).toBe(true);
  await app.press("id:alert-cancel-stay");
  await app.waitFor("id:alert-content-stay", { state: "gone" });

  // Live applyPalette() updates AlertDialog cleanly
  await app.press("id:alert-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:alert-trigger-default");
  await app.waitFor("id:alert-content-default");
  await waitForVisual(app, 200);
  await snap(app, "alert-dialog", "palette-emerald");
  await app.press("id:alert-cancel-default");
  await app.waitFor("id:alert-content-default", { state: "gone" });
});

test("AlertDialog traps Tab focus inside the modal and restores focus to the trigger on close", async () => {
  const app = await open("./fixtures/alert-dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  // Focus first trigger via Tab and open with Enter
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  await app.waitFor("id:alert-content-default");

  // autoFocus lands on 1st control ("Cancel"); Tab moves to 2nd ("Continue"); Tab wraps back to 1st ("Cancel")
  await app.keyboard.press("Tab");
  await waitForVisual(app, 100);
  await snap(app, "alert-dialog", "focus-visible");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  await app.waitFor("id:alert-content-default", { state: "gone" });
  expect(app.texts()).toContain("Cancelled: 1");

  // Focus restored to trigger: pressing Enter re-opens the alert dialog
  await app.keyboard.press("Enter");
  await app.waitFor("id:alert-content-default");
  expect(app.texts()).toContain("Uncontrolled: open");
  await app.press("id:alert-cancel-default");
  await app.waitFor("id:alert-content-default", { state: "gone" });
});
