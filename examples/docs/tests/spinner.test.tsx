import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Spinner renders its size presets, aligns with labels, supports icon override, and reports progressbar/busy semantics", async () => {
  const app = await open("./fixtures/spinner.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  for (const [preset, size] of [["sm", 16], ["default", 16], ["md", 24], ["lg", 32]] as const) {
    expect(app.layout(`id:spinner-${preset}`)).toMatchObject({ width: size, height: size, clipped: false });
  }

  for (const [sample, label, size] of [["in-button", "Please wait", 16], ["with-badge", "Syncing", 12]] as const) {
    for (const index of [0, 1]) {
      const graphic = app.layout(`id:spinner-${sample} >> role:progressbar >> nth=${index}`);
      const text = app.layout(`id:spinner-${sample} >> text:${label} >> nth=${index}`);
      expect(graphic).toMatchObject({ width: size, height: size, clipped: false });
      expect(text).not.toBeNull();
      expect(Math.abs(graphic!.y + graphic!.height / 2 - text!.y - text!.height / 2)).toBeLessThanOrEqual(1);
    }
  }

  // Default accessibility: role="progressbar", busy=true, label="Loading"
  expect(app.accessibility("id:spinner-default")).toMatchObject({
    role: "progressbar",
    label: "Loading",
    busy: true,
  });

  // Overridable accessibilityLabel & accessibilityState
  expect(app.accessibility("id:spinner-primary-surface")).toMatchObject({
    role: "progressbar",
    label: "Syncing workspace",
    busy: true,
  });
  expect(app.accessibility("id:spinner-not-busy")).toMatchObject({
    role: "progressbar",
    label: "Idle indicator",
    busy: false,
  });

  // Custom JSX.Element icon overrides render inside the host container
  expect(app.shows("id:spinner-custom-icon")).toBe(true);
  expect(app.shows("id:spinner-custom-glyph")).toBe(true);
  expect(app.shows("id:spinner-text-glyph")).toBe(true);
  expect(app.texts()).toContain("WAIT");
  expect(app.accessibility("id:spinner-custom-icon")).toMatchObject({
    role: "progressbar",
    label: "Refreshing feed",
    busy: true,
  });

  await snap(app, "spinner", "default");
  if (await isRealTarget(app)) {
    await app.wait(137);
    await snap(app, "spinner", "next-phase");
  }

  // Live applyPalette() updates cleanly
  await app.press("id:spinner-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "spinner", "palette-emerald");
});
