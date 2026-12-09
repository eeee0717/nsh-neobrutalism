import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Empty renders dashed container, EmptyMedia variants, readable slots, host props, and live palette switching", async () => {
  const app = await open("./fixtures/empty.tsx", {
    platform: "macos",
    width: 640,
    height: 640,
  });

  expect(app.texts()).toContain("No Projects Yet");
  expect(app.texts()).toContain(
    "You have not created any projects yet. Get started by creating your first project.",
  );
  expect(app.texts()).toContain("Nothing Found");
  expect(app.texts()).toContain("Created projects: 0");

  expect(app.accessibility("id:empty-icon-variant")?.label).toBe("No projects empty state");
  expect(app.accessibility("id:empty-default-variant")?.label).toBe("Custom empty state");

  // Default Empty uses bg-secondary (#ffffffff)
  expect(app.viewStyle("id:empty-icon-variant")?.backgroundColor).toBe("#ffffffff");
  // Consumer class override (`bg-primary`) wins on empty-default-variant (default blue #5294ffff)
  expect(app.viewStyle("id:empty-default-variant")?.backgroundColor).toBe("#5294ffff");

  // EmptyMedia "icon" variant renders a bordered bg-primary frame; "default" is transparent
  expect(app.viewStyle("id:empty-media-icon")?.backgroundColor).toBe("#5294ffff");
  expect(app.viewStyle("id:empty-media-default")?.backgroundColor).toBeUndefined();

  await snap(app, "empty", "default");

  await app.press("id:empty-create-btn");
  expect(app.texts()).toContain("Created projects: 1");

  await app.press("id:empty-palette-rose");
  expect(app.texts()).toContain("Palette: rose");
  // Rose main is #ff6678ff
  expect(app.viewStyle("id:empty-media-icon")?.backgroundColor).toBe("#ff6678ff");
  await snap(app, "empty", "palette-rose");
});
