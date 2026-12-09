import { expect, open, test } from "nsh/test";
import { applyPalette, colors, type ColorMode } from "nsh-neobrutalism";

test("renders blue monochromatic default and increments counter", async () => {
  const app = await open("./App.tsx");
  expect(app.texts()).toContain("NSH Neobrutalism");
  expect(app.texts()).toContain("Palette: monochromatic / blue");
  expect(app.texts()).toContain("Pressed count: 0");

  await app.press("Default");
  await app.press("Neutral");
  await app.press("Reverse");
  expect(app.texts()).toContain("Pressed count: 3");

  await app.press("Reset Counter");
  expect(app.texts()).toContain("Pressed count: 0");
});

test("switches between monochromatic and duotone modes and palettes", async () => {
  const app = await open("./App.tsx");
  await app.press("emerald");
  expect(app.texts()).toContain("Palette: monochromatic / emerald");

  await app.press("Duotone");
  expect(app.texts()).toContain("Palette: duotone / emerald");

  await app.press("violet");
  expect(app.texts()).toContain("Palette: duotone / violet");
});

test("applies all 17 monochromatic and 13 duotone palettes via setTheme", async () => {
  await open("./App.tsx");

  expect(colors.monochromatic.length).toBe(17);
  expect(colors.duotone.length).toBe(13);

  for (const mode of ["monochromatic", "duotone"] as ColorMode[]) {
    for (const palette of colors[mode]) {
      const applied = applyPalette(palette.name, mode);
      expect(applied?.name).toBe(palette.name);
    }
  }
});
