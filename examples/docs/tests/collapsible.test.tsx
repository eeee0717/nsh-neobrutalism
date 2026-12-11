import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Collapsible supports uncontrolled toggling, auto-wired trigger a11y, state retention, and disabled state", async () => {
  const app = await open("./fixtures/collapsible.tsx", {
    platform: "macos",
    width: 720,
    height: 700,
  });

  // Uncontrolled starts closed
  expect(app.shows("id:col-u-content")).toBe(false);
  expect(app.texts()).toContain("nsh-neobrutalism");
  expect(app.texts()).not.toContain("nsh-icon");
  expect(app.accessibility("id:col-u-trigger")).toMatchObject({
    role: "button",
    label: "Toggle starred packages",
    expanded: false,
    disabled: false,
  });

  await snap(app, "collapsible", "default");

  // Press trigger opens content and updates expanded state
  await app.press("id:col-u-trigger");
  expect(app.shows("id:col-u-content")).toBe(true);
  expect(app.texts()).toContain("nsh-icon");
  expect(app.texts()).toContain("Retained counter: 0");
  expect(app.accessibility("id:col-u-trigger")).toMatchObject({
    role: "button",
    expanded: true,
    disabled: false,
  });

  // Mutate inner state, collapse, and reopen -> nsh/base Collapsible retains state
  await app.press("id:col-retained-inc");
  expect(app.texts()).toContain("Retained counter: 1");

  await snap(app, "collapsible", "expanded");

  await app.press("id:col-u-trigger");
  expect(app.shows("id:col-u-content")).toBe(false);
  expect(app.accessibility("id:col-u-trigger")?.expanded).toBe(false);

  await app.press("id:col-u-trigger");
  expect(app.shows("id:col-u-content")).toBe(true);
  expect(app.texts()).toContain("Retained counter: 1");

  // Disabled collapsible blocks trigger press
  expect(app.accessibility("id:col-d-trigger")).toMatchObject({
    role: "button",
    expanded: false,
    disabled: true,
  });
  expect(app.enabled("id:col-d-trigger")).toBe(false);
  await expect(app.press("id:col-d-trigger")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.shows("id:col-d-content")).toBe(false);
});

test("Collapsible supports controlled state, reversed layout order with reveal, keyboard Space/Enter, and live palette switching", async () => {
  const app = await open("./fixtures/collapsible.tsx", {
    platform: "macos",
    width: 720,
    height: 700,
  });

  // Controlled collapsible starts open with content positioned above trigger
  expect(app.texts()).toContain("Controlled open: true (0)");
  expect(app.shows("id:col-c-content")).toBe(true);
  expect(app.accessibility("id:col-c-trigger")).toMatchObject({
    role: "button",
    expanded: true,
    disabled: false,
  });

  const contentLayout = app.layout("id:col-c-content");
  const triggerLayout = app.layout("id:col-c-trigger");
  expect(contentLayout).not.toBeNull();
  expect(triggerLayout).not.toBeNull();
  expect(contentLayout!.y).toBeLessThan(triggerLayout!.y);

  // Press controlled trigger closes content via reveal
  await app.press("id:col-c-trigger");
  expect(app.texts()).toContain("Controlled open: false (1)");
  expect(app.accessibility("id:col-c-trigger")?.expanded).toBe(false);
  await app.waitUntil(() => !app.shows("id:col-c-content"), { timeout: 2000 });

  // Press again reopens
  await app.press("id:col-c-trigger");
  expect(app.texts()).toContain("Controlled open: true (2)");
  expect(app.accessibility("id:col-c-trigger")?.expanded).toBe(true);
  expect(app.shows("id:col-c-content")).toBe(true);

  // Keyboard Tab + Space + Enter toggle uncontrolled trigger
  await app.keyboard.press("Tab");
  await snap(app, "collapsible", "focus-visible");

  await app.keyboard.press("Space");
  expect(app.accessibility("id:col-u-trigger")?.expanded).toBe(true);
  expect(app.shows("id:col-u-content")).toBe(true);

  await app.keyboard.press("Enter");
  expect(app.accessibility("id:col-u-trigger")?.expanded).toBe(false);
  expect(app.shows("id:col-u-content")).toBe(false);

  // Live applyPalette() updates cleanly
  await app.press("id:col-palette-violet");
  expect(app.texts()).toContain("Palette: violet");
  await snap(app, "collapsible", "palette-violet");
});
