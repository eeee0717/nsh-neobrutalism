import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("ImageCard renders image & caption strip, derives accessibilityLabel, preserves aspect-[4/3] & shadow, and updates on applyPalette", async () => {
  const app = await open("./fixtures/image-card.tsx", {
    platform: "macos",
    width: 680,
    height: 520,
  });

  expect(app.texts()).toContain("Neobrutalism Card");
  expect(app.texts()).toContain("Custom JSX Caption");

  // accessibilityLabel derived from string caption when alt omitted, and from alt when provided
  expect(app.accessibility("id:image-card-url")?.label).toBe("Neobrutalism Card");
  expect(app.accessibility("id:image-card-custom")?.label).toBe("Geometric shape preview");

  // Outer card preserves bg-primary (#5294ffff) and is not clipped inside p-6 Scroll
  expect(app.viewStyle("id:image-card-url")?.backgroundColor).toBe("#5294ffff");

  const cardLayout = app.layout("id:image-card-url");
  expect(cardLayout).not.toBeNull();
  expect(cardLayout!.width).toBe(256);
  // 256 * 3/4 = 192 image height + caption strip height > 210
  expect(cardLayout!.height).toBeGreaterThan(210);
  expect(cardLayout!.clipped).toBe(false);

  await snap(app, "image-card", "default");

  await app.press("id:image-card-palette-rose");
  expect(app.texts()).toContain("Palette: rose");
  expect(app.viewStyle("id:image-card-url")?.backgroundColor).toBe("#ff6678ff");
  await snap(app, "image-card", "palette-rose");
});
