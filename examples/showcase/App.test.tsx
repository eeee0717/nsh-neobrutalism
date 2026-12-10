import { expect, open, test } from "nsh/test";
import { colors } from "nsh-neobrutalism";
import {
  CATEGORIES,
  DEMO_REGISTRY,
  filterDemos,
  MILESTONES,
} from "./demos/registry";
import { isRealTarget, snap } from "./tests/helpers/visual";

test("registry defines ordered categories, milestones, and all 53 v0.1 + v0.2 + v0.3 + v1.0 demos", () => {
  expect(CATEGORIES).toEqual([
    "Core",
    "Inputs",
    "Feedback",
    "Overlays",
    "Navigation",
    "Layout",
    "Data Display",
  ]);
  expect(MILESTONES).toEqual(["v0.1", "v0.2", "v0.3", "v1.0"]);

  const ids = DEMO_REGISTRY.map((entry) => entry.id);
  expect(ids).toContain("button");
  expect(ids).toContain("card");
  expect(new Set(ids).size).toBe(ids.length);

  const button = DEMO_REGISTRY.find((entry) => entry.id === "button");
  expect(button).toMatchObject({
    id: "button",
    name: "Button",
    category: "Core",
    milestone: "v0.1",
  });
  expect(typeof button?.demo).toBe("function");

  const card = DEMO_REGISTRY.find((entry) => entry.id === "card");
  expect(card).toMatchObject({
    id: "card",
    name: "Card",
    category: "Layout",
    milestone: "v0.1",
  });
  expect(typeof card?.demo).toBe("function");

  for (const [id, name] of [
    ["input", "Input"],
    ["label", "Label"],
    ["textarea", "Textarea"],
  ] as const) {
    const entry = DEMO_REGISTRY.find((item) => item.id === id);
    expect(entry).toMatchObject({
      id,
      name,
      category: "Inputs",
      milestone: "v0.1",
    });
    expect(typeof entry?.demo).toBe("function");
  }

  for (const [id, name] of [
    ["accordion", "Accordion"],
    ["collapsible", "Collapsible"],
  ] as const) {
    const entry = DEMO_REGISTRY.find((item) => item.id === id);
    expect(entry).toMatchObject({
      id,
      name,
      category: "Layout",
      milestone: "v0.2",
    });
    expect(typeof entry?.demo).toBe("function");
  }

  expect(DEMO_REGISTRY.length).toBe(53);
  expect(filterDemos(DEMO_REGISTRY, { milestone: "v0.1" }).length).toBe(18);
  const v02Ids = filterDemos(DEMO_REGISTRY, { milestone: "v0.2" }).map((e) => e.id);
  expect(v02Ids.length).toBe(13);
  expect([...v02Ids].sort()).toEqual([
    "accordion",
    "alert-dialog",
    "avatar",
    "collapsible",
    "context-menu",
    "dialog",
    "dropdown-menu",
    "hover-card",
    "popover",
    "sheet",
    "spinner",
    "toast",
    "tooltip",
  ]);
  const v03Ids = filterDemos(DEMO_REGISTRY, { milestone: "v0.3" }).map((e) => e.id);
  expect(v03Ids.length).toBe(17);
  expect([...v03Ids].sort()).toEqual([
    "breadcrumb",
    "button-group",
    "calendar",
    "carousel",
    "combobox",
    "command",
    "field",
    "input-group",
    "input-otp",
    "item",
    "pagination",
    "resizable",
    "scroll-area",
    "sidebar",
    "table",
    "toggle",
    "toggle-group",
  ]);
  const v10Ids = filterDemos(DEMO_REGISTRY, { milestone: "v1.0" }).map((e) => e.id);
  expect([...v10Ids].sort()).toEqual(["chart", "data-table", "drawer", "form", "marquee"]);
  expect(DEMO_REGISTRY.find((entry) => entry.id === "chart")).toMatchObject({
    id: "chart",
    name: "Chart",
    category: "Data Display",
    milestone: "v1.0",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "data-table")).toMatchObject({
    id: "data-table",
    name: "DataTable",
    category: "Data Display",
    milestone: "v1.0",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "drawer")).toMatchObject({
    id: "drawer",
    name: "Drawer",
    category: "Overlays",
    milestone: "v1.0",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "form")).toMatchObject({
    id: "form",
    name: "Form",
    category: "Inputs",
    milestone: "v1.0",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "marquee")).toMatchObject({
    id: "marquee",
    name: "Marquee",
    category: "Data Display",
    milestone: "v1.0",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "field")).toMatchObject({
    id: "field",
    name: "Field",
    category: "Inputs",
    milestone: "v0.3",
  });
  const resizable = DEMO_REGISTRY.find((entry) => entry.id === "resizable");
  expect(resizable).toMatchObject({
    id: "resizable",
    name: "Resizable",
    category: "Layout",
    milestone: "v0.3",
  });
  expect(typeof resizable?.demo).toBe("function");
  const scrollArea = DEMO_REGISTRY.find((entry) => entry.id === "scroll-area");
  expect(scrollArea).toMatchObject({
    id: "scroll-area",
    name: "ScrollArea",
    category: "Layout",
    milestone: "v0.3",
  });
  expect(typeof scrollArea?.demo).toBe("function");
  const sidebar = DEMO_REGISTRY.find((entry) => entry.id === "sidebar");
  expect(sidebar).toMatchObject({
    id: "sidebar",
    name: "Sidebar",
    category: "Navigation",
    milestone: "v0.3",
  });
  expect(typeof sidebar?.demo).toBe("function");
  const sheet = DEMO_REGISTRY.find((entry) => entry.id === "sheet");
  expect(sheet).toMatchObject({
    id: "sheet",
    name: "Sheet",
    category: "Overlays",
    milestone: "v0.2",
  });
  expect(typeof sheet?.demo).toBe("function");
  expect(filterDemos(DEMO_REGISTRY, { query: "car" }).map((e) => e.id)).toEqual([
    "card",
    "carousel",
    "hover-card",
    "image-card",
  ]);

  for (const [id, name] of [
    ["alert-dialog", "AlertDialog"],
    ["dialog", "Dialog"],
  ] as const) {
    const entry = DEMO_REGISTRY.find((item) => item.id === id);
    expect(entry).toMatchObject({
      id,
      name,
      category: "Overlays",
      milestone: "v0.2",
    });
    expect(typeof entry?.demo).toBe("function");
  }
  expect(DEMO_REGISTRY.find((entry) => entry.id === "avatar")).toMatchObject({
    id: "avatar",
    name: "Avatar",
    category: "Data Display",
    milestone: "v0.2",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "context-menu")).toMatchObject({
    id: "context-menu",
    name: "ContextMenu",
    category: "Overlays",
    milestone: "v0.2",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "dropdown-menu")).toMatchObject({
    id: "dropdown-menu",
    name: "DropdownMenu",
    category: "Overlays",
    milestone: "v0.2",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "spinner")).toMatchObject({
    id: "spinner",
    name: "Spinner",
    category: "Feedback",
    milestone: "v0.2",
  });
  expect(DEMO_REGISTRY.find((entry) => entry.id === "toast")).toMatchObject({
    id: "toast",
    name: "Toast",
    category: "Feedback",
    milestone: "v0.2",
  });
});

