import { expect, open, test } from "nsh/test";
import { snap, waitForVisual } from "./helpers/visual";

test("Dialog opens centered over bg-black/80 backdrop, exposes dialog semantics, and dismisses via close button, DialogClose, Escape, and backdrop press", async () => {
  const app = await open("./fixtures/dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.shows("id:dialog-content-uncontrolled")).toBe(false);
  expect(app.accessibility("id:dialog-trigger-uncontrolled")).toMatchObject({
    role: "button",
    expanded: false,
  });

  // Open via DialogTrigger
  await app.press("id:dialog-trigger-uncontrolled");
  await app.waitFor("id:dialog-content-uncontrolled");
  expect(app.texts()).toContain("Uncontrolled: open");
  expect(app.texts()).toContain("Edit Profile");
  expect(app.texts()).toContain("Update your public display name and save changes.");
  expect(app.accessibility("id:dialog-trigger-uncontrolled")).toMatchObject({
    role: "button",
    expanded: true,
  });

  // Explicit viewport centering (ADR-0004: never docked at (0, 0))
  const headerLayout = app.layout("id:dialog-header-uncontrolled");
  const footerLayout = app.layout("id:dialog-footer-uncontrolled");
  expect(headerLayout).not.toBeNull();
  expect(footerLayout).not.toBeNull();
  expect(headerLayout!.x).toBeGreaterThan(50);
  expect(headerLayout!.y).toBeGreaterThan(50);
  const centerX = headerLayout!.x + headerLayout!.width / 2;
  const centerY = (headerLayout!.y + footerLayout!.y + footerLayout!.height) / 2;
  expect(Math.abs(centerX - 400)).toBeLessThan(20);
  expect(Math.abs(centerY - 300)).toBeLessThan(20);

  // Backdrop scrim color is bg-black/80 (#000000cc)
  const backdropStyle = app.viewStyle("id:dialog-backdrop-uncontrolled");
  expect(backdropStyle?.backgroundColor).toBe("#000000cc");

  // Accessibility semantics: role="dialog" + auto-linked title/description + default Close button
  expect(app.accessibility("id:dialog-content-uncontrolled")).toMatchObject({
    role: "dialog",
    label: "Edit Profile",
    description: "Update your public display name and save changes.",
  });
  expect(app.accessibility("label:Close")).toMatchObject({
    role: "button",
    label: "Close",
  });

  await waitForVisual(app, 200);
  await snap(app, "dialog", "open-default");

  // Close via top-right X close button
  await app.press("label:Close");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");

  // Re-open and close via DialogClose button
  await app.press("id:dialog-trigger-uncontrolled");
  await app.waitFor("id:dialog-content-uncontrolled");
  await app.press("id:dialog-close-cancel");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");

  // Re-open and dismiss via Escape
  await app.press("id:dialog-trigger-uncontrolled");
  await app.waitFor("id:dialog-content-uncontrolled");
  await app.keyboard.press("Escape");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("CancelCount: 1");

  // Re-open and dismiss via backdrop press outside centered panel
  await app.press("id:dialog-trigger-uncontrolled");
  await app.waitFor("id:dialog-content-uncontrolled");
  await app.press("id:dialog-backdrop-uncontrolled", { position: { x: 16, y: 16 } });
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("CancelCount: 2");
});

test("Dialog supports controlled open, showCloseButton={false}, closeIcon override, dismiss flags, and live applyPalette()", async () => {
  const app = await open("./fixtures/dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  // Controlled open/close
  expect(app.texts()).toContain("Controlled: closed");
  await app.press("id:dialog-trigger-controlled");
  await app.waitFor("id:dialog-content-controlled");
  expect(app.texts()).toContain("Controlled: open");
  await app.press("id:dialog-controlled-close");
  await app.waitFor("id:dialog-content-controlled", { state: "gone" });
  expect(app.texts()).toContain("Controlled: closed");

  // Custom closeIcon & accessibility label override
  await app.press("id:dialog-trigger-custom-icon");
  await app.waitFor("id:dialog-content-custom-icon");
  expect(app.accessibility("id:dialog-custom-close-btn")).toMatchObject({
    role: "button",
    label: "Dismiss modal",
  });
  await app.press("id:dialog-custom-close-btn");
  await app.waitFor("id:dialog-content-custom-icon", { state: "gone" });

  // showCloseButton={false} omits top-right close button
  await app.press("id:dialog-trigger-no-close");
  await app.waitFor("id:dialog-content-no-close");
  expect(app.shows("label:Close")).toBe(false);
  await app.press("id:dialog-no-close-dismiss");
  await app.waitFor("id:dialog-content-no-close", { state: "gone" });

  // closeOnEscape={false} and closeOnBackdropPress={false} block dismissal while firing onCancel
  await app.press("id:dialog-trigger-locked");
  await app.waitFor("id:dialog-content-locked");
  await app.keyboard.press("Escape");
  expect(app.shows("id:dialog-content-locked")).toBe(true);
  expect(app.texts()).toContain("LockedCancel: 1");
  await app.press("id:dialog-backdrop-locked", { position: { x: 16, y: 16 } });
  expect(app.shows("id:dialog-content-locked")).toBe(true);
  expect(app.texts()).toContain("LockedCancel: 2");
  await app.press("id:dialog-locked-close");
  await app.waitFor("id:dialog-content-locked", { state: "gone" });

  // Live applyPalette() updates open dialog cleanly
  await app.press("id:dialog-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:dialog-trigger-uncontrolled");
  await app.waitFor("id:dialog-content-uncontrolled");
  await waitForVisual(app, 200);
  await snap(app, "dialog", "palette-emerald");
  await app.keyboard.press("Escape");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
});

test("Dialog traps Tab focus inside the modal and restores focus to the trigger on close", async () => {
  const app = await open("./fixtures/dialog.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  // Focus first trigger via Tab and open with Enter
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  await app.waitFor("id:dialog-content-uncontrolled");

  // autoFocus lands on 1st control ("Cancel"); Tab moves to 2nd ("Save Changes")
  await app.keyboard.press("Tab");
  await waitForVisual(app, 100);
  await snap(app, "dialog", "focus-visible");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("SaveCount: 1");

  // Tab moves to 3rd control (X close button), then wraps back to 1st ("Cancel") inside modal
  await app.keyboard.press("Tab");
  await waitForVisual(app, 100);
  await snap(app, "dialog", "focus-close-btn");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
  expect(app.texts()).toContain("Uncontrolled: closed");

  // Focus was restored to the trigger: pressing Enter re-opens the dialog immediately
  await app.keyboard.press("Enter");
  await app.waitFor("id:dialog-content-uncontrolled");
  expect(app.texts()).toContain("Uncontrolled: open");
  await app.keyboard.press("Escape");
  await app.waitFor("id:dialog-content-uncontrolled", { state: "gone" });
});
