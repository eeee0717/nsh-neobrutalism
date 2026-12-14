import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Resizable supports horizontal/vertical drag resizing, min/max clamping, fixed/visible, withHandle, disabled lock, and palette switching", async () => {
  const app = await open("./fixtures/resizable.tsx", {
    platform: "macos",
    width: 680,
    height: 820,
  });

  expect(app.texts()).toContain("PanelA: 180");
  expect(app.texts()).toContain("LockedSizes: 0");
  expect(app.texts()).toContain("Palette: green");

  // Initial panel dimensions match configured sizes
  const initialA = app.layout("id:res-horiz-a");
  const initialB = app.layout("id:res-horiz-b");
  expect(initialA).not.toBeNull();
  expect(initialB).not.toBeNull();
  expect(Math.round(initialA!.width)).toBe(180);
  expect(initialB!.x).toBeGreaterThan(initialA!.x);

  // Custom renderHandle renders ResizableHandle grip indicator
  expect(app.shows("id:res-custom-grip-0")).toBe(true);

  await snap(app, "resizable", "default");

  // Drag horizontal handle right by +60px -> Panel A grows, Panel B shrinks, onResize updates
  await app.drag("label:Horizontal divider", { x: 60 });
  const grownA = app.layout("id:res-horiz-a")!;
  const shrunkB = app.layout("id:res-horiz-b")!;
  expect(grownA.width).toBeGreaterThan(initialA!.width + 40);
  expect(shrunkB.width).toBeLessThan(initialB!.width - 40);
  expect(app.texts()).not.toContain("HorizSizes: ");
  expect(app.texts()).not.toContain("PanelA: 180");

  // Dragging far past maxSize={280} clamps Panel A at <= 280
  await app.drag("label:Horizontal divider", { x: 200 });
  expect(Math.round(app.layout("id:res-horiz-a")!.width)).toBe(280);

  // Dragging far left past minSize={100} clamps Panel A at >= 100
  await app.drag("label:Horizontal divider", { x: -300 });
  expect(Math.round(app.layout("id:res-horiz-a")!.width)).toBe(100);

  // Visible toggle hides and restores fixed inspector panel
  const mainWidthWithInspector = app.layout("id:res-vis-main")!.width;
  expect(app.shows("id:res-vis-inspector")).toBe(true);
  await app.press("id:res-toggle-inspector");
  expect(app.shows("id:res-vis-inspector")).toBe(false);
  expect(app.layout("id:res-vis-main")!.width).toBeGreaterThan(
    mainWidthWithInspector + 80,
  );
  await app.press("id:res-toggle-inspector");
  expect(app.shows("id:res-vis-inspector")).toBe(true);
  expect(Math.round(app.layout("id:res-vis-inspector")!.width)).toBe(140);

  // Vertical orientation drag resizing updates top/bottom panel heights & onResize
  const initialTop = app.layout("id:res-vert-top")!;
  const initialBottom = app.layout("id:res-vert-bottom")!;
  expect(Math.round(initialTop.height)).toBe(80);
  expect(initialBottom.y).toBeGreaterThan(initialTop.y);

  await app.drag("label:Vertical divider", { y: 35 });
  const grownTop = app.layout("id:res-vert-top")!;
  expect(grownTop.height).toBeGreaterThan(initialTop.height + 20);
  expect(app.texts()).not.toContain("VertSizes: ");

  // Disabled lock prevents dragging from resizing panels or firing onResize
  const lockedInitialWidth = app.layout("id:res-locked-a")!.width;
  await app.drag("label:Locked divider", { x: 80 });
  expect(Math.round(app.layout("id:res-locked-a")!.width)).toBe(
    Math.round(lockedInitialWidth),
  );
  expect(app.texts()).toContain("LockedSizes: 0");

  await snap(app, "resizable", "resized");

  // Live palette switch updates Resizable panels and borders
  await app.press("id:res-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "resizable", "palette-emerald");
});
