import { expect, open, test } from "nsh/test";
import {
  CATEGORIES,
  DEMO_REGISTRY,
  filterDemos,
  MILESTONES,
} from "./demos/registry";
import { isRealTarget } from "./tests/helpers/visual";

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

test("opens the documentation with the Data Table preview and switches to its source", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 1200, height: 850 });
  expect(app.shows("label:Payments")).toBe(true);
  await app.press("id:docs-code");
  expect(app.texts().some((text) => text.includes("Filter emails...") && text.includes("export default function Example()"))).toBe(true);
  expect(app.shows("label:Payments")).toBe(false);
  await app.press("id:docs-preview");
  expect(app.shows("label:Payments")).toBe(true);
  await app.type("id:sidebar-search", "button");
  await app.press("id:nav-button");
  expect(app.shows("id:docs-canvas >> text:Button")).toBe(true);
  expect(app.shows("id:example-button--size-code")).toBe(true);
});

test("retains the visible carousel slide when the documentation switches direction", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 1200, height: 850 });
  await app.type("id:sidebar-search", "carousel");
  await app.press("id:nav-carousel");
  for (let index = 0; index < 4; index++) {
    await app.press("id:example-carousel--api-canvas >> label:Next slide");
  }
  await app.press("id:rtl-toggle");
  expect(app.texts()).toContain("Slide 5 of 5");
  expect(app.enabled("id:example-carousel--api-canvas >> label:Next slide")).toBe(false);
  await app.press("id:example-carousel--api-canvas >> label:Previous slide");
  expect(app.texts()).toContain("Slide 4 of 5");
});

test("narrow demos keep image cards, complete shortcuts, skeleton lines and tab labels inside the canvas", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 600, height: 850 });
  const cases = [
    ["image-card", 520, "docs-canvas", "text:Image"],
    ["kbd", 520, "docs-canvas", "text:Ctrl + B"],
    ["skeleton", 600, "docs-canvas", "id:skeleton-title"],
    ["tabs", 600, "example-tabs--disabled-canvas", "text:Disabled"],
  ] as const;
  for (const [slug, width, canvasId, selector] of cases) {
    await app.setViewport(width, 850);
    await app.press("id:docs-menu");
    await app.clear("id:sidebar-search");
    await app.type("id:sidebar-search", slug.replace(/-/g, ""));
    await app.press(`id:nav-${slug}`);
    const canvas = app.layout(`id:${canvasId}`)!;
    const target = app.layout(`id:${canvasId} >> ${selector}`)!;
    expect(target.width).toBeGreaterThan(0);
    expect(target.x).toBeGreaterThanOrEqual(canvas.x);
    expect(target.x + target.width).toBeLessThanOrEqual(canvas.x + canvas.width);
  }
});

test("medium detents keep the drawer action and the sheet's last line reachable in a short window", async () => {
  const app = await open("./tests/fixtures/short-window-demos.tsx", { platform: "macos", width: 850, height: 450 });
  await app.press("id:demo-drawer-open");
  await app.wait(350);
  const submit = app.layout("text:Submit")!;
  expect(submit.y + submit.height).toBeLessThanOrEqual(450);
  await app.press("text:Submit");
  await app.waitFor("text:Move Goal", { state: "gone" });

  await app.press("id:switch-to-sheet");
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
