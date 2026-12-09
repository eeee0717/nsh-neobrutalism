import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Skeleton renders pulse placeholders, hides from accessibility by default, allows override, and updates on applyPalette", async () => {
  const app = await open("./fixtures/skeleton.tsx", {
    platform: "macos",
    width: 640,
    height: 480,
  });

  expect(app.shows("id:skeleton-avatar")).toBe(true);
  expect(app.shows("id:skeleton-line-1")).toBe(true);
  expect(app.shows("id:skeleton-line-2")).toBe(true);
  expect(app.shows("id:skeleton-exposed")).toBe(true);

  const avatarLayout = app.layout("id:skeleton-avatar");
  const line1Layout = app.layout("id:skeleton-line-1");
  expect(avatarLayout).not.toBeNull();
  expect(line1Layout).not.toBeNull();
  expect(avatarLayout!.width).toBe(48);
  expect(avatarLayout!.height).toBe(48);
  expect(line1Layout!.height).toBe(16);

  // Hidden from assistive technologies by default (`accessibilityElementsHidden={true}`)
  expect(app.accessibility("id:skeleton-avatar")).toBeNull();
  expect(app.accessibility("id:skeleton-line-1")).toBeNull();

  // Overridable via host props (`accessibilityElementsHidden={false}`) + class override (`bg-primary`)
  expect(app.accessibility("id:skeleton-exposed")).toMatchObject({
    label: "Loading content",
  });
  expect(app.viewStyle("id:skeleton-exposed")?.backgroundColor).toBe("#5294ffff");

  await snap(app, "skeleton", "default");

  // Live applyPalette() updates cleanly
  await app.press("id:skeleton-palette-violet");
  expect(app.texts()).toContain("Palette: violet");
  await snap(app, "skeleton", "palette-violet");
});
