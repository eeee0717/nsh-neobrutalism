import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Slider supports single & range values, controlled/uncontrolled, horizontal/vertical, drag, keyboard, disabled, a11y, and palette switching", async () => {
  const app = await open("./fixtures/slider.tsx", {
    platform: "macos",
    width: 640,
    height: 760,
  });

  expect(app.texts()).toContain("Controlled: 25");
  expect(app.texts()).toContain("Range: 20-75");

  // Accessibility assertions on thumbs
  const controlledA11y = app.accessibility("label:Brightness");
  expect(controlledA11y).toMatchObject({
    role: "adjustable",
    label: "Brightness",
    disabled: false,
    value: "25",
  });

  const disabledA11y = app.accessibility("label:Locked level");
  expect(disabledA11y).toMatchObject({
    role: "adjustable",
    label: "Locked level",
    disabled: true,
    value: "50",
  });

  const rangeStartA11y = app.accessibility("label:Min price");
  const rangeEndA11y = app.accessibility("label:Max price");
  expect(rangeStartA11y).toMatchObject({
    role: "adjustable",
    label: "Min price",
    value: "20",
  });
  expect(rangeEndA11y).toMatchObject({
    role: "adjustable",
    label: "Max price",
    value: "75",
  });

  // Vertical layout check: height > width
  const verticalLayout = app.layout("id:slider-vertical");
  expect(verticalLayout).not.toBeNull();
  expect(verticalLayout!.height).toBeGreaterThan(verticalLayout!.width);
  expect(verticalLayout!.clipped).toBe(false);

  // Horizontal slider not clipped (padding reserves room for thumb & ring)
  const controlledLayout = app.layout("id:slider-controlled");
  expect(controlledLayout).not.toBeNull();
  expect(controlledLayout!.clipped).toBe(false);

  await snap(app, "slider", "default");

  // Keyboard Tab + ArrowRight/ArrowLeft/Home/End stepping on uncontrolled & controlled sliders
  await app.keyboard.press("Tab");
  await app.keyboard.press("ArrowRight");
  expect(app.accessibility("label:Volume")?.value).toBe("45");

  await app.keyboard.press("Tab");
  await app.keyboard.press("ArrowRight");
  expect(app.texts()).toContain("Controlled: 30");
  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("Controlled: 25");
  await app.keyboard.press("End");
  expect(app.texts()).toContain("Controlled: 100");
  await app.keyboard.press("Home");
  expect(app.texts()).toContain("Controlled: 0");
  await snap(app, "slider", "focus-visible");

  // Pointer drag on controlled thumb moves value rightwards and triggers onChangeEnd
  await app.drag("label:Brightness", { x: 80, y: 0 });
  const afterDrag = app.texts().find((t) => t.startsWith("Controlled: "));
  expect(afterDrag).toBeDefined();
  const afterDragNum = Number(afterDrag!.replace("Controlled: ", ""));
  expect(afterDragNum).toBeGreaterThan(0);
  expect(app.texts()).toContain(`End: ${afterDragNum}`);

  // Range slider drag keeps bounds ordered [start, end]
  await app.drag("label:Min price", { x: 60, y: 0 });
  const rangeText = app.texts().find((t) => t.startsWith("Range: "));
  expect(rangeText).toBeDefined();
  const [startNum, endNum] = rangeText!
    .replace("Range: ", "")
    .split("-")
    .map(Number);
  expect(startNum).toBeGreaterThan(20);
  expect(startNum).toBeLessThanOrEqual(endNum);

  // Vertical slider drag adjusts value upward
  await app.drag("label:Vertical gain", { x: 0, y: -40 });
  const verticalVal = Number(app.accessibility("label:Vertical gain")?.value ?? "0");
  expect(verticalVal).toBeGreaterThan(60);

  // Disabled slider ignores drag and keeps value unchanged
  expect(app.accessibility("label:Locked level")?.disabled).toBe(true);
  await app.drag("label:Locked level", { x: 60, y: 0 });
  expect(app.accessibility("label:Locked level")?.value).toBe("50");

  // Live applyPalette()
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "slider", "palette-emerald");
});
