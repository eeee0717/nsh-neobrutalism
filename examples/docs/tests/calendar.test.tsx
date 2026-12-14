import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Calendar supports single selection, disabledMatcher, month/year picker toggles, Previous/Next paging, and live palette switching", async () => {
  const app = await open("./fixtures/calendar.tsx", {
    platform: "macos",
    width: 900,
    height: 920,
  });

  expect(app.texts()).toContain("Single: 2026-06-15");
  expect(app.texts()).toContain("Palette: green");
  expect(app.texts()).toContain("June");
  expect(app.texts()).toContain("2026");

  const calLayout = app.layout("id:cal-single");
  expect(calLayout).not.toBeNull();
  expect(calLayout!.clipped).toBe(false);
  expect(calLayout!.width).toBeGreaterThan(200);
  expect(calLayout!.height).toBeGreaterThan(200);

  await snap(app, "calendar", "default");

  // Single selection updates controlled value
  await app.press("id:cal-single >> text:18");
  expect(app.texts()).toContain("Single: 2026-06-18");

  // Disabled dates (2026-06-10..2026-06-12) reject presses and do not change value
  await expect(app.press("id:cal-single >> text:11")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Single: 2026-06-18");

  // Previous / Next paging
  await app.press("label:Next month single");
  expect(app.texts()).toContain("July");
  await app.press("label:Previous month single");
  expect(app.texts()).toContain("June");

  // Month picker toggle
  await app.press("id:cal-single >> text:June");
  expect(app.texts()).toContain("Oct");
  await snap(app, "calendar", "month-view");
  await app.press("id:cal-single >> text:Oct");
  expect(app.texts()).toContain("October");

  // Year picker toggle (within yearRange [2020, 2030])
  await app.press("id:cal-single >> text:2026");
  expect(app.texts()).toContain("2025");
  await snap(app, "calendar", "year-view");
  await app.press("id:cal-single >> text:2025");
  expect(app.texts()).toContain("2025");

  // Live palette switch
  await app.press("id:cal-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "calendar", "palette-emerald");
});

test("Calendar supports range selection (onChangeStart + onChange) and multi-month firstDayOfWeek", async () => {
  const app = await open("./fixtures/calendar.tsx", {
    platform: "macos",
    width: 900,
    height: 920,
  });

  // Start range on June 12, then finish on June 16
  await app.press("id:cal-range >> text:12");
  expect(app.texts()).toContain("RangeStart: 2026-06-12..null");
  expect(app.texts()).toContain("Range: none");
  await snap(app, "calendar", "range-start");

  await app.press("id:cal-range >> text:16");
  expect(app.texts()).toContain("Range: 2026-06-12..2026-06-16");
  await snap(app, "calendar", "range-complete");

  // Two-month calendar shows both June and July side-by-side
  const multiTexts = app.texts();
  expect(multiTexts).toContain("June 2026");
  expect(multiTexts).toContain("July 2026");
  const multiLayout = app.layout("id:cal-multi");
  expect(multiLayout).not.toBeNull();
  expect(multiLayout!.clipped).toBe(false);
  // Side-by-side months make multi-month calendar wider than single-month calendar
  const singleLayout = app.layout("id:cal-single");
  expect(singleLayout).not.toBeNull();
  expect(multiLayout!.width).toBeGreaterThan(singleLayout!.width * 1.5);
  await app.setViewport(350, 920);
  const juneDay = app.layout("id:cal-multi >> label:2026-06-15")!;
  const julyDay = app.layout("id:cal-multi >> label:2026-07-15")!;
  const narrow = app.layout("id:cal-multi")!;
  expect(julyDay.y).toBeGreaterThan(juneDay.y + juneDay.height);
  expect(julyDay.x + julyDay.width).toBeLessThanOrEqual(narrow.x + narrow.width);
});

test("Calendar supports keyboard navigation (arrows, Home, End, PageUp, PageDown, Enter, Space)", async () => {
  const app = await open("./fixtures/calendar.tsx", {
    platform: "macos",
    width: 900,
    height: 920,
  });

  // Tab through header controls (Previous, monthToggle, yearToggle, Next) to enter the day grid on June 15
  await app.keyboard.press("Tab"); // Previous
  await app.keyboard.press("Tab"); // monthToggle
  await app.keyboard.press("Tab"); // yearToggle
  await app.keyboard.press("Tab"); // Next
  await app.keyboard.press("Tab"); // Day grid (selected day: 2026-06-15)
  await snap(app, "calendar", "focus-visible");

  // ArrowRight -> 16, Enter selects 16
  await app.keyboard.press("ArrowRight");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Keyboard: 2026-06-16");

  // ArrowDown (+7 days) -> 23, ArrowLeft (-1 day) -> 22, Space selects 22
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("ArrowLeft");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Keyboard: 2026-06-22");

  // ArrowUp (-7 days) -> 15, Enter selects 15
  await app.keyboard.press("ArrowUp");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Keyboard: 2026-06-15");

  // Home moves to start of week (June 14 Sunday), End moves to end of week (June 20 Saturday)
  await app.keyboard.press("Home");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Keyboard: 2026-06-14");

  await app.keyboard.press("End");
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Keyboard: 2026-06-20");

  // PageDown -> next month (July 20)
  await app.keyboard.press("PageDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Keyboard: 2026-07-20");

  // PageUp -> previous month (June 20)
  await app.keyboard.press("PageUp");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Keyboard: 2026-06-20");
});
