import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("two-up RTL navigation advances one card and shares the last viewport without selecting two dots", async () => {
  const app = await open("./fixtures/carousel.tsx", { platform: "macos", width: 720, height: 850 });
  expect(app.texts()).toContain("Pair index: 0");
  await app.press("id:pair-next");
  expect(app.texts()).toContain("Pair index: 1");
  await app.press("id:pair-next");
  expect(app.texts()).toContain("Pair index: 2");
  expect(app.enabled("id:pair-next")).toBe(false);
  await app.press("id:pair-dot-3");
  expect(app.texts()).toContain("Pair index: 3");
  expect(app.accessibility("id:pair-dot-2")?.selected).toBe(false);
  expect(app.accessibility("id:pair-dot-3")?.selected).toBe(true);
});

test("Carousel supports bounds auto-disabling, pagination selection, unclipped shadowed slides, and live palette switching", async () => {
  const app = await open("./fixtures/carousel.tsx", {
    platform: "macos",
    width: 720,
    height: 980,
  });

  expect(app.texts()).toContain("Uncontrolled: 0");
  expect(app.texts()).toContain("Palette: green");

  // Accessibility region and slide groups
  expect(app.accessibility("id:car-uncontrolled")).toMatchObject({
    role: "region",
    label: "Featured slides",
  });
  expect(app.accessibility("id:car-slide-0")).toMatchObject({
    role: "group",
    label: "Slide 1 of 3",
  });

  // Shadowed slide cards (horizontal & vertical) have >= 4px clearance inside CarouselContent (never clipped)
  const card0Layout = app.layout("id:car-card-0");
  expect(card0Layout).not.toBeNull();
  expect(card0Layout!.clipped).toBe(false);
  expect(card0Layout!.width).toBeGreaterThan(200);

  const v0Layout = app.layout("id:car-v-0");
  expect(v0Layout).not.toBeNull();
  expect(v0Layout!.clipped).toBe(false);

  // Bounds auto-disabling on non-looping carousel at index 0
  expect(app.enabled("id:car-prev")).toBe(false);
  expect(app.enabled("id:car-next")).toBe(true);
  expect(app.accessibility("id:car-dot-0")).toMatchObject({ selected: true });
  expect(app.accessibility("id:car-dot-1")).toMatchObject({ selected: false });

  await expect(app.press("id:car-prev")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  await snap(app, "carousel", "default");

  // Advance via Next button
  await app.press("id:car-next");
  expect(app.texts()).toContain("Uncontrolled: 1");
  expect(app.enabled("id:car-prev")).toBe(true);
  expect(app.enabled("id:car-next")).toBe(true);
  expect(app.accessibility("id:car-dot-0")).toMatchObject({ selected: false });
  expect(app.accessibility("id:car-dot-1")).toMatchObject({ selected: true });

  // Advance to last slide -> Next disables
  await app.press("id:car-next");
  expect(app.texts()).toContain("Uncontrolled: 2");
  expect(app.enabled("id:car-prev")).toBe(true);
  expect(app.enabled("id:car-next")).toBe(false);
  expect(app.accessibility("id:car-dot-2")).toMatchObject({ selected: true });

  await expect(app.press("id:car-next")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Jump back via PaginationItem
  await app.press("id:car-dot-0");
  expect(app.texts()).toContain("Uncontrolled: 0");
  expect(app.enabled("id:car-prev")).toBe(false);
  expect(app.accessibility("id:car-dot-0")).toMatchObject({ selected: true });

  // Live palette switch
  await app.press("id:car-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "carousel", "palette-emerald");
});

test("Carousel supports controlled looping, numbered pagination, vertical orientation, keyboard navigation, and RTL", async () => {
  const app = await open("./fixtures/carousel.tsx", {
    platform: "macos",
    width: 720,
    height: 980,
  });

  // Controlled looping carousel starts at index 1 and keeps both controls enabled
  expect(app.texts()).toContain("Controlled: 1");
  expect(app.enabled("id:car-loop-prev")).toBe(true);
  expect(app.enabled("id:car-loop-next")).toBe(true);
  expect(app.accessibility("id:car-num-1")).toMatchObject({ selected: true });

  // Loop forward past last slide -> wraps to 0
  await app.press("id:car-loop-next");
  expect(app.texts()).toContain("Controlled: 2");
  await app.press("id:car-loop-next");
  expect(app.texts()).toContain("Controlled: 0");

  // Loop backward from 0 -> wraps to 2
  await app.press("id:car-loop-prev");
  expect(app.texts()).toContain("Controlled: 2");

  // Numbered pagination jump
  await app.press("id:car-num-0");
  expect(app.texts()).toContain("Controlled: 0");

  // Keyboard navigation on horizontal carousel (Tab into car-uncontrolled)
  await app.keyboard.press("Tab");
  expect(app.texts()).toContain("Focus: focused");
  await snap(app, "carousel", "focus-visible");

  await app.keyboard.press("ArrowRight");
  expect(app.texts()).toContain("Uncontrolled: 1");

  await app.keyboard.press("End");
  expect(app.texts()).toContain("Uncontrolled: 2");

  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("Uncontrolled: 1");

  await app.keyboard.press("Home");
  expect(app.texts()).toContain("Uncontrolled: 0");

  // Vertical carousel (orientation="vertical") bounds & controls & Up/Down keys
  expect(app.enabled("id:car-v-prev")).toBe(false);
  expect(app.enabled("id:car-v-next")).toBe(true);
  await app.press("id:car-v-next");
  expect(app.texts()).toContain("Vertical: 1");
  expect(app.enabled("id:car-v-prev")).toBe(true);

  // Move keyboard focus via Tab until car-vertical receives focus
  for (let i = 0; i < 16 && !app.texts().includes("Focus: vertical"); i++) {
    await app.keyboard.press("Tab");
  }
  expect(app.texts()).toContain("Focus: vertical");

  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Vertical: 2");
  expect(app.enabled("id:car-v-next")).toBe(false);
  await app.keyboard.press("ArrowUp");
  expect(app.texts()).toContain("Vertical: 1");
  await app.keyboard.press("Home");
  expect(app.texts()).toContain("Vertical: 0");

  // RTL carousel: control row and slides reverse horizontally under native RTL
  const rtlPrevLayout = app.layout("id:car-rtl-prev");
  const rtlNextLayout = app.layout("id:car-rtl-next");
  expect(rtlPrevLayout).not.toBeNull();
  expect(rtlNextLayout).not.toBeNull();
  expect(rtlPrevLayout!.x).toBeGreaterThan(rtlNextLayout!.x);

  const rtl0Layout = app.layout("id:car-rtl-0");
  const rtl1Layout = app.layout("id:car-rtl-1");
  expect(rtl0Layout).not.toBeNull();
  expect(rtl1Layout).not.toBeNull();
  expect(rtl1Layout!.x).toBeLessThan(rtl0Layout!.x);

  // Tab from car-vertical (index 0) past car-v-next onto car-rtl
  await app.keyboard.press("Tab");
  await app.keyboard.press("Tab");
  expect(app.texts()).toContain("RTL: 0 (focused)");
  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("RTL: 1 (focused)");
  await app.keyboard.press("Home");
  expect(app.texts()).toContain("RTL: 0 (focused)");
  await app.keyboard.press("End");
  expect(app.texts()).toContain("RTL: 1 (focused)");
  await app.keyboard.press("ArrowRight");
  expect(app.texts()).toContain("RTL: 0 (focused)");

  await app.press("id:car-rtl-next");
  expect(app.texts().some((t) => t.startsWith("RTL: 1"))).toBe(true);
  expect(app.enabled("id:car-rtl-next")).toBe(false);
  expect(app.enabled("id:car-rtl-prev")).toBe(true);
});
