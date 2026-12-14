import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("HoverCard opens on desktop hover after openDelay, stays interactive while hovered, closes after closeDelay, and dismisses immediately on Escape and outside press", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/hover-card.tsx", {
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

  expect(app.shows("id:hover-card-content")).toBe(false);
  expect(app.accessibility("id:hover-card-content")).toBeNull();
  expect(app.accessibility("id:hover-card-trigger")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Uncontrolled: closed");
  expect(app.texts()).toContain("Follows: 0");

  // Hover trigger: remains closed before default openDelay (600ms)
  await app.hover("id:hover-card-trigger");
  await app.clock!.runFor(450);
  expect(app.shows("id:hover-card-content")).toBe(false);

  // Crossing 600ms opens the card
  await app.clock!.runFor(200);
  expect(app.shows("id:hover-card-content")).toBe(true);
  expect(app.accessibility("id:hover-card-content")).not.toBeNull();
  expect(app.accessibility("id:hover-card-follow")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Uncontrolled: open");
  expect(app.texts()).toContain("Reason: hover");

  const triggerBox = app.layout("id:hover-card-trigger");
  const cardBox = app.layout("id:hover-card-content");
  expect(triggerBox).not.toBeNull();
  expect(cardBox).not.toBeNull();
  expect(cardBox!.clipped).toBe(false);
  expect(cardBox!.y).toBeGreaterThan(triggerBox!.y + triggerBox!.height - 1);

  // Moving pointer onto interactive card keeps it open past closeDelay (300ms) and allows pressing controls
  await app.hover("id:hover-card-follow");
  await app.clock!.runFor(500);
  expect(app.shows("id:hover-card-content")).toBe(true);
  await app.press("id:hover-card-follow");
  expect(app.texts()).toContain("Follows: 1");
  expect(app.shows("id:hover-card-content")).toBe(true);

  // Moving pointer away closes after closeDelay (300ms)
  await app.hover("id:hover-card-outside");
  await app.clock!.runFor(150);
  expect(app.shows("id:hover-card-content")).toBe(true);
  await app.clock!.runFor(350);
  expect(app.shows("id:hover-card-content")).toBe(false);
  expect(app.accessibility("id:hover-card-content")).toBeNull();
  expect(app.accessibility("id:hover-card-trigger")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Uncontrolled: closed");

  // Re-open via hover and dismiss immediately on Escape (no closeDelay wait)
  await app.hover("id:hover-card-trigger");
  await app.clock!.runFor(650);
  expect(app.shows("id:hover-card-content")).toBe(true);
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Uncontrolled: closed");
  await app.clock!.runFor(180);
  expect(app.shows("id:hover-card-content")).toBe(false);
  expect(app.texts()).toContain("Reason: cancel");

  // Re-open via hover and dismiss immediately on outside press
  await app.hover("id:hover-card-outside");
  await app.hover("id:hover-card-trigger");
  await app.clock!.runFor(650);
  expect(app.shows("id:hover-card-content")).toBe(true);
  await app.press("id:hover-card-outside");
  expect(app.texts()).toContain("Uncontrolled: closed");
  await app.clock!.runFor(180);
  expect(app.shows("id:hover-card-content")).toBe(false);
  expect(app.texts()).toContain("Reason: pressOutside");
});

test("HoverCard supports controlled open, interactive card actions, Escape & outside press dismissal, unclipped positioning, and live applyPalette()", async () => {
  const app = await open("./fixtures/hover-card.tsx", {
    platform: "macos",
    width: 720,
    height: 600,
  });

  expect(app.shows("id:hover-card-controlled-content")).toBe(false);
  expect(app.accessibility("id:hover-card-controlled-content")).toBeNull();
  expect(app.accessibility("id:hover-card-controlled-trigger")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Controlled: closed");
  expect(app.texts()).toContain("CardClicks: 0");
  expect(app.texts()).toContain("Palette: green");

  // Open controlled card
  await app.press("id:hover-card-controlled-toggle");
  expect(app.shows("id:hover-card-controlled-content")).toBe(true);
  expect(app.accessibility("id:hover-card-controlled-content")).not.toBeNull();
  expect(app.accessibility("id:hover-card-controlled-action")).toMatchObject({
    role: "button",
    disabled: false,
  });
  expect(app.texts()).toContain("Controlled: open");
  expect(app.texts()).toContain("Release Preview");

  const triggerBox = app.layout("id:hover-card-controlled-trigger");
  const cardBox = app.layout("id:hover-card-controlled-content");
  expect(triggerBox).not.toBeNull();
  expect(cardBox).not.toBeNull();
  expect(cardBox!.clipped).toBe(false);
  // placement="top" places card above the trigger
  expect(cardBox!.y + cardBox!.height).toBeLessThan(triggerBox!.y + 1);

  await snap(app, "hover-card", "open-default");

  // Interactive button inside controlled card works
  await app.press("id:hover-card-controlled-action");
  expect(app.texts()).toContain("CardClicks: 1");
  expect(app.shows("id:hover-card-controlled-content")).toBe(true);

  // Escape dismisses controlled card via onOpenChange
  await app.keyboard.press("Escape");
  await app.waitFor("id:hover-card-controlled-content", { state: "gone" });
  expect(app.accessibility("id:hover-card-controlled-content")).toBeNull();
  expect(app.texts()).toContain("Controlled: closed");

  // Re-open and dismiss via outside press
  await app.press("id:hover-card-controlled-toggle");
  expect(app.shows("id:hover-card-controlled-content")).toBe(true);
  await app.press("id:hover-card-outside");
  await app.waitFor("id:hover-card-controlled-content", { state: "gone" });

  // Live palette switch updates open card cleanly
  await app.press("id:hover-card-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:hover-card-controlled-toggle");
  expect(app.shows("id:hover-card-controlled-content")).toBe(true);
  await snap(app, "hover-card", "palette-emerald");
});
