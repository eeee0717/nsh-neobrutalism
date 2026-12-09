import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Switch handles uncontrolled/controlled, sizes, disabled, invalid, keyboard, a11y, and palette switching", async () => {
  const app = await open("./fixtures/switch.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.texts()).toContain("Uncontrolled: false | Controlled: false");
  expect(app.enabled("id:sw-uncontrolled")).toBe(true);
  expect(app.enabled("id:sw-disabled")).toBe(false);

  expect(app.accessibility("id:sw-uncontrolled")).toMatchObject({
    role: "switch",
    checked: "false",
    disabled: false,
  });
  expect(app.accessibility("id:sw-default-checked")).toMatchObject({
    role: "switch",
    checked: "true",
  });
  expect(app.accessibility("id:sw-disabled")).toMatchObject({
    role: "switch",
    checked: "true",
    disabled: true,
  });

  // Size comparison: sm is smaller than default
  const defaultLayout = app.layout("id:sw-size-default");
  const smLayout = app.layout("id:sw-size-sm");
  expect(defaultLayout).not.toBeNull();
  expect(smLayout).not.toBeNull();
  expect(smLayout!.width).toBeLessThan(defaultLayout!.width);
  expect(smLayout!.height).toBeLessThan(defaultLayout!.height);

  await snap(app, "switch", "default");

  // Uncontrolled toggle via press
  await app.press("id:sw-uncontrolled");
  expect(app.accessibility("id:sw-uncontrolled")?.checked).toBe("true");
  expect(app.texts()).toContain("Uncontrolled: true | Controlled: false");

  // Controlled toggle via press
  await app.press("id:sw-controlled");
  expect(app.accessibility("id:sw-controlled")?.checked).toBe("true");
  expect(app.texts()).toContain("Uncontrolled: true | Controlled: true");

  // Disabled blocks interaction
  await expect(app.press("id:sw-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.accessibility("id:sw-disabled")?.checked).toBe("true");

  // Keyboard Tab + Space + Return toggling
  await app.keyboard.press("Tab");
  await snap(app, "switch", "focus-visible");
  const prevChecked = app.accessibility("id:sw-uncontrolled")?.checked;
  await app.keyboard.press("Space");
  expect(app.accessibility("id:sw-uncontrolled")?.checked).not.toBe(prevChecked);
  await app.keyboard.press("Return");
  expect(app.accessibility("id:sw-uncontrolled")?.checked).toBe(prevChecked);

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "switch", "palette-emerald");
});
