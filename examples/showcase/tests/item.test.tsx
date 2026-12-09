import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Item renders variants, size context propagation, slots, separator, and live palette switching", async () => {
  const app = await open("./fixtures/item.tsx", {
    platform: "macos",
    width: 720,
    height: 920,
  });

  expect(app.texts()).toContain("Default Variant");
  expect(app.texts()).toContain("Outline Variant");
  expect(app.texts()).toContain("Muted Variant");
  expect(app.texts()).toContain("Pressed: 0");
  expect(app.texts()).toContain("Palette: blue");

  // ItemGroup semantic list role
  expect(app.accessibility("id:item-group-variants")).toMatchObject({
    role: "list",
    label: "Project items",
  });

  // Variants surface styling: default transparent, outline bg-secondary, muted bg-background
  expect(app.viewStyle("id:item-variant-default")?.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:item-variant-outline")?.backgroundColor).toBe("#ffffffff");
  // Blue background is hsl(217, 100%, 94%) -> #e0ecffff
  const mutedBgBlue = app.viewStyle("id:item-variant-muted")?.backgroundColor;
  expect(mutedBgBlue).toBeDefined();
  expect(mutedBgBlue).not.toBe("#ffffffff");

  // Media icon frame uses primary (#5294ffff in default blue) and scales down across default/sm/xs via context()
  expect(app.viewStyle("id:item-media-icon")?.backgroundColor).toBe("#5294ffff");
  expect(app.viewStyle("id:item-media-default")?.backgroundColor).toBeUndefined();

  const mediaDefault = app.layout("id:item-media-size-default");
  const mediaSm = app.layout("id:item-media-size-sm");
  const mediaXs = app.layout("id:item-media-size-xs");
  expect(mediaDefault).not.toBeNull();
  expect(mediaSm).not.toBeNull();
  expect(mediaXs).not.toBeNull();
  expect(mediaDefault!.width).toBeGreaterThan(mediaSm!.width);
  expect(mediaSm!.width).toBeGreaterThan(mediaXs!.width);

  // ItemSeparator renders visible horizontal 2px rule
  const sepLayout = app.layout("id:item-separator-line");
  expect(sepLayout).not.toBeNull();
  expect(sepLayout!.height).toBeGreaterThanOrEqual(2);
  expect(sepLayout!.width).toBeGreaterThan(100);

  // Header & Footer wrap to full-width rows above and below middle Content/Actions
  const headerLayout = app.layout("id:item-slot-header");
  const contentLayout = app.layout("id:item-slot-content");
  const actionsLayout = app.layout("id:item-slot-actions");
  const footerLayout = app.layout("id:item-slot-footer");
  expect(headerLayout).not.toBeNull();
  expect(contentLayout).not.toBeNull();
  expect(actionsLayout).not.toBeNull();
  expect(footerLayout).not.toBeNull();
  expect(headerLayout!.y).toBeLessThan(contentLayout!.y);
  expect(contentLayout!.y).toBeLessThan(footerLayout!.y);
  expect(contentLayout!.x).toBeLessThan(actionsLayout!.x);

  await snap(app, "item", "default");

  // Live palette update switches primary & muted background immediately
  await app.press("id:item-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.viewStyle("id:item-media-icon")?.backgroundColor).not.toBe("#5294ffff");
  expect(app.viewStyle("id:item-variant-muted")?.backgroundColor).not.toBe(mutedBgBlue);
  await snap(app, "item", "palette-emerald");
});

test("Item supports pressable interaction, keyboard activation, disabled state, and native RTL mirroring", async () => {
  const app = await open("./fixtures/item.tsx", {
    platform: "macos",
    width: 720,
    height: 920,
  });

  // Pressable item role, pointer press, and keyboard activation
  expect(app.accessibility("id:item-pressable")).toMatchObject({
    role: "button",
    label: "Interactive notification item",
  });
  expect(app.enabled("id:item-pressable")).toBe(true);

  await app.press("id:item-pressable");
  expect(app.texts()).toContain("Pressed: 1");

  // Tab through Switch Emerald -> Open -> Verify -> item-pressable
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");

  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Pressed: 2");

  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Pressed: 3");

  await snap(app, "item", "focus-visible");

  // Scroll down so bottom disabled & RTL rows are fully in view
  await app.scroll("id:item-scroll", 300);

  // Disabled item rejects presses
  expect(app.enabled("id:item-disabled")).toBe(false);
  await expect(app.press("id:item-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Disabled: 0");

  // Native RTL flips horizontal order: Media > Content > Actions along x-axis
  const rtlMedia = app.layout("id:item-rtl-media");
  const rtlContent = app.layout("id:item-rtl-content");
  const rtlActions = app.layout("id:item-rtl-actions");
  expect(rtlMedia).not.toBeNull();
  expect(rtlContent).not.toBeNull();
  expect(rtlActions).not.toBeNull();
  expect(rtlMedia!.x).toBeGreaterThan(rtlContent!.x);
  expect(rtlContent!.x).toBeGreaterThan(rtlActions!.x);
  expect(rtlMedia!.clipped).toBe(false);
  await snap(app, "item", "rtl");
});
