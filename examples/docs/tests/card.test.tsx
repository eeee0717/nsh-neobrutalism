import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Card renders slots, propagates size context, forwards host props, and updates on applyPalette", async () => {
  const app = await open("./fixtures/card.tsx", {
    platform: "macos",
    width: 640,
    height: 600,
  });

  expect(app.texts()).toContain("Default Card");
  expect(app.texts()).toContain("Compact Card");
  expect(app.texts()).toContain("Override Card");
  expect(app.texts()).toContain("Action count: 0");

  expect(app.accessibility("id:card-default")?.label).toBe("Default card");
  expect(app.accessibility("id:card-sm")?.label).toBe("Compact card");
  expect(app.accessibility("id:card-custom")?.label).toBe("Custom card");

  const defaultLayout = app.layout("id:card-default");
  const compactLayout = app.layout("id:card-sm");
  expect(defaultLayout).not.toBeNull();
  expect(compactLayout).not.toBeNull();
  expect(compactLayout!.height).toBeLessThan(defaultLayout!.height);
  const title = app.layout("text:Default Card")!;
  const action = app.layout("id:card-action-btn")!;
  expect(action.x).toBeGreaterThan(title.x);
  expect(Math.abs(action.y - title.y)).toBeLessThanOrEqual(2);

  // Consumer class override (`bg-secondary` -> #ffffffff) wins over `bg-background`
  expect(app.viewStyle("id:card-custom")?.backgroundColor).toBe("#ffffffff");

  await snap(app, "card", "default");

  await app.press("id:card-action-btn");
  expect(app.texts()).toContain("Action count: 1");

  await app.press("id:card-palette-rose");
  expect(app.texts()).toContain("Palette: rose");
  await snap(app, "card", "palette-rose");
});
