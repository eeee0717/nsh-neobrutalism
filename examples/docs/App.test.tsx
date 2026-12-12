import { expect, open, test } from "nsh/test";
import { isRealTarget, waitForVisual } from "./tests/helpers/visual";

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
  await waitForVisual(app, 350);
  const submit = app.layout("text:Submit")!;
  expect(submit.y + submit.height).toBeLessThanOrEqual(450);
  await app.press("text:Submit");
  await app.waitFor("text:Move Goal", { state: "gone" });

  await app.press("id:switch-to-sheet");
  await app.press("id:demo-sheet-detents");
  await waitForVisual(app, 350);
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
