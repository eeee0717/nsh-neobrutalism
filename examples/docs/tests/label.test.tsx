import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Label renders text, handles disabled dimming, focuses targetRef on press, and updates on applyPalette", async () => {
  const app = await open("./fixtures/label.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.texts()).toContain("Username");
  expect(app.texts()).toContain("Email address");
  expect(app.texts()).toContain("Disabled label");
  expect(app.texts()).toContain("Press count: 0");
  expect(app.texts()).toContain("Focus count: 0");
  expect(app.texts()).toContain("Object focus count: 0");

  expect(app.accessibility("id:label-static")).toMatchObject({
    label: "Static label",
    disabled: false,
  });
  expect(app.accessibility("id:label-disabled")).toMatchObject({
    disabled: true,
  });
  expect(app.viewStyle("id:label-disabled")?.effectiveOpacity).toBeLessThan(1);

  await snap(app, "label", "default");

  // Pressing label with callback ref focuses associated input and invokes onPress
  await app.press("id:label-for-input");
  expect(app.texts()).toContain("Press count: 1");
  expect(app.texts()).toContain("Focus count: 1");

  // Pressing label with object targetRef invokes target.focus()
  await app.press("id:label-object-target");
  expect(app.texts()).toContain("Object focus count: 1");

  // Disabled label ignores press and does not focus or trigger onPress
  await expect(app.press("id:label-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Press count: 1");
  expect(app.texts()).toContain("Focus count: 1");

  // Live palette switch
  await app.press("id:label-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "label", "palette-emerald");
});
