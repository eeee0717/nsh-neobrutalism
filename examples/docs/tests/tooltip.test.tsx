import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Tooltip docs open from the keyboard and dismiss on Escape", async () => {
  const app = await open("../App.tsx", {
    platform: "macos",
    width: 720,
    height: 600,
    host: { params: { component: "tooltip" } },
  });

  await app.keyboard.press("Tab");
  await app.waitFor("text:Add to library");
  await app.keyboard.press("Escape");
  await app.waitFor("text:Add to library", { state: "gone" });
  await app.hover("text:Hover");
  await app.waitFor("text:Add to library");
  await app.keyboard.press("Escape");
  await app.waitFor("text:Add to library", { state: "gone" });
});

test("Tooltip opens after delay on native host and TooltipTrigger, honors TooltipProvider defaults & grace period, respects disabled, and never blocks trigger clicks", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/tooltip.tsx", {
      platform: "macos",
      width: 720,
      height: 600,
      clock: {},
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "ERR_NSH_TEST_UNSUPPORTED") {
      return;
    }
    throw error;
  }
  if (await isRealTarget(app)) {
    return;
  }

  expect(app.shows("id:tooltip-native-bubble")).toBe(false);
  expect(app.shows("id:tooltip-trigger-bubble")).toBe(false);
  expect(app.accessibility("id:tooltip-native-btn")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.accessibility("id:tooltip-trigger-btn")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.accessibility("id:tooltip-native-bubble")).toBeNull();
  expect(app.texts()).toContain("NativeClicks: 0");
  expect(app.texts()).toContain("TriggerClicks: 0");

  // The default opens promptly. Explicit delay and grace period are checked below.
  await app.hover("id:tooltip-native-btn");
  await app.clock!.runFor(180);
  expect(app.shows("id:tooltip-native-bubble")).toBe(true);
  expect(app.accessibility("id:tooltip-native-bubble")).toMatchObject({
    name: "Copy shortcut",
  });
  expect(app.texts()).toContain("Copy shortcut");

  const nativeBtnBox = app.layout("id:tooltip-native-btn");
  const nativeBubbleBox = app.layout("id:tooltip-native-bubble");
  expect(nativeBtnBox).not.toBeNull();
  expect(nativeBubbleBox).not.toBeNull();
  expect(nativeBubbleBox!.clipped).toBe(false);
  // Default placement is "top"
  expect(nativeBubbleBox!.y + nativeBubbleBox!.height).toBeLessThan(nativeBtnBox!.y + 1);

  // Clicking the trigger while tooltip is visible is never blocked (and hides the tooltip)
  await app.press("id:tooltip-native-btn");
  expect(app.texts()).toContain("NativeClicks: 1");

  // Move pointer away and let grace period (300ms) expire before testing TooltipTrigger delay
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);

  // TooltipTrigger convenience wrapper works and never blocks clicks
  await app.hover("id:tooltip-trigger-btn");
  await app.clock!.runFor(550);
  expect(app.shows("id:tooltip-trigger-bubble")).toBe(true);
  expect(app.texts()).toContain("Save draft");
  await app.press("id:tooltip-trigger-btn");
  expect(app.texts()).toContain("TriggerClicks: 1");

  // Disabled tooltip never shows
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);
  await app.hover("id:tooltip-disabled-btn");
  await app.clock!.runFor(700);
  expect(app.shows("id:tooltip-disabled-bubble")).toBe(false);

  // TooltipProvider supplies delay=200 and placement="bottom"
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);
  await app.hover("id:tooltip-provider-btn-a");
  await app.clock!.runFor(100);
  expect(app.shows("id:tooltip-provider-a")).toBe(false);
  await app.clock!.runFor(150);
  expect(app.shows("id:tooltip-provider-a")).toBe(true);
  expect(app.texts()).toContain("Provider tip A");

  const providerABtn = app.layout("id:tooltip-provider-btn-a");
  const providerABubble = app.layout("id:tooltip-provider-a");
  expect(providerABtn).not.toBeNull();
  expect(providerABubble).not.toBeNull();
  expect(providerABubble!.clipped).toBe(false);
  // Inherited placement="bottom"
  expect(providerABubble!.y).toBeGreaterThan(providerABtn!.y + providerABtn!.height - 1);

  // Moving to adjacent tooltip within NSH's 300ms grace period shows immediately without waiting 200ms
  await app.hover("id:tooltip-provider-btn-b");
  expect(app.shows("id:tooltip-provider-b")).toBe(true);
  expect(app.texts()).toContain("Provider tip B");

  // Nested TooltipProvider disabled suppresses tooltips unless explicitly overridden
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);
  await app.hover("id:tooltip-provider-disabled-btn");
  await app.clock!.runFor(500);
  expect(app.shows("id:tooltip-provider-disabled-bubble")).toBe(false);

  await app.hover("id:tooltip-provider-override-btn");
  await app.clock!.runFor(250);
  expect(app.shows("id:tooltip-provider-override-bubble")).toBe(true);
  expect(app.texts()).toContain("Re-enabled tip");

  // TooltipTrigger merges placement/delay/disabled onto a pre-built <Tooltip> element instead of dropping them
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);
  await app.hover("id:tooltip-merged-btn");
  await app.clock!.runFor(100);
  expect(app.shows("id:tooltip-merged-bubble")).toBe(false);
  await app.clock!.runFor(100); // 200ms > 150ms trigger delay (and < 500ms default)
  expect(app.shows("id:tooltip-merged-bubble")).toBe(true);
  expect(app.texts()).toContain("Merged tooltip props");
  const mergedBtn = app.layout("id:tooltip-merged-btn");
  const mergedBubble = app.layout("id:tooltip-merged-bubble");
  expect(mergedBtn).not.toBeNull();
  expect(mergedBubble).not.toBeNull();
  // Trigger placement="bottom" overrides Tooltip's default "top"
  expect(mergedBubble!.y).toBeGreaterThan(mergedBtn!.y + mergedBtn!.height - 1);

  // Trigger disabled suppresses a pre-built <Tooltip> element
  await app.hover("id:tooltip-outside");
  await app.clock!.runFor(400);
  await app.hover("id:tooltip-merged-disabled-btn");
  await app.clock!.runFor(700);
  expect(app.shows("id:tooltip-merged-disabled-bubble")).toBe(false);
});

