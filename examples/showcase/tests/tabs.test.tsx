import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Tabs supports uncontrolled/controlled state, variants, orientations, disabled, forceMount, keyboard roving, a11y, and palette switching", async () => {
  const app = await open("./fixtures/tabs.tsx", {
    platform: "macos",
    width: 760,
    height: 680,
  });

  // Initial uncontrolled state
  expect(app.shows("id:tabs-default-panel-account")).toBe(true);
  expect(app.shows("id:tabs-default-panel-password")).toBe(false);
  expect(app.texts()).toContain("Account settings panel");
  expect(app.texts()).not.toContain("Password security panel");

  // Accessibility roles & states
  expect(app.accessibility("id:tabs-default-list")).toMatchObject({
    role: "tablist",
    label: "Account settings",
  });
  expect(app.accessibility("id:tabs-default-account")).toMatchObject({
    role: "tab",
    selected: true,
    disabled: false,
  });
  expect(app.accessibility("id:tabs-default-password")).toMatchObject({
    role: "tab",
    selected: false,
    disabled: false,
  });
  expect(app.accessibility("id:tabs-default-disabled")).toMatchObject({
    role: "tab",
    selected: false,
    disabled: true,
  });
  expect(app.accessibility("id:tabs-default-panel-account")).toMatchObject({
    role: "tabpanel",
  });

  expect(app.enabled("id:tabs-default-account")).toBe(true);
  expect(app.enabled("id:tabs-default-disabled")).toBe(false);

  // Horizontal TabsList flex-row layout verification
  const accLayout = app.layout("id:tabs-default-account");
  const pwdLayout = app.layout("id:tabs-default-password");
  expect(accLayout).not.toBeNull();
  expect(pwdLayout).not.toBeNull();
  expect(accLayout!.x).toBeLessThan(pwdLayout!.x);
  expect(Math.abs(accLayout!.y - pwdLayout!.y)).toBeLessThanOrEqual(2);

  // Verify default vs line TabsList surface styling
  expect(app.viewStyle("id:tabs-default-list")?.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tabs-line-list")?.backgroundColor).not.toBe("#ffffffff");

  await snap(app, "tabs", "default");

  // Pointer press switches tab and panel
  await app.press("id:tabs-default-password");
  expect(app.shows("id:tabs-default-panel-password")).toBe(true);
  expect(app.shows("id:tabs-default-panel-account")).toBe(false);
  expect(app.accessibility("id:tabs-default-password")?.selected).toBe(true);
  expect(app.accessibility("id:tabs-default-account")?.selected).toBe(false);

  // Disabled tab rejects press and does not change selection
  await expect(app.press("id:tabs-default-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.shows("id:tabs-default-panel-password")).toBe(true);

  // Focus tablist via Tab (lands on currently selected tab: password),
  // then test keyboard automatic activation via Left/Right arrow keys (skips disabled tab)
  await app.keyboard.press("Tab");
  await snap(app, "tabs", "focus-visible");

  await app.keyboard.press("ArrowLeft");
  expect(app.accessibility("id:tabs-default-account")?.selected).toBe(true);
  expect(app.shows("id:tabs-default-panel-account")).toBe(true);

  await app.keyboard.press("ArrowRight");
  expect(app.accessibility("id:tabs-default-password")?.selected).toBe(true);
  expect(app.shows("id:tabs-default-panel-password")).toBe(true);

  // ArrowRight past disabled billing wraps back to account
  await app.keyboard.press("ArrowRight");
  expect(app.accessibility("id:tabs-default-account")?.selected).toBe(true);
  expect(app.shows("id:tabs-default-panel-account")).toBe(true);

  // Controlled Tabs + line variant + forceMount state preservation
  expect(app.texts()).toContain("Controlled: overview (0)");
  expect(app.shows("id:tabs-line-panel-overview")).toBe(true);
  expect(app.shows("id:tabs-line-panel-analytics")).toBe(false);

  await app.press("id:tabs-line-analytics");
  expect(app.texts()).toContain("Controlled: analytics (1)");
  expect(app.shows("id:tabs-line-panel-overview")).toBe(false);
  expect(app.shows("id:tabs-line-panel-analytics")).toBe(true);
  expect(app.texts()).toContain("Analytics forceMount panel: 0");

  await app.press("id:tabs-forcemount-inc");
  expect(app.texts()).toContain("Analytics forceMount panel: 1");

  // Switch away and back: forceMount preserves local panel state instead of resetting to 0
  await app.press("id:tabs-line-overview");
  expect(app.shows("id:tabs-line-panel-analytics")).toBe(false);
  await app.press("id:tabs-line-analytics");
  expect(app.shows("id:tabs-line-panel-analytics")).toBe(true);
  expect(app.texts()).toContain("Analytics forceMount panel: 1");

  // Vertical Tabs flex-col layout + Up/Down arrow automatic activation
  const vGenLayout = app.layout("id:tabs-vertical-general");
  const vSecLayout = app.layout("id:tabs-vertical-security");
  const vListLayout = app.layout("id:tabs-vertical-list");
  const vPanelLayout = app.layout("id:tabs-vertical-panel-general");
  expect(vGenLayout).not.toBeNull();
  expect(vSecLayout).not.toBeNull();
  expect(vListLayout).not.toBeNull();
  expect(vPanelLayout).not.toBeNull();
  expect(vGenLayout!.y).toBeLessThan(vSecLayout!.y);
  expect(vListLayout!.x).toBeLessThan(vPanelLayout!.x);

  // Live applyPalette() updates cleanly
  await app.press("id:tabs-palette-amber");
  expect(app.texts()).toContain("Palette: amber");
  await snap(app, "tabs", "palette-amber");
});

test("Tabs vertical orientation supports Up/Down arrow-key roving selection", async () => {
  const app = await open("./fixtures/tabs.tsx", {
    platform: "macos",
    width: 760,
    height: 680,
  });

  // 3rd Tab stop from initial state: default -> line -> vertical
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("ArrowDown");
  expect(app.accessibility("id:tabs-vertical-security")?.selected).toBe(true);
  expect(app.shows("id:tabs-vertical-panel-security")).toBe(true);
  await app.keyboard.press("ArrowDown");
  expect(app.accessibility("id:tabs-vertical-tokens")?.selected).toBe(true);
  expect(app.shows("id:tabs-vertical-panel-tokens")).toBe(true);
  await app.keyboard.press("ArrowUp");
  expect(app.accessibility("id:tabs-vertical-security")?.selected).toBe(true);
  expect(app.shows("id:tabs-vertical-panel-security")).toBe(true);
  await snap(app, "tabs", "vertical");
});
