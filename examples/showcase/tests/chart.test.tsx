import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Chart renders Neobrutalism styling, ChartConfig legend/swatches, mod-5 token cycling, RTL, and updates live on applyPalette()", async () => {
  const app = await open("./fixtures/chart.tsx", {
    platform: "macos",
    width: 760,
    height: 1100,
  });

  expect(app.texts()).toContain("Palette: blue");
  expect(app.texts()).toContain("Hovered index: none");

  // ChartContainer renders Neobrutalism card styling & ChartLegend renders labels
  expect(app.shows("id:chart-bar-container")).toBe(true);
  expect(app.shows("id:chart-bar-legend")).toBe(true);
  expect(app.texts()).toContain("Desktop");
  expect(app.texts()).toContain("Mobile");

  // Default blue palette chart-1 (#5294ffff) and chart-2 (#ff4d50ff)
  expect(app.viewStyle("id:chart-bar-legend-swatch-desktop")?.backgroundColor).toBe(
    "#5294ffff",
  );
  expect(app.viewStyle("id:chart-bar-legend-swatch-mobile")?.backgroundColor).toBe(
    "#ff4d50ff",
  );

  // Mod-5 cycling on 6-series config: index 5 ("s6") matches index 0 ("s1")
  const s1Color = app.viewStyle("id:chart-six-legend-swatch-s1")?.backgroundColor;
  const s6Color = app.viewStyle("id:chart-six-legend-swatch-s6")?.backgroundColor;
  expect(s1Color).toBe("#5294ffff");
  expect(s6Color).toBe(s1Color);

  // ChartLegendContent nameKey fallback: falls back to series key when config item has no label,
  // and resolves config[nameKey] when the key itself is absent from config
  expect(app.shows("id:chart-namekey-fallback-legend")).toBe(true);
  expect(app.texts()).toContain("alpha");
  expect(app.texts()).toContain("beta");
  expect(app.texts()).not.toContain("browser");
  expect(app.shows("id:chart-namekey-override-legend")).toBe(true);
  expect(app.texts()).toContain("Firefox");

  // Explicit color override stays fixed while unconfigured series use palette tokens
  expect(app.viewStyle("id:chart-line-legend-swatch-target")?.backgroundColor).toBe(
    "#10b981ff",
  );
  expect(app.shows("id:chart-line-icon-visits")).toBe(true);

  // ChartTooltipContent returns null when nothing is hovered and no explicit row is passed
  expect(app.shows("id:chart-bar-tooltip")).toBe(false);
  expect(app.shows("id:chart-null-tooltip")).toBe(false);

  // Explicit `row` override renders ChartTooltipContent even without hover
  expect(app.shows("id:chart-static-tooltip")).toBe(true);
  expect(app.texts()).toContain("March Summary");
  expect(app.texts()).toContain("237");
  expect(app.layout("id:chart-static-tooltip")?.clipped).toBe(false);

  // hideLabel & hideIndicator suppress indicator swatch and header on minimal tooltip
  expect(app.shows("id:chart-minimal-tooltip")).toBe(true);
  expect(app.shows("id:chart-minimal-tooltip-swatch-chrome")).toBe(false);
  expect(app.texts()).toContain("Chrome");
  expect(app.texts()).toContain("275");

  // Accessibility role & label on ChartPlot
  expect(app.accessibility("id:chart-bar-plot")).toMatchObject({
    role: "image",
    label: "Monthly traffic bar chart",
  });

  // Axis label clearance: outside left/bottom PlotAxis labels remain inside ChartContainer and clear of ChartLegend
  const barContainerBox = app.layout("id:chart-bar-container");
  const barPlotBox = app.layout("id:chart-bar-plot");
  const barLegendBox = app.layout("id:chart-bar-legend");
  expect(barContainerBox).not.toBeNull();
  expect(barPlotBox).not.toBeNull();
  expect(barLegendBox).not.toBeNull();
  expect(barPlotBox!.x - barContainerBox!.x).toBeGreaterThanOrEqual(48);
  expect(barLegendBox!.y - (barPlotBox!.y + barPlotBox!.height)).toBeGreaterThanOrEqual(28);
  expect(barPlotBox!.x + barPlotBox!.width).toBeLessThanOrEqual(
    barContainerBox!.x + barContainerBox!.width - 16,
  );

  // LTR legend order before RTL toggle
  const ltrDesktop = app.layout("id:chart-bar-legend-item-desktop");
  const ltrMobile = app.layout("id:chart-bar-legend-item-mobile");
  expect(ltrDesktop).not.toBeNull();
  expect(ltrMobile).not.toBeNull();
  expect(ltrDesktop!.x).toBeLessThan(ltrMobile!.x);

  await snap(app, "chart", "default");

  // RTL toggle flips legend order cleanly without clipping and keeps physical left axis clearance
  await app.press("id:chart-rtl-toggle");
  expect(app.texts()).toContain("RTL: On");
  const rtlDesktop = app.layout("id:chart-bar-legend-item-desktop");
  const rtlMobile = app.layout("id:chart-bar-legend-item-mobile");
  expect(rtlDesktop!.x).toBeGreaterThan(rtlMobile!.x);
  expect(rtlDesktop!.clipped).toBe(false);
  const rtlBarContainerBox = app.layout("id:chart-bar-container");
  const rtlBarPlotBox = app.layout("id:chart-bar-plot");
  expect(rtlBarPlotBox!.x - rtlBarContainerBox!.x).toBeGreaterThanOrEqual(48);
  await snap(app, "chart", "rtl");
  await app.press("id:chart-rtl-toggle");
  expect(app.texts()).toContain("RTL: Off");

  // Live applyPalette() updates legend swatches and mod-5 series immediately
  await app.press("id:chart-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.viewStyle("id:chart-bar-legend-swatch-desktop")?.backgroundColor).toBe(
    "#00d696ff",
  );
  expect(app.viewStyle("id:chart-bar-legend-swatch-mobile")?.backgroundColor).toBe(
    "#7a83ffff",
  );
  expect(app.viewStyle("id:chart-six-legend-swatch-s6")?.backgroundColor).toBe(
    "#00d696ff",
  );
  // Explicit config color remains unchanged across palette switches
  expect(app.viewStyle("id:chart-line-legend-swatch-target")?.backgroundColor).toBe(
    "#10b981ff",
  );

  await snap(app, "chart", "palette-emerald");
});

