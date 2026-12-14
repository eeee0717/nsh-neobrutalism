import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Pagination supports data-driven mode, bounds auto-disabling, ellipses, compact, disabled, declarative mode, and palette switching", async () => {
  const app = await open("./fixtures/pagination.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });

  expect(app.texts()).toContain(
    "Controlled: 1 | Uncontrolled: 5 | Declarative: 2 | Compact: 2 | Href: (none)",
  );
  expect(app.texts()).toContain("Page 2 of 6");
  expect(app.texts()).toContain("Palette: green");

  // Navigation landmark & current-page selected state
  const controlledA11y = app.accessibility("id:pg-controlled");
  expect(controlledA11y).toMatchObject({
    role: "navigation",
    label: "Controlled pages",
  });
  const selectedChild = controlledA11y?.children.find((child) => child.selected);
  expect(selectedChild?.name).toBe("1");

  expect(app.accessibility("id:pg-declarative")).toMatchObject({
    role: "navigation",
    label: "Declarative pagination",
  });

  // Previous is auto-disabled at page 1
  expect(app.enabled("label:Controlled prev")).toBe(false);
  expect(app.enabled("label:Controlled next")).toBe(true);
  await expect(app.press("label:Controlled prev")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Unclipped layout check
  expect(app.layout("id:pg-controlled")!.clipped).toBe(false);
  expect(app.layout("id:pg-declarative")!.clipped).toBe(false);

  await snap(app, "pagination", "default");

  // Data-driven page switch via page button and Next updates selected A11y state
  await app.press("id:pg-controlled >> text:3");
  expect(app.texts()).toContain(
    "Controlled: 3 | Uncontrolled: 5 | Declarative: 2 | Compact: 2 | Href: (none)",
  );
  expect(
    app.accessibility("id:pg-controlled")?.children.find((c) => c.selected)?.name,
  ).toBe("3");
  expect(app.enabled("label:Controlled prev")).toBe(true);
  expect(app.enabled("label:Controlled next")).toBe(true);

  await app.press("label:Controlled next");
  await app.press("label:Controlled next");
  expect(app.texts()).toContain(
    "Controlled: 5 | Uncontrolled: 5 | Declarative: 2 | Compact: 2 | Href: (none)",
  );
  expect(
    app.accessibility("id:pg-controlled")?.children.find((c) => c.selected)?.name,
  ).toBe("5");
  // Next auto-disables on last page
  expect(app.enabled("label:Controlled next")).toBe(false);
  await expect(app.press("label:Controlled next")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Uncontrolled large-range Pagination renders first, window around 5, and last, omitting middle gaps
  expect(app.shows("id:pg-ellipsis >> text:1")).toBe(true);
  expect(app.shows("id:pg-ellipsis >> text:4")).toBe(true);
  expect(app.shows("id:pg-ellipsis >> text:5")).toBe(true);
  expect(app.shows("id:pg-ellipsis >> text:6")).toBe(true);
  expect(app.shows("id:pg-ellipsis >> text:12")).toBe(true);
  expect(app.shows("id:pg-ellipsis >> text:2")).toBe(false);
  expect(app.shows("id:pg-ellipsis >> text:10")).toBe(false);

  await app.press("label:Archive next");
  expect(app.texts()).toContain(
    "Controlled: 5 | Uncontrolled: 6 | Declarative: 2 | Compact: 2 | Href: (none)",
  );

  // Compact mode updates via Previous/Next
  await app.press("label:Compact next");
  expect(app.texts()).toContain("Page 3 of 6");

  // Disabled data-driven pagination rejects presses
  await expect(app.press("label:Disabled next")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Declarative mode: active page selected state, ellipsis label, href link, and disabled propagation
  expect(app.accessibility("id:pg-decl-2")).toMatchObject({
    selected: true,
  });
  expect(app.accessibility("id:pg-decl-1")).toMatchObject({
    role: "link",
    selected: false,
  });
  expect(app.accessibility("id:pg-decl-ellipsis")).toMatchObject({
    label: "More pages",
  });
  expect(app.enabled("id:pg-decl-disabled-link")).toBe(false);

  await app.press("id:pg-decl-1");
  expect(app.texts()).toContain(
    "Controlled: 5 | Uncontrolled: 6 | Declarative: 1 | Compact: 3 | Href: /page/1",
  );
  expect(app.accessibility("id:pg-decl-1")).toMatchObject({
    role: "link",
    disabled: false,
  });
  expect(app.accessibility("id:pg-decl-2")).toMatchObject({
    selected: false,
  });
  expect(app.enabled("id:pg-decl-prev")).toBe(false);

  await app.press("id:pg-decl-3");
  expect(app.accessibility("id:pg-decl-3")).toMatchObject({
    selected: true,
  });
  expect(app.enabled("id:pg-decl-next")).toBe(false);

  await app.press("id:pg-decl-prev");
  expect(app.accessibility("id:pg-decl-2")).toMatchObject({
    selected: true,
  });

  // Keyboard Tab + focus-visible
  await app.keyboard.press("Tab");
  await snap(app, "pagination", "focus-visible");

  // Live palette switch
  await app.press("id:pg-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "pagination", "palette-emerald");
});
