import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Progress supports shorthand and compound composition, min/max clamping, indeterminate, a11y, and live palette switching", async () => {
  const app = await open("./fixtures/progress.tsx", {
    platform: "macos",
    width: 640,
    height: 600,
  });

  // Shorthand accessibility
  expect(app.accessibility("id:progress-shorthand")).toMatchObject({
    role: "progressbar",
    label: "Shorthand progress",
    value: "60%",
  });

  // Compound accessibility
  expect(app.accessibility("id:progress-compound")).toMatchObject({
    role: "progressbar",
    label: "Upload progress",
    value: "60%",
  });
  expect(app.texts()).toContain("Uploading assets");
  expect(app.texts()).toContain("60%");

  // Header sits cleanly above track in compound mode
  const labelLayout = app.layout("id:progress-label");
  const valueLayout = app.layout("id:progress-value");
  const trackLayout = app.layout("id:progress-track");
  const indicatorLayout = app.layout("id:progress-indicator");
  expect(labelLayout).not.toBeNull();
  expect(valueLayout).not.toBeNull();
  expect(trackLayout).not.toBeNull();
  expect(indicatorLayout).not.toBeNull();
  expect(labelLayout!.y).toBeLessThan(trackLayout!.y);
  expect(valueLayout!.y).toBeLessThan(trackLayout!.y);
  expect(labelLayout!.x).toBeLessThan(valueLayout!.x);
  expect(indicatorLayout!.width).toBeGreaterThan(trackLayout!.width * 0.5);
  expect(indicatorLayout!.width).toBeLessThan(trackLayout!.width * 0.7);
  const compoundLayout = app.layout("id:progress-compound")!;
  expect(compoundLayout.y + compoundLayout.height).toBe(trackLayout!.y + trackLayout!.height);

  // Header-only compound mode also renders a track without duplicating
  expect(app.accessibility("id:progress-header-only")).toMatchObject({
    role: "progressbar",
    label: "Header only progress",
    value: "60%",
  });

  // Min/max normalization: (3 - 1) / (5 - 1) = 50%
  expect(app.accessibility("id:progress-minmax")).toMatchObject({
    role: "progressbar",
    value: "50%",
  });
  expect(app.texts()).toContain("50%");

  // Clamping: -25 -> 0%, 150 -> 100%
  expect(app.accessibility("id:progress-clamp-low")).toMatchObject({
    role: "progressbar",
    value: "0%",
  });
  expect(app.accessibility("id:progress-clamp-high")).toMatchObject({
    role: "progressbar",
    value: "100%",
  });

  await snap(app, "progress", "default");

  // Interactive value updates (0%, 75%, 100%)
  await app.press("id:btn-set-75");
  expect(app.accessibility("id:progress-shorthand")?.value).toBe("75%");
  expect(app.accessibility("id:progress-compound")?.value).toBe("75%");

  await app.press("id:btn-set-0");
  expect(app.accessibility("id:progress-shorthand")?.value).toBe("0%");
  expect(app.accessibility("id:progress-compound")?.value).toBe("0%");
  expect(app.layout("id:progress-indicator")?.width ?? 0).toBe(0);

  await app.press("id:btn-set-100");
  expect(app.accessibility("id:progress-shorthand")?.value).toBe("100%");
  expect(app.accessibility("id:progress-compound")?.value).toBe("100%");
  expect(app.layout("id:progress-indicator")!.width).toBeGreaterThan(
    trackLayout!.width * 0.95,
  );

  // Indeterminate mode clears numeric accessibility value
  await app.press("id:btn-toggle-indeterminate");
  expect(app.accessibility("id:progress-indeterminate")).toMatchObject({
    role: "progressbar",
    label: "Connecting",
  });
  expect(app.accessibility("id:progress-indeterminate")?.value ?? null).toBeNull();
  await snap(app, "progress", "indeterminate");

  // Live applyPalette()
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "progress", "palette-emerald");
});
