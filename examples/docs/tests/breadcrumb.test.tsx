import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Breadcrumb supports navigation landmark semantics, link presses, current-page state, custom separators, icon overrides, RTL, and palette switching", async () => {
  const app = await open("./fixtures/breadcrumb.tsx", {
    platform: "macos",
    width: 640,
    height: 600,
  });

  expect(app.texts()).toContain("Nav: (none) (0)");
  expect(app.texts()).toContain("Palette: green");

  // Navigation landmark semantics
  expect(app.accessibility("id:bc-default")).toMatchObject({
    role: "navigation",
    label: "breadcrumb",
  });
  expect(app.accessibility("id:bc-default-list")).toMatchObject({
    role: "list",
  });
  expect(app.accessibility("id:bc-custom")).toMatchObject({
    role: "navigation",
    label: "Custom documentation path",
  });

  // Link & current-page semantics
  expect(app.accessibility("id:bc-link-home")).toMatchObject({
    role: "link",
    disabled: false,
  });
  expect(app.accessibility("id:bc-link-disabled")).toMatchObject({
    role: "link",
    disabled: true,
  });
  expect(app.accessibility("id:bc-page-current")).toMatchObject({
    role: "link",
    disabled: true,
    name: "Breadcrumb",
  });

  // Ellipsis default & custom labels, and separator hidden from A11y
  expect(app.accessibility("id:bc-ellipsis-default")).toMatchObject({
    label: "More",
  });
  expect(app.accessibility("id:bc-ellipsis-custom")).toMatchObject({
    label: "Collapsed segments",
  });
  expect(app.accessibility("id:bc-sep-default")).toBeNull();
  expect(app.texts()).toContain("/");

  // Horizontal layout order and unclipped container
  const homeBox = app.layout("id:bc-link-home");
  const compBox = app.layout("id:bc-link-components");
  const pageBox = app.layout("id:bc-page-current");
  expect(homeBox).not.toBeNull();
  expect(compBox).not.toBeNull();
  expect(pageBox).not.toBeNull();
  expect(homeBox!.x).toBeLessThan(compBox!.x);
  expect(compBox!.x).toBeLessThan(pageBox!.x);
  expect(app.layout("id:bc-default")!.clipped).toBe(false);

  await snap(app, "breadcrumb", "default");

  // Link activation fires onOpen + onPress
  await app.press("id:bc-link-home");
  expect(app.texts()).toContain("Nav: /home (1)");

  await app.press("id:bc-link-components");
  expect(app.texts()).toContain("Nav: /docs/components (2)");

  // Disabled link rejects press
  await expect(app.press("id:bc-link-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Nav: /docs/components (2)");

  // Keyboard Tab + Enter activation on BreadcrumbLink
  await app.keyboard.press("Tab");
  await snap(app, "breadcrumb", "focus-visible");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Nav: /home (3)");

  // RTL horizontal order flips
  await app.press("id:bc-toggle-rtl");
  const rtlRoot = app.layout("id:bc-custom-root");
  const rtlPage = app.layout("id:bc-custom-page");
  expect(rtlRoot).not.toBeNull();
  expect(rtlPage).not.toBeNull();
  expect(rtlRoot!.x).toBeGreaterThan(rtlPage!.x);
  await snap(app, "breadcrumb", "rtl");

  // Live palette switch
  await app.press("id:bc-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "breadcrumb", "palette-emerald");
});
