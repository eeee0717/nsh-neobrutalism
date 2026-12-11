import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Kbd exposes role=keyboardkey, supports default/inverted variants, KbdGroup LTR/RTL, and live applyPalette", async () => {
  const app = await open("./fixtures/kbd.tsx", {
    platform: "macos",
    width: 600,
    height: 440,
  });

  expect(app.texts()).toContain("⌘");
  expect(app.texts()).toContain("Esc");
  expect(app.texts()).toContain("K");
  expect(app.texts()).toContain("Enter");
  expect(app.texts()).toContain("Shift");
  expect(app.texts()).toContain("P");

  // Accessibility role="keyboardkey"
  expect(app.accessibility("id:kbd-default")?.role).toBe("keyboardkey");
  expect(app.accessibility("id:kbd-inverted")?.role).toBe("keyboardkey");
  expect(app.accessibility("id:kbd-with-icon")?.role).toBe("keyboardkey");

  // Variant & host override background colors
  // default -> bg-secondary (#ffffffff)
  expect(app.viewStyle("id:kbd-default")?.backgroundColor).toBe("#ffffffff");
  // inverted -> bg-foreground (#000000ff)
  expect(app.viewStyle("id:kbd-inverted")?.backgroundColor).toBe("#000000ff");
  // consumer override -> bg-primary (#5294ffff)
  expect(app.viewStyle("id:kbd-custom")?.backgroundColor).toBe("#5294ffff");

  // KbdGroup horizontal LTR ordering
  const ltrFirst = app.layout("id:kbd-group-first");
  const ltrSecond = app.layout("id:kbd-group-second");
  const ltrThird = app.layout("id:kbd-group-third");
  expect(ltrFirst).not.toBeNull();
  expect(ltrSecond).not.toBeNull();
  expect(ltrThird).not.toBeNull();
  expect(ltrFirst!.x).toBeLessThan(ltrSecond!.x);
  expect(ltrSecond!.x).toBeLessThan(ltrThird!.x);

  await snap(app, "kbd", "default");

  // Toggle RTL -> KbdGroup reverses horizontal order cleanly
  await app.press("id:kbd-toggle-rtl");
  expect(app.texts()).toContain("RTL: On");
  const rtlFirst = app.layout("id:kbd-group-first");
  const rtlSecond = app.layout("id:kbd-group-second");
  const rtlThird = app.layout("id:kbd-group-third");
  expect(rtlFirst!.x).toBeGreaterThan(rtlSecond!.x);
  expect(rtlSecond!.x).toBeGreaterThan(rtlThird!.x);
  await snap(app, "kbd", "rtl");

  // Toggle back to LTR and test live palette switch
  await app.press("id:kbd-toggle-rtl");
  await app.press("id:kbd-palette-rose");
  expect(app.texts()).toContain("Palette: rose");
  expect(app.viewStyle("id:kbd-custom")?.backgroundColor).toBe("#ff6678ff");
  await snap(app, "kbd", "palette-rose");
});