test("navigates Overview, Button, and Card demos with isolated canvas mounting", async () => {
  const app = await open("./App.tsx", {
    platform: "macos",
    width: 1120,
    height: 760,
  });

  expect(app.texts()).toContain("NSH Neobrutalism");
  expect(app.shows("id:header-milestone-badge")).toBe(true);
  expect(app.shows("id:header-milestone-badge >> text:v1.0")).toBe(true);
  expect(app.texts()).toContain(
    "53 components registered (18 v0.1 + 13 v0.2 + 17 v0.3 + 5 v1.0) across functional categories.",
  );
  expect(app.accessibility("id:sidebar-search")).toMatchObject({
    role: "textbox",
  });
  expect(app.shows("id:demo-overview")).toBe(true);
  expect(app.shows("id:demo-button")).toBe(false);
  expect(app.shows("id:demo-card")).toBe(false);
  expect(app.shows("id:nav-button")).toBe(true);
  expect(app.shows("id:nav-card")).toBe(true);
  await snap(app, "showcase", "overview");

  // Navigate to Button demo
  await app.press("id:nav-button");
  expect(app.shows("id:demo-button")).toBe(true);
  expect(app.shows("id:demo-overview")).toBe(false);
  expect(app.shows("id:demo-card")).toBe(false);
  expect(app.texts()).toContain("Pressed count: 0");

  await app.press("id:demo-btn-default");
  await app.press("id:demo-btn-neutral");
  await app.press("id:demo-btn-reverse");
  expect(app.texts()).toContain("Pressed count: 3");
  await expect(app.press("id:demo-btn-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  await app.press("id:demo-btn-reset");
  expect(app.texts()).toContain("Pressed count: 0");
  await snap(app, "showcase", "button");

  // Navigate to Card demo
  await app.press("id:nav-card");
  expect(app.shows("id:demo-card")).toBe(true);
  expect(app.shows("id:demo-button")).toBe(false);
  expect(app.texts()).toContain("Saved interactions: 0");
  await app.press("id:demo-card-action");
  expect(app.texts()).toContain("Saved interactions: 1");
  await snap(app, "showcase", "card");

  // Return to Overview
  await app.press("id:nav-overview");
  expect(app.shows("id:demo-overview")).toBe(true);
  expect(app.shows("id:demo-card")).toBe(false);
});

test("filters sidebar components by keyword search and v0.1/v0.2 milestones", async () => {
  const app = await open("./App.tsx", {
    platform: "macos",
    width: 1120,
    height: 760,
  });

  // Keyword search narrows matching entries
  await app.type("id:sidebar-search", "car");
  expect(app.shows("id:nav-card")).toBe(true);
  expect(app.shows("id:nav-hover-card")).toBe(true);
  expect(app.shows("id:nav-button")).toBe(false);

  // Non-matching search shows empty state
  await app.clear("id:sidebar-search");
  await app.type("id:sidebar-search", "zzz");
  expect(app.shows("id:nav-card")).toBe(false);
  expect(app.shows("id:nav-button")).toBe(false);
  expect(app.shows("id:sidebar-empty")).toBe(true);

  await app.clear("id:sidebar-search");
  expect(app.shows("id:nav-button")).toBe(true);
  expect(app.shows("id:nav-card")).toBe(true);

  // Milestone filters
  await app.press("id:filter-v0.1");
  expect(app.shows("id:nav-button")).toBe(true);
  expect(app.shows("id:nav-card")).toBe(true);
  expect(app.shows("id:nav-dialog")).toBe(false);
  expect(app.shows("id:nav-popover")).toBe(false);

  await app.press("id:filter-v0.2");
  expect(app.shows("id:nav-button")).toBe(false);
  expect(app.shows("id:nav-card")).toBe(false);
  expect(app.shows("id:nav-accordion")).toBe(true);
  expect(app.shows("id:nav-alert-dialog")).toBe(true);
  expect(app.shows("id:nav-avatar")).toBe(true);
  expect(app.shows("id:nav-collapsible")).toBe(true);
  expect(app.shows("id:nav-context-menu")).toBe(true);
  expect(app.shows("id:nav-data-table")).toBe(false);
  expect(app.shows("id:nav-dialog")).toBe(true);
  expect(app.shows("id:nav-dropdown-menu")).toBe(true);
  expect(app.shows("id:nav-hover-card")).toBe(true);
  expect(app.shows("id:nav-popover")).toBe(true);
  expect(app.shows("id:nav-resizable")).toBe(false);
  expect(app.shows("id:nav-scroll-area")).toBe(false);
  expect(app.shows("id:nav-sheet")).toBe(true);
  expect(app.shows("id:nav-spinner")).toBe(true);
  expect(app.shows("id:nav-toast")).toBe(true);
  expect(app.shows("id:nav-tooltip")).toBe(true);
  expect(app.shows("id:sidebar-empty")).toBe(false);
  await snap(app, "showcase", "v02-filter");

  // Navigate to v0.2 demos from the filtered sidebar (isolated mounting)
  await app.press("id:nav-accordion");
  expect(app.shows("id:demo-accordion")).toBe(true);
  expect(app.shows("id:demo-collapsible")).toBe(false);

  await app.press("id:nav-collapsible");
  expect(app.shows("id:demo-collapsible")).toBe(true);
  expect(app.shows("id:demo-accordion")).toBe(false);

  await app.press("id:nav-context-menu");
  expect(app.shows("id:demo-context-menu")).toBe(true);
  expect(app.shows("id:demo-collapsible")).toBe(false);

  await app.press("id:nav-dropdown-menu");
  expect(app.shows("id:demo-dropdown-menu")).toBe(true);
  expect(app.shows("id:demo-context-menu")).toBe(false);

  await app.press("id:nav-hover-card");
  expect(app.shows("id:demo-hover-card")).toBe(true);
  expect(app.shows("id:demo-dropdown-menu")).toBe(false);

  await app.press("id:nav-spinner");
  expect(app.shows("id:demo-spinner")).toBe(true);
  expect(app.shows("id:demo-hover-card")).toBe(false);
  expect(app.shows("id:demo-avatar")).toBe(false);

  await app.press("id:nav-avatar");
  expect(app.shows("id:demo-avatar")).toBe(true);
  expect(app.shows("id:demo-spinner")).toBe(false);

  await app.press("id:nav-popover");
  expect(app.shows("id:demo-popover")).toBe(true);
  expect(app.shows("id:demo-avatar")).toBe(false);

  await app.press("id:nav-dialog");
  expect(app.shows("id:demo-dialog")).toBe(true);
  expect(app.shows("id:demo-popover")).toBe(false);
  expect(app.shows("id:demo-alert-dialog")).toBe(false);

  await app.press("id:nav-alert-dialog");
  expect(app.shows("id:demo-alert-dialog")).toBe(true);
  expect(app.shows("id:demo-dialog")).toBe(false);

  await app.press("id:nav-sheet");
  expect(app.shows("id:demo-sheet")).toBe(true);
  expect(app.shows("id:demo-sheet-side-right")).toBe(true);
  expect(app.shows("id:demo-alert-dialog")).toBe(false);

  await app.press("id:nav-toast");
  expect(app.shows("id:demo-toast")).toBe(true);
  expect(app.shows("id:demo-sheet")).toBe(false);

  await app.press("id:nav-tooltip");
  expect(app.shows("id:demo-tooltip")).toBe(true);
  expect(app.shows("id:demo-toast")).toBe(false);
});

test("filters sidebar components by v0.3/v1.0 milestones and restores all entries", async () => {
  const app = await open("./App.tsx", {
    platform: "macos",
    width: 1120,
    height: 760,
  });

  await app.press("id:filter-v0.3");
  expect(app.shows("id:nav-button")).toBe(false);
  expect(app.shows("id:nav-breadcrumb")).toBe(true);
  expect(app.shows("id:nav-button-group")).toBe(true);
  expect(app.shows("id:nav-accordion")).toBe(false);
  expect(app.shows("id:nav-alert-dialog")).toBe(false);
  expect(app.shows("id:nav-avatar")).toBe(false);
  expect(app.shows("id:nav-calendar")).toBe(true);
  expect(app.shows("id:nav-carousel")).toBe(true);
  expect(app.shows("id:nav-collapsible")).toBe(false);
  expect(app.shows("id:nav-combobox")).toBe(true);
  expect(app.shows("id:nav-command")).toBe(true);
  expect(app.shows("id:nav-context-menu")).toBe(false);
  expect(app.shows("id:nav-dialog")).toBe(false);
  expect(app.shows("id:nav-dropdown-menu")).toBe(false);
  expect(app.shows("id:nav-field")).toBe(true);
  expect(app.shows("id:nav-form")).toBe(false);
  expect(app.shows("id:nav-hover-card")).toBe(false);
  expect(app.shows("id:nav-input-group")).toBe(true);
  expect(app.shows("id:nav-input-otp")).toBe(true);
  expect(app.shows("id:nav-item")).toBe(true);
  expect(app.shows("id:nav-marquee")).toBe(false);
  expect(app.shows("id:nav-pagination")).toBe(true);
  expect(app.shows("id:nav-popover")).toBe(false);
  expect(app.shows("id:nav-resizable")).toBe(true);
  expect(app.shows("id:nav-scroll-area")).toBe(true);
  expect(app.shows("id:nav-sheet")).toBe(false);
  expect(app.shows("id:nav-spinner")).toBe(false);
  expect(app.shows("id:nav-toast")).toBe(false);
  expect(app.shows("id:nav-tooltip")).toBe(false);
  expect(app.shows("id:nav-sidebar")).toBe(true);
  expect(app.shows("id:nav-table")).toBe(true);
  expect(app.shows("id:nav-toggle")).toBe(true);
  expect(app.shows("id:nav-toggle-group")).toBe(true);
  expect(app.shows("id:sidebar-empty")).toBe(false);
  await snap(app, "showcase", "v03-filter");

  await app.press("id:nav-breadcrumb");
  expect(app.shows("id:demo-breadcrumb")).toBe(true);
  expect(app.shows("id:demo-tooltip")).toBe(false);

  await app.press("id:nav-button-group");
  expect(app.shows("id:demo-button-group")).toBe(true);
  expect(app.shows("id:demo-breadcrumb")).toBe(false);

  await app.press("id:nav-calendar");
  expect(app.shows("id:demo-calendar")).toBe(true);
  expect(app.shows("id:demo-button-group")).toBe(false);
  expect(app.shows("id:demo-input-otp")).toBe(false);

  await app.press("id:nav-carousel");
  expect(app.shows("id:demo-carousel")).toBe(true);
  expect(app.shows("id:demo-calendar")).toBe(false);

  await app.press("id:nav-combobox");
  expect(app.shows("id:demo-combobox")).toBe(true);
  expect(app.shows("id:demo-carousel")).toBe(false);

  await app.press("id:nav-command");
  expect(app.shows("id:demo-command")).toBe(true);
  expect(app.shows("id:demo-combobox")).toBe(false);

  await app.press("id:nav-field");
  expect(app.shows("id:demo-field")).toBe(true);
  expect(app.shows("id:demo-command")).toBe(false);

  await app.press("id:nav-input-group");
  expect(app.shows("id:demo-input-group")).toBe(true);
  expect(app.shows("id:demo-field")).toBe(false);

  await app.press("id:nav-input-otp");
  expect(app.shows("id:demo-input-otp")).toBe(true);
  expect(app.shows("id:demo-input-group")).toBe(false);

  await app.press("id:nav-item");
  expect(app.shows("id:demo-item")).toBe(true);
  expect(app.shows("id:demo-input-otp")).toBe(false);

  await app.press("id:nav-pagination");
  expect(app.shows("id:demo-pagination")).toBe(true);
  expect(app.shows("id:demo-item")).toBe(false);

  await app.press("id:nav-resizable");
  expect(app.shows("id:demo-resizable")).toBe(true);
  expect(app.shows("id:demo-pagination")).toBe(false);

  await app.press("id:nav-scroll-area");
  expect(app.shows("id:demo-scroll-area")).toBe(true);
  expect(app.shows("id:demo-resizable")).toBe(false);

  await app.press("id:nav-sidebar");
  expect(app.shows("id:demo-sidebar")).toBe(true);
  expect(app.shows("id:demo-scroll-area")).toBe(false);
  expect(app.shows("id:demo-item")).toBe(false);
  expect(app.shows("id:demo-input-otp")).toBe(false);
  expect(app.shows("id:demo-tooltip")).toBe(false);

  await app.press("id:nav-table");
  expect(app.shows("id:demo-table")).toBe(true);
  expect(app.shows("id:demo-sidebar")).toBe(false);

  await app.press("id:nav-toggle");
  expect(app.shows("id:demo-toggle")).toBe(true);
  expect(app.shows("id:demo-table")).toBe(false);

  await app.press("id:nav-toggle-group");
  expect(app.shows("id:demo-toggle-group")).toBe(true);
  expect(app.shows("id:demo-toggle")).toBe(false);

  await app.press("id:filter-v1.0");
  expect(app.shows("id:nav-button")).toBe(false);
  expect(app.shows("id:nav-breadcrumb")).toBe(false);
  expect(app.shows("id:nav-chart")).toBe(true);
  expect(app.shows("id:nav-data-table")).toBe(true);
  expect(app.shows("id:nav-drawer")).toBe(true);
  expect(app.shows("id:nav-form")).toBe(true);
  expect(app.shows("id:nav-marquee")).toBe(true);
  expect(app.shows("id:sidebar-empty")).toBe(false);
  await snap(app, "showcase", "v10-filter");

  await app.press("id:nav-chart");
  expect(app.shows("id:demo-chart")).toBe(true);
  expect(app.shows("id:demo-toggle-group")).toBe(false);

  await app.press("id:nav-data-table");
  expect(app.shows("id:demo-data-table")).toBe(true);
  expect(app.shows("id:demo-chart")).toBe(false);

  await app.press("id:nav-drawer");
  expect(app.shows("id:demo-drawer")).toBe(true);
  expect(app.shows("id:demo-data-table")).toBe(false);

  await app.press("id:nav-form");
  expect(app.shows("id:demo-form")).toBe(true);
  expect(app.shows("id:demo-drawer")).toBe(false);

  await app.press("id:nav-marquee");
  expect(app.shows("id:demo-marquee")).toBe(true);
  expect(app.shows("id:demo-form")).toBe(false);

  await app.press("id:filter-all");
  expect(app.shows("id:sidebar-empty")).toBe(false);
  expect(app.shows("id:nav-button")).toBe(true);
  expect(app.shows("id:nav-button-group")).toBe(true);
  expect(app.shows("id:nav-card")).toBe(true);
  expect(app.shows("id:nav-accordion")).toBe(true);
  expect(app.shows("id:nav-alert-dialog")).toBe(true);
  expect(app.shows("id:nav-avatar")).toBe(true);
  expect(app.shows("id:nav-breadcrumb")).toBe(true);
  expect(app.shows("id:nav-calendar")).toBe(true);
  expect(app.shows("id:nav-carousel")).toBe(true);
  expect(app.shows("id:nav-chart")).toBe(true);
  expect(app.shows("id:nav-collapsible")).toBe(true);
  expect(app.shows("id:nav-combobox")).toBe(true);
  expect(app.shows("id:nav-command")).toBe(true);
  expect(app.shows("id:nav-context-menu")).toBe(true);
  expect(app.shows("id:nav-data-table")).toBe(true);
  expect(app.shows("id:nav-dialog")).toBe(true);
  expect(app.shows("id:nav-drawer")).toBe(true);
  expect(app.shows("id:nav-dropdown-menu")).toBe(true);
  expect(app.shows("id:nav-field")).toBe(true);
  expect(app.shows("id:nav-form")).toBe(true);
  expect(app.shows("id:nav-hover-card")).toBe(true);
  expect(app.shows("id:nav-input-otp")).toBe(true);
  expect(app.shows("id:nav-item")).toBe(true);
  expect(app.shows("id:nav-marquee")).toBe(true);
  expect(app.shows("id:nav-pagination")).toBe(true);
  expect(app.shows("id:nav-popover")).toBe(true);
  expect(app.shows("id:nav-resizable")).toBe(true);
  expect(app.shows("id:nav-scroll-area")).toBe(true);
  expect(app.shows("id:nav-sheet")).toBe(true);
  expect(app.shows("id:nav-sidebar")).toBe(true);
  expect(app.shows("id:nav-spinner")).toBe(true);
  expect(app.shows("id:nav-table")).toBe(true);
  expect(app.shows("id:nav-toast")).toBe(true);
  expect(app.shows("id:nav-toggle")).toBe(true);
  expect(app.shows("id:nav-toggle-group")).toBe(true);
  expect(app.shows("id:nav-tooltip")).toBe(true);
});

test("retains the visible carousel slide when the workbench switches direction", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 1200, height: 850 });
  await app.type("id:sidebar-search", "carousel");
  await app.press("id:nav-carousel");
  await app.press("id:demo-carousel-basic >> label:Slide 4");
  await app.press("id:rtl-toggle");
  expect(app.texts()).toContain("Active slide: 4 of 4");
  expect(app.enabled("id:demo-carousel-basic >> label:Next slide")).toBe(false);
  await app.press("id:demo-carousel-basic >> label:Previous slide");
  expect(app.texts()).toContain("Active slide: 3 of 4");
});

