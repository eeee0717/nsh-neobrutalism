import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Checkbox handles uncontrolled/controlled, indeterminate mixed state, disabled, invalid, icon overrides, keyboard, and palette switching", async () => {
  const app = await open("./fixtures/checkbox.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.texts()).toContain(
    "Uncontrolled: false | Controlled: false | Indeterminate: true",
  );
  expect(app.enabled("id:cb-uncontrolled")).toBe(true);
  expect(app.enabled("id:cb-disabled")).toBe(false);

  expect(app.accessibility("id:cb-uncontrolled")).toMatchObject({
    role: "checkbox",
    checked: "false",
    disabled: false,
  });
  expect(app.accessibility("id:cb-default-checked")).toMatchObject({
    role: "checkbox",
    checked: "true",
  });
  expect(app.accessibility("id:cb-indeterminate")).toMatchObject({
    role: "checkbox",
    checked: "mixed",
  });
  expect(app.accessibility("id:cb-disabled")).toMatchObject({
    role: "checkbox",
    checked: "true",
    disabled: true,
  });

  await snap(app, "checkbox", "default");

  // Uncontrolled toggle via press
  await app.press("id:cb-uncontrolled");
  expect(app.accessibility("id:cb-uncontrolled")?.checked).toBe("true");
  expect(app.texts()).toContain(
    "Uncontrolled: true | Controlled: false | Indeterminate: true",
  );

  // Controlled toggle via press
  await app.press("id:cb-controlled");
  expect(app.accessibility("id:cb-controlled")?.checked).toBe("true");
  expect(app.texts()).toContain(
    "Uncontrolled: true | Controlled: true | Indeterminate: true",
  );

  // Indeterminate -> checked on press
  await app.press("id:cb-indeterminate");
  expect(app.accessibility("id:cb-indeterminate")?.checked).toBe("true");
  expect(app.texts()).toContain(
    "Uncontrolled: true | Controlled: true | Indeterminate: false",
  );

  // Disabled blocks interaction
  await expect(app.press("id:cb-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.accessibility("id:cb-disabled")?.checked).toBe("true");

  // Custom indicator slot renders
  expect(app.shows("id:custom-indicator-mark")).toBe(true);

  // Keyboard Tab + Space + Return toggling
  await app.keyboard.press("Tab");
  await snap(app, "checkbox", "focus-visible");
  const prevChecked = app.accessibility("id:cb-uncontrolled")?.checked;
  await app.keyboard.press("Space");
  expect(app.accessibility("id:cb-uncontrolled")?.checked).not.toBe(prevChecked);
  await app.keyboard.press("Return");
  expect(app.accessibility("id:cb-uncontrolled")?.checked).toBe(prevChecked);

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "checkbox", "palette-emerald");
});
