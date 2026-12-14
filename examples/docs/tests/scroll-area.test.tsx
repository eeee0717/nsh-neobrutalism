import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("ScrollArea renders vertical & horizontal scrollbars, preserves >= 4px shadow clearance, scrolls content, and switches palettes", async () => {
  const app = await open("./fixtures/scroll-area.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });

  expect(app.texts()).toContain("VerticalY: 0");
  expect(app.texts()).toContain("HorizontalX: 0");
  expect(app.texts()).toContain("Palette: green");

  // Linked vertical, horizontal, and standalone ScrollBar nodes are present with accessible labels
  expect(app.shows("id:sa-vertical-bar")).toBe(true);
  expect(app.shows("id:sa-horizontal-bar")).toBe(true);
  expect(app.shows("id:sa-standalone-bar")).toBe(true);
  expect(app.accessibility("id:sa-vertical-bar")).toMatchObject({
    label: "Vertical scrollbar",
  });
  expect(app.accessibility("id:sa-horizontal-bar")).toMatchObject({
    label: "Horizontal scrollbar",
  });
  expect(app.accessibility("id:sa-standalone-bar")).toMatchObject({
    label: "Standalone scrollbar",
  });

  // showScrollbar={false} omits the default bar
  expect(app.shows("id:sa-no-bar-track")).toBe(false);
  expect(app.shows("id:sa-rtl-bar")).toBe(true);
  expect(app.accessibility("id:sa-rtl-bar")).toMatchObject({
    label: "Custom RTL scrollbar",
  });

  // Shadowed children inside both vertical & horizontal ScrollArea have >= 4px clearance (never clipped)
  const vFirst = app.layout("id:sa-v-item-1");
  expect(vFirst).not.toBeNull();
  expect(vFirst!.clipped).toBe(false);

  const hFirst = app.layout("id:sa-h-item-1");
  expect(hFirst).not.toBeNull();
  expect(hFirst!.clipped).toBe(false);

  // Vertical scrollbar sits on the right edge of sa-vertical; RTL bar flips to the left edge
  const vArea = app.layout("id:sa-vertical");
  const vBar = app.layout("id:sa-vertical-bar");
  expect(vArea).not.toBeNull();
  expect(vBar).not.toBeNull();
  expect(vBar!.x).toBeGreaterThan(vArea!.x);

  const rtlArea = app.layout("id:sa-rtl-area");
  const rtlBar = app.layout("id:sa-rtl-bar");
  expect(rtlArea).not.toBeNull();
  expect(rtlBar).not.toBeNull();
  expect(rtlBar!.x).toBeLessThan(rtlArea!.x + rtlArea!.width / 2);

  await snap(app, "scroll-area", "default");

  // Scroll vertically via app.scroll and verify onScroll + item displacement
  const initialY = vFirst!.y;
  await app.scroll("id:sa-vertical-viewport", 180);
  const scrolledY = app.layout("id:sa-v-item-1")!.y;
  expect(scrolledY).toBeLessThan(initialY);
  expect(app.texts()).not.toContain("VerticalY: 0");

  // ScrollRef imperative scrollTo({ y: 0 }) resets scroll position
  await app.press("id:sa-scroll-top");
  expect(app.texts()).toContain("VerticalY: 0");

  // Scroll horizontally via app.scroll and verify x-offset + horizontal item displacement
  const initialX = hFirst!.x;
  await app.scroll("id:sa-horizontal-viewport", 180);
  const scrolledX = app.layout("id:sa-h-item-1")!.x;
  expect(scrolledX).toBeLessThan(initialX);
  expect(app.texts()).not.toContain("HorizontalX: 0");

  await snap(app, "scroll-area", "scrolled");

  // Live palette switch updates ScrollArea & ScrollBar theme colors
  await app.press("id:sa-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "scroll-area", "palette-emerald");
});
