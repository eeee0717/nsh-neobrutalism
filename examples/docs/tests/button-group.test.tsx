import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("ButtonGroup supports horizontal/vertical orientations, separators, text slot, button presses, RTL mirroring, and live palette switching", async () => {
  const app = await open("./fixtures/button-group.tsx", {
    platform: "macos",
    width: 640,
    height: 680,
  });

  expect(app.texts()).toContain("Last: none (0)");
  expect(app.texts()).toContain("Align");
  expect(app.texts()).toContain("Palette: green");

  expect(app.accessibility("id:bg-horizontal")).toMatchObject({
    role: "group",
    label: "Alignment actions",
  });
  expect(app.accessibility("id:bg-vertical")).toMatchObject({
    role: "group",
    label: "Vertical actions",
  });

  // Horizontal layout order and perpendicular separator geometry
  const prefixBox = app.layout("id:bg-text-prefix");
  const sepH1 = app.layout("id:bg-sep-h1");
  const leftBtnBox = app.layout("id:bg-btn-left");
  const centerBtnBox = app.layout("id:bg-btn-center");
  expect(prefixBox).not.toBeNull();
  expect(sepH1).not.toBeNull();
  expect(leftBtnBox).not.toBeNull();
  expect(centerBtnBox).not.toBeNull();

  expect(prefixBox!.x).toBeLessThan(leftBtnBox!.x);
  expect(leftBtnBox!.x).toBeLessThan(centerBtnBox!.x);
  expect(sepH1!.width).toBe(2);
  expect(sepH1!.height).toBeGreaterThanOrEqual(leftBtnBox!.height - 1);
  expect(app.layout("id:bg-horizontal")!.clipped).toBe(false);

  // Vertical layout order and perpendicular horizontal separator geometry
  const topBtnBox = app.layout("id:bg-btn-top");
  const sepV1 = app.layout("id:bg-sep-v1");
  const bottomBtnBox = app.layout("id:bg-btn-bottom");
  expect(topBtnBox).not.toBeNull();
  expect(sepV1).not.toBeNull();
  expect(bottomBtnBox).not.toBeNull();

  expect(topBtnBox!.y).toBeLessThan(bottomBtnBox!.y);
  expect(sepV1!.height).toBe(2);
  expect(sepV1!.width).toBeGreaterThanOrEqual(topBtnBox!.width - 1);
  expect(app.layout("id:bg-vertical")!.clipped).toBe(false);

  await snap(app, "button-group", "default");

  // Nested button activation and disabled button rejection
  await app.press("id:bg-btn-left");
  expect(app.texts()).toContain("Last: left (1)");

  await app.press("id:bg-btn-center");
  expect(app.texts()).toContain("Last: center (2)");

  await expect(app.press("id:bg-btn-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Last: center (2)");

  await app.press("id:bg-btn-top");
  await app.press("id:bg-btn-bottom");
  expect(app.texts()).toContain("Last: bottom (4)");

  // Nested ButtonGroup controls
  await app.press("id:bg-btn-prev");
  await app.press("id:bg-btn-2");
  expect(app.texts()).toContain("Last: page-2 (6)");

  // Keyboard focus-visible capture
  await app.keyboard.press("Tab");
  await snap(app, "button-group", "focus-visible");

  // Native RTL horizontal order mirroring
  await app.press("id:bg-toggle-rtl");
  const rtlPrefix = app.layout("id:bg-text-prefix");
  const rtlLeft = app.layout("id:bg-btn-left");
  const rtlCenter = app.layout("id:bg-btn-center");
  expect(rtlPrefix!.x).toBeGreaterThan(rtlLeft!.x);
  expect(rtlLeft!.x).toBeGreaterThan(rtlCenter!.x);
  await snap(app, "button-group", "rtl");

  // Live palette switch
  await app.press("id:bg-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "button-group", "palette-emerald");
});
