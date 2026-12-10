import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Accordion supports single uncontrolled expansion, collapsed zero-height panels, and a11y semantics", async () => {
  const app = await open("./fixtures/accordion.tsx", {
    platform: "macos",
    width: 760,
    height: 760,
  });

  // Initial uncontrolled state: s1 open, s2 and s3 closed
  expect(app.texts()).toContain("Yes. It adheres to the WAI-ARIA disclosure pattern.");
  expect(app.texts()).not.toContain("Hidden disabled body.");

  // Collapsed panels must not leak height/padding/borders (including via `classList` on reveal/keepMounted panels)
  const s1Layout = app.layout("id:acc-s1-content");
  const s2ItemLayout = app.layout("id:acc-s2-item");
  const s2TriggerLayout = app.layout("id:acc-s2-trigger");
  const s3Layout = app.layout("id:acc-s3-content");
  const c2ClosedLayout = app.layout("id:acc-c2-content");
  const c2ItemLayout = app.layout("id:acc-c2-item");
  const c2TriggerLayout = app.layout("id:acc-c2-trigger");
  expect(s1Layout).not.toBeNull();
  expect(s1Layout!.height).toBeGreaterThan(0);
  expect(s3Layout === null || s3Layout.height === 0).toBe(true);
  expect(c2ClosedLayout === null || c2ClosedLayout.height === 0).toBe(true);
  // Item height when collapsed must match trigger + 4px outer border (no leaked padding/border from panel classList)
  expect(s2ItemLayout!.height).toBeLessThanOrEqual(s2TriggerLayout!.height + 4);
  expect(c2ItemLayout!.height).toBeLessThanOrEqual(c2TriggerLayout!.height + 4);

  // Accessibility roles: group, header (level), button (expanded, disabled), region
  expect(app.accessibility("id:acc-single")).toMatchObject({
    role: "group",
    label: "FAQ single accordion",
  });
  const s1ItemA11y = app.accessibility("id:acc-s1-item");
  expect(s1ItemA11y?.children?.some((child) => child.role === "header" && child.level === 2)).toBe(
    true,
  );
  const s2ItemA11y = app.accessibility("id:acc-s2-item");
  expect(s2ItemA11y?.children?.some((child) => child.role === "header" && child.level === 3)).toBe(
    true,
  );
  expect(app.accessibility("id:acc-s1-trigger")).toMatchObject({
    role: "button",
    expanded: true,
    disabled: false,
  });
  expect(app.accessibility("id:acc-s2-trigger")).toMatchObject({
    role: "button",
    expanded: false,
    disabled: false,
  });
  expect(app.accessibility("id:acc-s3-trigger")).toMatchObject({
    role: "button",
    expanded: false,
    disabled: true,
  });
  expect(app.accessibility("id:acc-s1-content")).toMatchObject({
    role: "region",
    label: "Is it accessible?",
  });

  // Chrome Icon override renders inside trigger
  expect(app.shows("id:acc-custom-icon")).toBe(true);

  await snap(app, "accordion", "default");

  // Pressing s2 in single mode closes s1 and opens s2 (with classList py-8 applied to inner content)
  await app.press("id:acc-s2-trigger");
  expect(app.accessibility("id:acc-s1-trigger")?.expanded).toBe(false);
  expect(app.accessibility("id:acc-s2-trigger")?.expanded).toBe(true);
  expect(app.texts()).not.toContain("Yes. It adheres to the WAI-ARIA disclosure pattern.");
  expect(app.texts()).toContain("KeepMounted count: 0");
  const s2OpenLayout = app.layout("id:acc-s2-content");
  const s2CounterLayout = app.layout("id:acc-km-count");
  expect(s2OpenLayout).not.toBeNull();
  expect(s2CounterLayout).not.toBeNull();
  // py-8 (32px top padding) + 2px top border places counter >= 34px below panel top
  expect(s2CounterLayout!.y - s2OpenLayout!.y).toBeGreaterThanOrEqual(34);

  // Verify keepMounted preserves internal state across close and reopen
  await app.press("id:acc-km-inc");
  expect(app.texts()).toContain("KeepMounted count: 1");

  // Pressing s2 again collapses all items in single mode
  await app.press("id:acc-s2-trigger");
  expect(app.accessibility("id:acc-s2-trigger")?.expanded).toBe(false);
  const s2ClosedLayout = app.layout("id:acc-s2-content");
  expect(s2ClosedLayout === null || s2ClosedLayout.height === 0).toBe(true);

  // Reopen s2 and confirm keepMounted counter was retained
  await app.press("id:acc-s2-trigger");
  expect(app.accessibility("id:acc-s2-trigger")?.expanded).toBe(true);
  expect(app.texts()).toContain("KeepMounted count: 1");

  // Item disabled rejects press
  expect(app.enabled("id:acc-s3-trigger")).toBe(false);
  await expect(app.press("id:acc-s3-trigger")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
});

