import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Badge renders variants, Content Icons, static/interactive button & link semantics, keyboard activation, and live palette updates", async () => {
  const app = await open("./fixtures/badge.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.texts()).toContain("Default");
  expect(app.texts()).toContain("Neutral");
  expect(app.texts()).toContain("Featured");
  expect(app.texts()).toContain("Override");
  expect(app.texts()).toContain("Interactive Button");
  expect(app.texts()).toContain("Docs Link");
  expect(app.texts()).toContain("Press count: 0");
  expect(app.texts()).toContain("Opened: none");

  // Badge shrinks to content rather than stretching to container width
  const defaultLayout = app.layout("id:badge-default");
  expect(defaultLayout).not.toBeNull();
  expect(defaultLayout!.width).toBeLessThan(200);

  // Host prop forwarding & consumer class override (destructive -> #ff4d50ff)
  expect(app.accessibility("id:badge-custom")?.label).toBe("Custom badge");
  expect(app.viewStyle("id:badge-custom")?.backgroundColor).toBe("#ff4d50ff");

  // Interactive semantics (button & link)
  expect(app.accessibility("id:badge-btn")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.accessibility("id:badge-btn-disabled")).toMatchObject({
    role: "button",
    disabled: true,
  });
  expect(app.accessibility("id:badge-link")).toMatchObject({
    role: "link",
    disabled: false,
  });

  await snap(app, "badge", "default");

  // Pointer press on interactive button badge and link badge
  await app.press("id:badge-btn");
  expect(app.texts()).toContain("Press count: 1");

  await expect(app.press("id:badge-btn-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Press count: 1");

  await app.press("id:badge-link");
  expect(app.texts()).toContain("Opened: https://neobrutalism.dev");
  expect(app.texts()).toContain("Press count: 2");

  // Keyboard Tab + Space focus-visible activation on interactive button badge
  await app.keyboard.press("Tab");
  await snap(app, "badge", "focus-visible");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Press count: 3");

  // Live applyPalette() updates cleanly
  await app.press("id:badge-palette-amber");
  expect(app.texts()).toContain("Palette: amber");
  await snap(app, "badge", "palette-amber");
});
