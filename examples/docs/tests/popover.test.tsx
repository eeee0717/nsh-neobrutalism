import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Popover toggles on trigger press, renders unclipped header/title/description, supports interactive controls, and dismisses on Escape and outside press", async () => {
  const app = await open("./fixtures/popover.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  await app.waitFor("id:popover-content", { state: "gone" });
  expect(app.accessibility("id:popover-content")).toBeNull();
  expect(app.accessibility("id:popover-trigger")).toMatchObject({
    role: "button",
    disabled: false,
    expanded: false,
  });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("Actions: 0");
  expect(app.texts()).toContain("Palette: green");

  // Open via trigger press
  await app.press("id:popover-trigger");
  expect(app.shows("id:popover-content")).toBe(true);
  expect(app.accessibility("id:popover-trigger")).toMatchObject({
    role: "button",
    expanded: true,
  });
  expect(app.accessibility("id:popover-content")).not.toBeNull();
  expect(app.accessibility("id:popover-inner-action")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Uncontrolled: open");
  expect(app.texts()).toContain("Dimensions");
  expect(app.texts()).toContain("Configure the width and height of the active layer.");

  const triggerBox = app.layout("id:popover-trigger");
  const contentBox = app.layout("id:popover-content");
  expect(triggerBox).not.toBeNull();
  expect(contentBox).not.toBeNull();
  expect(contentBox!.clipped).toBe(false);
  // Default placement is "bottom"
  expect(contentBox!.y).toBeGreaterThan(triggerBox!.y + triggerBox!.height - 1);

  await snap(app, "popover", "open-default");

  // Interactive control inside popover works without closing
  await app.press("id:popover-inner-action");
  expect(app.texts()).toContain("Actions: 1");
  expect(app.shows("id:popover-content")).toBe(true);

  // Dismiss via Escape
  await app.keyboard.press("Escape");
  await app.waitFor("id:popover-content", { state: "gone" });
  expect(app.accessibility("id:popover-content")).toBeNull();
  expect(app.accessibility("id:popover-trigger")).toMatchObject({
    role: "button",
    expanded: false,
  });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("Cancels: 1");

  // Re-open and dismiss via trigger press toggle
  await app.press("id:popover-trigger");
  expect(app.shows("id:popover-content")).toBe(true);
  await app.press("id:popover-trigger");
  await app.waitFor("id:popover-content", { state: "gone" });

  // Re-open and dismiss via outside press
  await app.press("id:popover-trigger");
  expect(app.shows("id:popover-content")).toBe(true);
  await app.press("id:popover-outside-area");
  await app.waitFor("id:popover-content", { state: "gone" });
  expect(app.texts()).toContain("Cancels: 2");
});

test("Popover supports controlled open state, placement/align/offset, explicit anchor override, and live applyPalette()", async () => {
  const app = await open("./fixtures/popover.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  // Controlled open via external button
  await app.waitFor("id:popover-controlled-content", { state: "gone" });
  expect(app.accessibility("id:popover-controlled-trigger")).toMatchObject({
    role: "button",
    disabled: false,
    expanded: false,
  });
  await app.press("id:popover-external-toggle");
  expect(app.shows("id:popover-controlled-content")).toBe(true);
  expect(app.accessibility("id:popover-controlled-trigger")).toMatchObject({
    role: "button",
    expanded: true,
  });
  expect(app.accessibility("id:popover-controlled-close")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Controlled: open");
  expect(app.texts()).toContain("Top Aligned");

  const controlledTrigger = app.layout("id:popover-controlled-trigger");
  const controlledContent = app.layout("id:popover-controlled-content");
  expect(controlledTrigger).not.toBeNull();
  expect(controlledContent).not.toBeNull();
  expect(controlledContent!.clipped).toBe(false);
  // placement="top" places popup above the trigger
  expect(controlledContent!.y + controlledContent!.height).toBeLessThan(controlledTrigger!.y + 1);

  await snap(app, "popover", "controlled-top");

  // Close from inside controlled popup
  await app.press("id:popover-controlled-close");
  await app.waitFor("id:popover-controlled-content", { state: "gone" });
  expect(app.texts()).toContain("Controlled: closed");

  // Explicit anchor override positions popup relative to external anchor rather than trigger
  await app.press("id:popover-anchored-trigger");
  expect(app.shows("id:popover-anchored-content")).toBe(true);
  const triggerBox = app.layout("id:popover-anchored-trigger");
  const anchorBox = app.layout("id:popover-external-anchor");
  const anchoredContent = app.layout("id:popover-anchored-content");
  expect(triggerBox).not.toBeNull();
  expect(anchorBox).not.toBeNull();
  expect(anchoredContent).not.toBeNull();
  expect(anchoredContent!.clipped).toBe(false);
  const triggerCenterX = triggerBox!.x + triggerBox!.width / 2;
  const anchorCenterX = anchorBox!.x + anchorBox!.width / 2;
  const contentCenterX = anchoredContent!.x + anchoredContent!.width / 2;
  expect(Math.abs(contentCenterX - anchorCenterX)).toBeLessThan(
    Math.abs(contentCenterX - triggerCenterX),
  );
  await app.keyboard.press("Escape");
  await app.waitFor("id:popover-anchored-content", { state: "gone" });

  // Live palette switch updates open popover cleanly
  await app.press("id:popover-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:popover-trigger");
  expect(app.shows("id:popover-content")).toBe(true);
  await snap(app, "popover", "palette-emerald");
});