test("narrow demos keep image cards, complete shortcuts, skeleton lines and tab labels inside the canvas", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 600, height: 850 });
  const cases = [
    ["image-card", 520, "id:demo-image-card-default"],
    ["kbd", 520, "id:demo-kbd >> text:S"],
    ["skeleton", 600, "id:demo-skeleton-long"],
    ["tabs", 600, "id:demo-tabs-billing"],
  ] as const;
  for (const [slug, width, selector] of cases) {
    await app.setViewport(width, 850);
    await app.clear("id:sidebar-search");
    await app.type("id:sidebar-search", slug.replace(/-/g, ""));
    await app.press(`id:nav-${slug}`);
    const canvas = app.layout("id:demo-canvas")!;
    const target = app.layout(selector)!;
    expect(target.width).toBeGreaterThan(0);
    expect(target.x).toBeGreaterThanOrEqual(canvas.x);
    expect(target.x + target.width).toBeLessThanOrEqual(canvas.x + canvas.width);
  }
});

test("medium detents keep the drawer action and the sheet's last line reachable in a short window", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 850, height: 450 });
  await app.type("id:sidebar-search", "drawer");
  await app.press("id:nav-drawer");
  await app.press("id:demo-drawer-open");
  await app.wait(350);
  const submit = app.layout("text:Submit")!;
  expect(submit.y + submit.height).toBeLessThanOrEqual(450);
  await app.press("text:Submit");
  await app.waitFor("text:Move Goal", { state: "gone" });

  await app.clear("id:sidebar-search");
  await app.type("id:sidebar-search", "sheet");
  await app.press("id:nav-sheet");
  await app.press("id:demo-sheet-detents");
  await app.wait(350);
  const initial = app.layout("id:demo-sheet-detent-description")!;
  await app.scroll("text:Resizable Bottom Sheet", 500);
  const lastLine = app.layout("id:demo-sheet-detent-description")!;
  const footer = app.layout("id:demo-sheet-pinned-footer")!;
  expect(lastLine.y).toBeLessThan(initial.y);
  if (await isRealTarget(app)) expect(lastLine.clipped).toBe(false);
  expect(lastLine.y + lastLine.height).toBeLessThanOrEqual(footer.y);
  await app.press("text:Done");
  await app.waitFor("text:Resizable Bottom Sheet", { state: "gone" });
});