test("Chart supports pointer hover, keyboard stepping (Tab -> Home/ArrowRight/End/ArrowLeft/Escape), custom formatters, Pie nameKey, and unclipped tooltip bounds across edge rows", async () => {
  const app = await open("./fixtures/chart.tsx", {
    platform: "macos",
    width: 760,
    height: 1100,
  });

  // Pointer hover activates hoveredIndex and shows ChartTooltipContent unclipped
  await app.hover("id:chart-bar-plot");
  expect(app.texts()).not.toContain("Hovered index: none");
  expect(app.shows("id:chart-bar-tooltip")).toBe(true);
  expect(app.layout("id:chart-bar-tooltip")?.clipped).toBe(false);

  const assertUnclippedWithShadowClearance = () => {
    const plotBox = app.layout("id:chart-bar-plot");
    const clearance = app.layout("id:chart-bar-tooltip-clearance");
    const tooltip = app.layout("id:chart-bar-tooltip");
    expect(plotBox).not.toBeNull();
    expect(clearance).not.toBeNull();
    expect(tooltip).not.toBeNull();
    expect(clearance!.clipped).toBe(false);
    expect(tooltip!.clipped).toBe(false);
    // >= 4px inner clearance around card so 4px hard shadow is never clipped by Plot's tooltip host
    expect(clearance!.x + clearance!.width - (tooltip!.x + tooltip!.width)).toBeGreaterThanOrEqual(4);
    expect(clearance!.y + clearance!.height - (tooltip!.y + tooltip!.height)).toBeGreaterThanOrEqual(4);
    expect(clearance!.x).toBeGreaterThanOrEqual(plotBox!.x - 1);
    expect(clearance!.x + clearance!.width).toBeLessThanOrEqual(plotBox!.x + plotBox!.width + 1);
  };

  // Tab focus onto ChartPlot and step across first, middle, and last rows via keyboard
  await app.keyboard.press("Tab");
  await snap(app, "chart", "focus-visible");

  // First row (index 0: Jan)
  await app.keyboard.press("Home");
  expect(app.texts()).toContain("Hovered index: 0");
  expect(app.shows("id:chart-bar-tooltip")).toBe(true);
  expect(app.texts()).toContain("Jan");
  expect(app.texts()).toContain("186");
  expect(app.texts()).toContain("80");
  assertUnclippedWithShadowClearance();
  await snap(app, "chart", "tooltip-first-row");

  // Middle row (ArrowRight -> ArrowRight -> index 2: Mar)
  await app.keyboard.press("ArrowRight");
  await app.keyboard.press("ArrowRight");
  expect(app.texts()).toContain("Hovered index: 2");
  expect(app.texts()).toContain("Mar");
  expect(app.texts()).toContain("237");
  expect(app.texts()).toContain("120");
  assertUnclippedWithShadowClearance();
  await snap(app, "chart", "tooltip-middle-row");

  // Last row (End -> index 5: Jun)
  await app.keyboard.press("End");
  expect(app.texts()).toContain("Hovered index: 5");
  expect(app.texts()).toContain("Jun");
  expect(app.texts()).toContain("214");
  expect(app.texts()).toContain("140");
  assertUnclippedWithShadowClearance();
  await snap(app, "chart", "tooltip-last-row");

  // ArrowLeft steps back to index 4 (May)
  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("Hovered index: 4");
  expect(app.texts()).toContain("May");

  // Escape clears hover and hides ChartTooltipContent
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Hovered index: none");
  expect(app.shows("id:chart-bar-tooltip")).toBe(false);

  // Custom formatter + labelFormatter on Line chart
  await app.keyboard.press("Tab");
  await app.keyboard.press("Home");
  expect(app.shows("id:chart-line-tooltip")).toBe(true);
  expect(app.texts()).toContain("Period: Jan");
  expect(app.texts()).toContain("Visits = 186 hits");
  expect(app.layout("id:chart-line-tooltip")?.clipped).toBe(false);

  // Pie chart nameKey/valueKey tooltip resolution
  await app.keyboard.press("Tab");
  await app.keyboard.press("ArrowRight");
  await app.keyboard.press("ArrowRight");
  expect(app.shows("id:chart-pie-tooltip")).toBe(true);
  expect(app.texts()).toContain("Safari");
  expect(app.texts()).toContain("200");
  expect(app.layout("id:chart-pie-tooltip")?.clipped).toBe(false);
});