test("Accordion supports controlled multiple mode with reveal, group disabled, keyboard Tab/Space/Enter, and live palette switching", async () => {
  const app = await open("./fixtures/accordion.tsx", {
    platform: "macos",
    width: 760,
    height: 760,
  });

  // Controlled multiple mode starts with c1 open, c2 closed
  expect(app.texts()).toContain("Controlled: [c1] (0/0)");
  expect(app.accessibility("id:acc-c1-trigger")?.expanded).toBe(true);
  expect(app.accessibility("id:acc-c2-trigger")?.expanded).toBe(false);
  expect(app.texts()).toContain("First controlled multi panel.");
  expect(app.texts()).not.toContain("Second controlled multi panel.");

  // Opening c2 in multiple mode leaves c1 open
  await app.press("id:acc-c2-trigger");
  expect(app.texts()).toContain("Controlled: [c1,c2] (1/1)");
  expect(app.accessibility("id:acc-c1-trigger")?.expanded).toBe(true);
  expect(app.accessibility("id:acc-c2-trigger")?.expanded).toBe(true);
  expect(app.texts()).toContain("First controlled multi panel.");
  expect(app.texts()).toContain("Second controlled multi panel.");
  await snap(app, "accordion", "multiple-open");

  // Closing c1 leaves c2 open (wait for reveal close to settle if animated)
  await app.press("id:acc-c1-trigger");
  expect(app.texts()).toContain("Controlled: [c2] (2/2)");
  expect(app.accessibility("id:acc-c1-trigger")?.expanded).toBe(false);
  expect(app.accessibility("id:acc-c2-trigger")?.expanded).toBe(true);
  await app.waitUntil(() => !app.texts().includes("First controlled multi panel."), {
    timeout: 2000,
  });

  // Group disabled accordion keeps d1 open and rejects presses
  expect(app.accessibility("id:acc-d1-trigger")).toMatchObject({
    role: "button",
    expanded: true,
    disabled: true,
  });
  expect(app.enabled("id:acc-d1-trigger")).toBe(false);
  expect(app.texts()).toContain("Remains open while group is disabled.");
  await expect(app.press("id:acc-d1-trigger")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Live applyPalette() updates cleanly
  await app.press("id:acc-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "accordion", "palette-emerald");
});

test("Accordion supports Tab focus traversal and Space/Enter keyboard activation", async () => {
  const app = await open("./fixtures/accordion.tsx", {
    platform: "macos",
    width: 760,
    height: 760,
  });

  // First Tab lands on acc-s1-trigger (initially expanded)
  await app.keyboard.press("Tab");
  await snap(app, "accordion", "focus-visible");

  // Space collapses s1
  await app.keyboard.press("Space");
  expect(app.accessibility("id:acc-s1-trigger")?.expanded).toBe(false);
  expect(app.texts()).not.toContain("Yes. It adheres to the WAI-ARIA disclosure pattern.");

  // Enter re-expands s1
  await app.keyboard.press("Enter");
  expect(app.accessibility("id:acc-s1-trigger")?.expanded).toBe(true);
  expect(app.texts()).toContain("Yes. It adheres to the WAI-ARIA disclosure pattern.");

  // Next Tab moves to acc-s2-trigger; Enter expands s2 and closes s1
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  expect(app.accessibility("id:acc-s1-trigger")?.expanded).toBe(false);
  expect(app.accessibility("id:acc-s2-trigger")?.expanded).toBe(true);
  expect(app.texts()).toContain("KeepMounted count: 0");
});