test("switches all 30 palettes via top-bar switcher and toggles native RTL on active demo canvas", async () => {
  const app = await open("./App.tsx", {
    platform: "macos",
    width: 1120,
    height: 760,
  });

  // Navigate to Button demo so palette colors and flex-row layout flip are observable
  await app.press("id:nav-button");
  expect(app.texts()).toContain("Palette: monochromatic / blue");
  expect(app.texts()).toContain("RTL: Off");
  expect(app.accessibility("id:rtl-toggle")).toMatchObject({
    role: "switch",
    checked: "false",
  });

  // Verify LTR horizontal order before RTL toggle
  const ltrFirst = app.layout("id:demo-btn-default");
  const ltrSecond = app.layout("id:demo-btn-neutral");
  expect(ltrFirst).not.toBeNull();
  expect(ltrSecond).not.toBeNull();
  expect(ltrFirst!.x).toBeLessThan(ltrSecond!.x);
  expect(ltrFirst!.clipped).toBe(false);

  // Toggle RTL On -> flex-row order flips cleanly inside demo canvas
  await app.press("id:rtl-toggle");
  expect(app.texts()).toContain("RTL: On");
  expect(app.accessibility("id:rtl-toggle")).toMatchObject({
    role: "switch",
    checked: "true",
  });
  const rtlFirst = app.layout("id:demo-btn-default");
  const rtlSecond = app.layout("id:demo-btn-neutral");
  expect(rtlFirst).not.toBeNull();
  expect(rtlSecond).not.toBeNull();
  expect(rtlFirst!.x).toBeGreaterThan(rtlSecond!.x);
  expect(rtlFirst!.clipped).toBe(false);
  await snap(app, "showcase", "rtl-mode");

  // Toggle RTL back Off -> restores LTR order
  await app.press("id:rtl-toggle");
  expect(app.texts()).toContain("RTL: Off");
  expect(app.accessibility("id:rtl-toggle")).toMatchObject({
    role: "switch",
    checked: "false",
  });
  expect(app.layout("id:demo-btn-default")!.x).toBeLessThan(
    app.layout("id:demo-btn-neutral")!.x,
  );

  // Open compact 30-Palette switcher (dogfooding nsh-neobrutalism Popover) in persistent top bar
  expect(app.shows("id:palette-popover-content")).toBe(false);
  await app.press("id:palette-trigger");
  expect(app.shows("id:palette-popover-content")).toBe(true);
  const popoverLayout = app.layout("id:palette-popover-content");
  expect(popoverLayout).not.toBeNull();
  expect(popoverLayout!.clipped).toBe(false);
  expect(app.texts()).toContain("30 Built-in Palettes");
  expect(app.shows("id:palette-mode-monochromatic")).toBe(true);
  expect(app.shows("id:palette-mode-duotone")).toBe(true);
  expect(app.accessibility("id:palette-mode-monochromatic")).toMatchObject({
    role: "tab",
    selected: true,
  });
  expect(app.accessibility("id:palette-mode-duotone")).toMatchObject({
    role: "tab",
    selected: false,
  });
  await snap(app, "showcase", "palette-popover-open");

  expect(colors.monochromatic.length).toBe(17);
  expect(colors.duotone.length).toBe(13);

  // Switch across all 17 monochromatic palettes
  await app.press("id:palette-mode-monochromatic");
  for (const palette of colors.monochromatic) {
    await app.press(`id:palette-color-${palette.name}`);
    expect(app.texts()).toContain(`Palette: monochromatic / ${palette.name}`);
  }

  // Switch across all 13 duotone palettes
  await app.press("id:palette-mode-duotone");
  expect(app.accessibility("id:palette-mode-duotone")).toMatchObject({
    role: "tab",
    selected: true,
  });
  for (const palette of colors.duotone) {
    await app.press(`id:palette-color-${palette.name}`);
    expect(app.texts()).toContain(`Palette: duotone / ${palette.name}`);
  }

  // Leave on duotone violet, dismiss via Escape, and verify trigger toggle also closes cleanly
  await app.press("id:palette-color-violet");
  expect(app.texts()).toContain("Palette: duotone / violet");
  await app.keyboard.press("Escape");
  expect(app.shows("id:palette-popover-content")).toBe(false);

  // Verify trigger toggles open and closed cleanly
  await app.press("id:palette-trigger");
  expect(app.shows("id:palette-popover-content")).toBe(true);
  await app.press("id:palette-trigger");
  expect(app.shows("id:palette-popover-content")).toBe(false);

  await snap(app, "showcase", "palette-duotone-violet");
});
