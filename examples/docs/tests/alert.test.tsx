import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Alert renders variants, optional leading icon, role=alert, host overrides, and live palette updates", async () => {
  const app = await open("./fixtures/alert.tsx", {
    platform: "macos",
    width: 640,
    height: 600,
  });

  expect(app.texts()).toContain("Heads up!");
  expect(app.texts()).toContain("You can add components to your app using the CLI.");
  expect(app.texts()).toContain("Terminal Notice");
  expect(app.texts()).toContain("Error");
  expect(app.texts()).toContain("Override Alert");
  expect(app.texts()).toContain("Palette: green");

  // Accessibility role="alert" on root container and host-prop forwarding
  expect(app.accessibility("id:alert-default")).toMatchObject({ role: "alert" });
  expect(app.accessibility("id:alert-destructive")).toMatchObject({ role: "alert" });
  expect(app.accessibility("id:alert-custom")).toMatchObject({
    role: "alert",
    label: "Custom notice",
  });

  // Title stacks vertically above description
  const defaultTitle = app.layout("id:alert-default-title");
  const defaultDesc = app.layout("id:alert-default-desc");
  expect(defaultTitle).not.toBeNull();
  expect(defaultDesc).not.toBeNull();
  expect(defaultTitle!.y).toBeLessThan(defaultDesc!.y);

  // Leading icon sits to the left of title/description column in LTR
  const iconLayout = app.layout("id:alert-icon-terminal");
  const iconTitleLayout = app.layout("id:alert-icon-title");
  const iconDescLayout = app.layout("id:alert-icon-desc");
  expect(iconLayout).not.toBeNull();
  expect(iconTitleLayout).not.toBeNull();
  expect(iconDescLayout).not.toBeNull();
  expect(iconLayout!.x).toBeLessThan(iconTitleLayout!.x);
  expect(iconTitleLayout!.y).toBeLessThan(iconDescLayout!.y);
  expect(iconLayout!.clipped).toBe(false);

  // Consumer class override (bg-secondary -> #ffffffff) wins over bg-primary
  expect(app.viewStyle("id:alert-custom")?.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:alert-custom")?.opacity).toBe(0.5);

  await snap(app, "alert", "default");

  // Live applyPalette() updates cleanly
  await app.press("id:alert-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "alert", "palette-emerald");
});
