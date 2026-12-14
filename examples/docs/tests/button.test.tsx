import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Button renders variants/sizes, handles press & disabled, keyboard focus, and live palette switching", async () => {
  const app = await open("./fixtures/button.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.texts()).toContain("Count: 0");
  expect(app.texts()).toContain("Palette: green");
  expect(app.enabled("id:btn-default")).toBe(true);
  expect(app.enabled("id:btn-disabled")).toBe(false);

  expect(app.accessibility("id:btn-default")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.accessibility("id:btn-disabled")).toMatchObject({
    role: "button",
    disabled: true,
  });
  expect(app.accessibility("id:btn-icon")).toMatchObject({
    role: "button",
    label: "Add item",
  });

  await snap(app, "button", "default");

  // Pointer interactions across variants + children slot
  await app.press("id:btn-default");
  await app.press("id:btn-neutral");
  await app.press("id:btn-no-shadow");
  await app.press("id:btn-reverse");
  await app.press("id:btn-custom");
  expect(app.texts()).toContain("Count: 5");

  await expect(app.press("id:btn-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Count: 5");

  // Hover & keyboard Tab/Space/Enter focus-visible check
  await app.hover("id:btn-reverse");
  await snap(app, "button", "hover-reverse");

  await app.keyboard.press("Tab");
  await snap(app, "button", "focus-visible");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Count: 6");

  // Live applyPalette() updates cleanly without color lag
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "button", "palette-emerald");
});
