import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Spinner renders sm/default/lg sizes, supports icon override, reports progressbar/busy semantics, and updates on applyPalette", async () => {
  const app = await open("./fixtures/spinner.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  // All three size presets mount with expected dimensions (16 / 20 / 32)
  expect(app.shows("id:spinner-sm")).toBe(true);
  expect(app.shows("id:spinner-default")).toBe(true);
  expect(app.shows("id:spinner-lg")).toBe(true);

  const smLayout = app.layout("id:spinner-sm");
  const defaultLayout = app.layout("id:spinner-default");
  const lgLayout = app.layout("id:spinner-lg");
  expect(smLayout).not.toBeNull();
  expect(defaultLayout).not.toBeNull();
  expect(lgLayout).not.toBeNull();
  expect(smLayout!.width).toBe(16);
  expect(smLayout!.height).toBe(16);
  expect(defaultLayout!.width).toBe(20);
  expect(defaultLayout!.height).toBe(20);
  expect(lgLayout!.width).toBe(32);
  expect(lgLayout!.height).toBe(32);
  expect(smLayout!.clipped).toBe(false);
  expect(defaultLayout!.clipped).toBe(false);
  expect(lgLayout!.clipped).toBe(false);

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

  // Live applyPalette() updates cleanly
  await app.press("id:spinner-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "spinner", "palette-emerald");
});
