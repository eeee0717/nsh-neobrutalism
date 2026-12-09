import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("RadioGroup manages controlled/uncontrolled state, orientation layout, arrow roving focus, disabled/invalid, custom indicator, and palette switching", async () => {
  const app = await open("./fixtures/radio-group.tsx", {
    platform: "macos",
    width: 640,
    height: 540,
  });

  expect(app.texts()).toContain(
    "Uncontrolled: comfortable | Controlled: email | Horizontal: left",
  );

  // Accessibility roles and initial checked/disabled states
  expect(app.accessibility("id:rg-uncontrolled")?.role).toBe("radiogroup");
  expect(app.accessibility("id:rg-opt-comfortable")).toMatchObject({
    role: "radio",
    checked: "true",
    disabled: false,
  });
  expect(app.accessibility("id:rg-opt-default")).toMatchObject({
    role: "radio",
    checked: "false",
    disabled: false,
  });
  expect(app.accessibility("id:rg-opt-disabled")).toMatchObject({
    role: "radio",
    disabled: true,
  });
  expect(app.accessibility("id:rg-gd-a")).toMatchObject({
    role: "radio",
    checked: "true",
    disabled: true,
  });
  expect(app.accessibility("id:rg-gd-b")).toMatchObject({
    role: "radio",
    checked: "false",
    disabled: true,
  });

  // Orientation layout check: vertical stacks along y; horizontal lays out along x
  const vFirst = app.layout("id:rg-opt-default");
  const vThird = app.layout("id:rg-opt-comfortable");
  expect(vFirst).not.toBeNull();
  expect(vThird).not.toBeNull();
  expect(vThird!.y).toBeGreaterThan(vFirst!.y);

  const hLeft = app.layout("id:rg-h-left");
  const hCenter = app.layout("id:rg-h-center");
  const hRight = app.layout("id:rg-h-right");
  expect(hLeft).not.toBeNull();
  expect(hCenter).not.toBeNull();
  expect(hRight).not.toBeNull();
  expect(hCenter!.x).toBeGreaterThan(hLeft!.x);
  expect(hRight!.x).toBeGreaterThan(hCenter!.x);
  expect(Math.abs(hLeft!.y - hCenter!.y)).toBeLessThan(2);

  // Custom indicator renders on checked item
  expect(app.shows("id:rg-custom-dot")).toBe(true);

  await snap(app, "radio-group", "default");

  // Uncontrolled selection via press
  await app.press("id:rg-opt-default");
  expect(app.accessibility("id:rg-opt-default")?.checked).toBe("true");
  expect(app.accessibility("id:rg-opt-comfortable")?.checked).toBe("false");
  expect(app.texts()).toContain(
    "Uncontrolled: default | Controlled: email | Horizontal: left",
  );

  // Clicking an already-checked radio does NOT uncheck it
  await app.press("id:rg-opt-default");
  expect(app.accessibility("id:rg-opt-default")?.checked).toBe("true");

  // Disabled item and disabled group block interaction
  await expect(app.press("id:rg-opt-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  await expect(app.press("id:rg-gd-b")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.accessibility("id:rg-gd-a")?.checked).toBe("true");

  // Controlled selection via press
  await app.press("id:rg-ctrl-sms");
  expect(app.accessibility("id:rg-ctrl-sms")?.checked).toBe("true");
  expect(app.accessibility("id:rg-ctrl-email")?.checked).toBe("false");
  expect(app.shows("id:rg-custom-dot")).toBe(false);

  // Keyboard arrow roving focus: Tab enters first group at currently checked radio ("default"),
  // then "down" skips disabled middle item to "comfortable", and "up" returns to "default".
  await app.keyboard.press("Tab");
  await app.keyboard.press("down");
  expect(app.accessibility("id:rg-opt-comfortable")?.checked).toBe("true");
  await app.keyboard.press("up");
  expect(app.accessibility("id:rg-opt-default")?.checked).toBe("true");

  // Tab twice more to reach horizontal RadioGroup (past controlled group)
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await snap(app, "radio-group", "focus-visible");
  await app.keyboard.press("right");
  expect(app.accessibility("id:rg-h-center")?.checked).toBe("true");
  await app.keyboard.press("right");
  expect(app.accessibility("id:rg-h-right")?.checked).toBe("true");
  await app.keyboard.press("left");
  expect(app.accessibility("id:rg-h-center")?.checked).toBe("true");

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "radio-group", "palette-emerald");
});
