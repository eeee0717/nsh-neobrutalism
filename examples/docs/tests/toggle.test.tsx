import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Toggle handles controlled/uncontrolled state, variants, sizes, disabled, keyboard, a11y, and palette switching", async () => {
  const app = await open("./fixtures/toggle.tsx", {
    platform: "macos",
    width: 640,
    height: 540,
  });

  expect(app.texts()).toContain("Uncontrolled: false | Controlled: true");
  expect(app.texts()).toContain("Palette: green");
  expect(app.enabled("id:tg-uncontrolled")).toBe(true);
  expect(app.enabled("id:tg-disabled")).toBe(false);

  expect(app.accessibility("id:tg-uncontrolled")).toMatchObject({
    role: "button",
    pressed: "false",
    disabled: false,
  });
  expect(app.accessibility("id:tg-default-pressed")).toMatchObject({
    role: "button",
    pressed: "true",
    disabled: false,
  });
  expect(app.accessibility("id:tg-controlled")).toMatchObject({
    role: "button",
    pressed: "true",
    disabled: false,
  });
  expect(app.accessibility("id:tg-disabled")).toMatchObject({
    role: "button",
    pressed: "true",
    disabled: true,
  });

  // Size progression: sm < default < lg
  const smBox = app.layout("id:tg-size-sm");
  const defBox = app.layout("id:tg-size-default");
  const lgBox = app.layout("id:tg-size-lg");
  expect(smBox).not.toBeNull();
  expect(defBox).not.toBeNull();
  expect(lgBox).not.toBeNull();
  expect(smBox!.height).toBeLessThan(defBox!.height);
  expect(defBox!.height).toBeLessThan(lgBox!.height);
  expect(defBox!.clipped).toBe(false);

  await snap(app, "toggle", "default");

  // Uncontrolled toggle via press
  await app.press("id:tg-uncontrolled");
  expect(app.accessibility("id:tg-uncontrolled")?.pressed).toBe("true");
  expect(app.texts()).toContain("Uncontrolled: true | Controlled: true");

  // Uncontrolled toggle with defaultPressed toggles off
  await app.press("id:tg-default-pressed");
  expect(app.accessibility("id:tg-default-pressed")?.pressed).toBe("false");

  // Controlled toggle via press and external reset
  await app.press("id:tg-controlled");
  expect(app.accessibility("id:tg-controlled")?.pressed).toBe("false");
  expect(app.texts()).toContain("Uncontrolled: true | Controlled: false");

  await app.press("id:tg-controlled");
  expect(app.accessibility("id:tg-controlled")?.pressed).toBe("true");
  await app.press("id:tg-ctrl-reset");
  expect(app.accessibility("id:tg-controlled")?.pressed).toBe("false");

  // Disabled blocks interaction
  await expect(app.press("id:tg-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.accessibility("id:tg-disabled")?.pressed).toBe("true");

  // Keyboard Tab + Space + Return toggling
  await app.keyboard.press("Tab");
  await snap(app, "toggle", "focus-visible");
  const prevPressed = app.accessibility("id:tg-uncontrolled")?.pressed;
  await app.keyboard.press("Space");
  expect(app.accessibility("id:tg-uncontrolled")?.pressed).toBe(
    prevPressed === "true" ? "false" : "true",
  );
  await app.keyboard.press("Return");
  expect(app.accessibility("id:tg-uncontrolled")?.pressed).toBe(prevPressed);

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "toggle", "palette-emerald");
});