test("Tooltip supports controlled open, defaultOpen, unclipped positioning, trigger clicks, and live applyPalette()", async () => {
  const app = await open("./fixtures/tooltip.tsx", {
    platform: "macos",
    width: 720,
    height: 600,
  });

  // defaultOpen bubble is visible immediately on mount
  expect(app.shows("id:tooltip-default-open-bubble")).toBe(true);
  expect(app.accessibility("id:tooltip-default-open-btn")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.accessibility("id:tooltip-default-open-bubble")).toMatchObject({
    name: "Default open tip",
  });
  expect(app.texts()).toContain("Default open tip");
  const defaultOpenBtn = app.layout("id:tooltip-default-open-btn");
  const defaultOpenBubble = app.layout("id:tooltip-default-open-bubble");
  expect(defaultOpenBtn).not.toBeNull();
  expect(defaultOpenBubble).not.toBeNull();
  expect(defaultOpenBubble!.clipped).toBe(false);
  // placement="right" places bubble to the right of trigger
  expect(defaultOpenBubble!.x).toBeGreaterThan(defaultOpenBtn!.x + defaultOpenBtn!.width - 1);

  // Controlled open toggle works cleanly
  expect(app.shows("id:tooltip-controlled-bubble")).toBe(false);
  expect(app.accessibility("id:tooltip-controlled-bubble")).toBeNull();
  expect(app.accessibility("id:tooltip-controlled-btn")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Controlled: closed");
  await app.press("id:tooltip-controlled-toggle");
  expect(app.shows("id:tooltip-controlled-bubble")).toBe(true);
  expect(app.accessibility("id:tooltip-controlled-bubble")).toMatchObject({
    name: "Controlled tooltip hint",
  });
  expect(app.texts()).toContain("Controlled: open");
  expect(app.texts()).toContain("Controlled tooltip hint");

  const controlledBtn = app.layout("id:tooltip-controlled-btn");
  const controlledBubble = app.layout("id:tooltip-controlled-bubble");
  expect(controlledBtn).not.toBeNull();
  expect(controlledBubble).not.toBeNull();
  expect(controlledBubble!.clipped).toBe(false);
  expect(controlledBubble!.y + controlledBubble!.height).toBeLessThan(controlledBtn!.y + 1);

  await snap(app, "tooltip", "open-default");

  // Trigger clicks still work even with tooltip attached
  await app.press("id:tooltip-native-btn");
  await app.press("id:tooltip-trigger-btn");
  expect(app.texts()).toContain("NativeClicks: 1");
  expect(app.texts()).toContain("TriggerClicks: 1");

  // TooltipTrigger controlled open + placement="bottom" merges onto a pre-built <Tooltip> element
  expect(app.shows("id:tooltip-merged-controlled-bubble")).toBe(false);
  await app.press("id:tooltip-merged-controlled-btn");
  expect(app.shows("id:tooltip-merged-controlled-bubble")).toBe(true);
  expect(app.texts()).toContain("Merged controlled tip");
  const mergedCtrlBtn = app.layout("id:tooltip-merged-controlled-btn");
  const mergedCtrlBubble = app.layout("id:tooltip-merged-controlled-bubble");
  expect(mergedCtrlBtn).not.toBeNull();
  expect(mergedCtrlBubble).not.toBeNull();
  expect(mergedCtrlBubble!.y).toBeGreaterThan(mergedCtrlBtn!.y + mergedCtrlBtn!.height - 1);
  await app.press("id:tooltip-merged-controlled-btn");
  await app.waitFor("id:tooltip-merged-controlled-bubble", { state: "gone" });

  // Live palette switch updates rendered tooltips cleanly
  await app.press("id:tooltip-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.shows("id:tooltip-controlled-bubble")).toBe(true);
  await snap(app, "tooltip", "palette-emerald");
});
