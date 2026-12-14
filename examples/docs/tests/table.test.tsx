import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Table renders table A11y semantics, header/body/footer/caption, unclipped framing, and live palette switching", async () => {
  const app = await open("./fixtures/table.tsx", {
    platform: "macos",
    width: 720,
    height: 920,
  });

  expect(app.texts()).toContain("Invoice");
  expect(app.texts()).toContain("INV-001");
  expect(app.texts()).toContain("Paid");
  expect(app.texts()).toContain("$750.00");
  expect(app.texts()).toContain("A list of your recent invoices.");
  expect(app.texts()).toContain("Palette: green");

  // Semantic table A11y role & label
  expect(app.accessibility("id:table-basic")).toMatchObject({
    role: "table",
    label: "Recent invoices",
  });
  expect(app.accessibility("id:table-wide")).toMatchObject({
    role: "table",
    label: "Wide metrics table",
  });
  expect(app.accessibility("id:table-empty")).toMatchObject({
    role: "table",
    label: "Empty invoices table",
  });
  expect(app.shows("id:table-empty-header")).toBe(true);
  expect(app.layout("id:table-empty")?.clipped).toBe(false);
  expect(app.viewStyle("id:table-empty-header")?.backgroundColor).toBe("#effdf5ff");

  expect(app.viewStyle("id:table-basic-header")?.backgroundColor).toBe("#effdf5ff");
  expect(app.viewStyle("id:table-basic-footer")?.backgroundColor).toBe("#effdf5ff");
  expect(app.viewStyle("id:table-row-INV-001")?.backgroundColor).toBe("#effdf5ff");
  expect(app.viewStyle("id:table-row-INV-002")?.backgroundColor).toBe("#00dc82ff");

  // The frame starts at the edge of the scroll area and ends above the caption.
  const basicLayout = app.layout("id:table-basic");
  const scrollLayout = app.layout("id:table-basic-scroll");
  expect(basicLayout).not.toBeNull();
  expect(scrollLayout).not.toBeNull();
  expect(basicLayout!.clipped).toBe(false);
  expect(Math.round(basicLayout!.x - scrollLayout!.x)).toBe(0);
  expect(Math.round(basicLayout!.y - scrollLayout!.y)).toBe(0);

  // Column alignment: head and cells share matching x-offsets
  const headInvoice = app.layout("id:table-head-invoice");
  const headAmount = app.layout("id:table-head-amount");
  const headerLayout = app.layout("id:table-basic-header");
  const footerLayout = app.layout("id:table-basic-footer");
  const captionLayout = app.layout("id:table-basic-caption");
  expect(headInvoice).not.toBeNull();
  expect(headAmount).not.toBeNull();
  expect(headerLayout).not.toBeNull();
  expect(footerLayout).not.toBeNull();
  expect(captionLayout).not.toBeNull();
  expect(headInvoice!.x).toBeLessThan(headAmount!.x);
  expect(headerLayout!.y).toBeLessThan(footerLayout!.y);
  expect(captionLayout!.y - (basicLayout!.y + basicLayout!.height)).toBeGreaterThanOrEqual(15);

  await snap(app, "table", "default");

  // Changing selected row updates row highlight immediately
  await app.press("id:table-select-inv1");
  expect(app.texts()).toContain("Selected: INV-001");
  expect(app.viewStyle("id:table-row-INV-001")?.backgroundColor).toBe("#00dc82ff");
  expect(app.viewStyle("id:table-row-INV-002")?.backgroundColor).toBe("#effdf5ff");

  // Live palette switch updates header, footer, and selected row immediately
  await app.press("id:table-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.viewStyle("id:table-basic-header")?.backgroundColor).not.toBe("#effdf5ff");
  expect(app.viewStyle("id:table-basic-footer")?.backgroundColor).not.toBe("#effdf5ff");
  await snap(app, "table", "palette-emerald");
});

test("Table supports horizontal Scroll overflow for wide columns inside narrow containers", async () => {
  const app = await open("./fixtures/table.tsx", {
    platform: "macos",
    width: 720,
    height: 920,
  });

  const narrowBox = app.layout("id:table-narrow-box");
  const wideTable = app.layout("id:table-wide");
  expect(narrowBox).not.toBeNull();
  expect(wideTable).not.toBeNull();
  expect(wideTable!.width).toBeGreaterThan(narrowBox!.width);
  if (process.env.NSH_TEST_TARGET === "macos") {
    expect(app.shows("label:Scroll table horizontally")).toBe(true);
  }

  const beforeUptime = app.layout("id:table-wide-col-uptime");
  expect(beforeUptime).not.toBeNull();
  expect(beforeUptime!.clipped).toBe(true);

  await app.scroll("id:table-wide-scroll", 240);
  const afterUptime = app.layout("id:table-wide-col-uptime");
  expect(afterUptime).not.toBeNull();
  expect(afterUptime!.x).toBeLessThan(beforeUptime!.x);
  expect(afterUptime!.clipped).toBe(false);

  await snap(app, "table", "scrolled-wide");
});
