import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("ToggleGroup supports single/multiple modes, controlled/uncontrolled, spacing, orientation, roving keyboard nav, disabled, RTL, and palette switching", async () => {
  const app = await open("./fixtures/toggle-group.tsx", {
    platform: "macos",
    width: 640,
    height: 760,
  });

  expect(app.texts()).toContain("Single: center | Multiple: bold | Vertical: top");
  expect(app.texts()).toContain("Palette: green");

  // Accessibility roles & initial states
  expect(app.accessibility("id:tgg-single")).toMatchObject({
    role: "toolbar",
    label: "Text alignment",
  });
  expect(app.accessibility("id:tgg-s-left")).toMatchObject({
    role: "button",
    pressed: "false",
    disabled: false,
  });
  expect(app.accessibility("id:tgg-s-center")).toMatchObject({
    role: "button",
    pressed: "true",
    disabled: false,
  });
  expect(app.accessibility("id:tgg-s-disabled")).toMatchObject({
    role: "button",
    pressed: "false",
    disabled: true,
  });

  // Multiple initial state
  expect(app.accessibility("id:tgg-m-bold")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-m-italic")?.pressed).toBe("false");

  // Group-level disabled disables all child items
  expect(app.accessibility("id:tgg-gd-a")).toMatchObject({
    role: "button",
    pressed: "true",
    disabled: true,
  });
  expect(app.accessibility("id:tgg-gd-b")).toMatchObject({
    role: "button",
    pressed: "false",
    disabled: true,
  });

  // Horizontal layout & spacing geometry
  const sLeft = app.layout("id:tgg-s-left");
  const sCenter = app.layout("id:tgg-s-center");
  const sRight = app.layout("id:tgg-s-right");
  expect(sLeft).not.toBeNull();
  expect(sCenter).not.toBeNull();
  expect(sRight).not.toBeNull();
  expect(sLeft!.x).toBeLessThan(sCenter!.x);
  expect(sCenter!.x).toBeLessThan(sRight!.x);
  expect(app.layout("id:tgg-single")!.clipped).toBe(false);

  // Spaced multiple items have gap=8 (4px visual gap when mBold is pressed/translated +4px on macOS) and per-item size override (lg > sm)
  const mBold = app.layout("id:tgg-m-bold");
  const mItalic = app.layout("id:tgg-m-italic");
  const mUnderline = app.layout("id:tgg-m-underline");
  expect(mBold).not.toBeNull();
  expect(mItalic).not.toBeNull();
  expect(mUnderline).not.toBeNull();
  expect(mItalic!.x - (mBold!.x + mBold!.width)).toBeGreaterThanOrEqual(4);
  expect(mUnderline!.height).toBeGreaterThan(mBold!.height);
  expect(app.layout("id:tgg-multiple")!.clipped).toBe(false);

  // Vertical layout stacks along y
  const vTop = app.layout("id:tgg-v-top");
  const vMiddle = app.layout("id:tgg-v-middle");
  const vBottom = app.layout("id:tgg-v-bottom");
  expect(vTop).not.toBeNull();
  expect(vMiddle).not.toBeNull();
  expect(vBottom).not.toBeNull();
  expect(vTop!.y).toBeLessThan(vMiddle!.y);
  expect(vMiddle!.y).toBeLessThan(vBottom!.y);

  await snap(app, "toggle-group", "default");

  // Single mode: selecting another item unpresses previous; clicking active deselects to ""
  await app.press("id:tgg-s-left");
  expect(app.accessibility("id:tgg-s-left")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-s-center")?.pressed).toBe("false");
  expect(app.texts()).toContain("Single: left | Multiple: bold | Vertical: top");

  await app.press("id:tgg-s-left");
  expect(app.accessibility("id:tgg-s-left")?.pressed).toBe("false");
  expect(app.texts()).toContain("Single: none | Multiple: bold | Vertical: top");

  // Multiple mode: allows multiple active items & external clear
  await app.press("id:tgg-m-italic");
  expect(app.accessibility("id:tgg-m-bold")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-m-italic")?.pressed).toBe("true");
  expect(app.texts()).toContain("Single: none | Multiple: bold,italic | Vertical: top");

  await app.press("id:tgg-clear-multi");
  expect(app.accessibility("id:tgg-m-bold")?.pressed).toBe("false");
  expect(app.accessibility("id:tgg-m-italic")?.pressed).toBe("false");
  const unpressedBold = app.layout("id:tgg-m-bold");
  const unpressedItalic = app.layout("id:tgg-m-italic");
  expect(unpressedItalic!.x - (unpressedBold!.x + unpressedBold!.width)).toBeGreaterThanOrEqual(7);

  // Disabled item & disabled group block interaction
  await expect(app.press("id:tgg-s-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  await expect(app.press("id:tgg-gd-b")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Roving keyboard navigation in single horizontal group:
  // Re-select center so Tab enters at center, then ArrowRight skips disabled justify -> lands on right, Space presses right,
  // Home -> left, End -> right, Return -> toggles right off.
  await app.press("id:tgg-s-center");
  await app.keyboard.press("Tab");
  await snap(app, "toggle-group", "focus-visible");
  await app.keyboard.press("ArrowRight");
  await app.keyboard.press("Space");
  expect(app.accessibility("id:tgg-s-right")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-s-center")?.pressed).toBe("false");

  await app.keyboard.press("Home");
  await app.keyboard.press("Space");
  expect(app.accessibility("id:tgg-s-left")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-s-right")?.pressed).toBe("false");

  await app.keyboard.press("End");
  await app.keyboard.press("Return");
  expect(app.accessibility("id:tgg-s-right")?.pressed).toBe("true");

  // Tab twice to reach vertical group (past multiple group), then ArrowDown -> middle, Space activates
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Space");
  expect(app.accessibility("id:tgg-v-middle")?.pressed).toBe("true");
  expect(app.accessibility("id:tgg-v-top")?.pressed).toBe("false");

  // RTL mirroring on horizontal group
  await app.press("id:tgg-toggle-rtl");
  const rtlLeft = app.layout("id:tgg-s-left");
  const rtlCenter = app.layout("id:tgg-s-center");
  const rtlRight = app.layout("id:tgg-s-right");
  expect(rtlLeft!.x).toBeGreaterThan(rtlCenter!.x);
  expect(rtlCenter!.x).toBeGreaterThan(rtlRight!.x);
  await snap(app, "toggle-group", "rtl");

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "toggle-group", "palette-emerald");
});
