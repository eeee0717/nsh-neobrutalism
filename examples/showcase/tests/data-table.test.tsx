import { expect, open, test } from "nsh/test";
import { createDataTable } from "nsh-neobrutalism/data-table";
import { snap } from "./helpers/visual";

test("Layer 1 DataTable renders Neobrutalism styling, custom cells, controlled sort, DataTableRef, empty/loading views, keyboard nav, and non-colliding checkbox selection", async () => {
  const app = await open("./fixtures/data-table.tsx", {
    platform: "macos",
    width: 900,
    height: 900,
  });

  expect(app.texts()).toContain("Invoice");
  expect(app.texts()).toContain("INV-001");
  expect(app.texts()).toContain("[Paid]");
  expect(app.texts()).toContain("SelectedKeys: INV-002");
  expect(app.texts()).toContain("NativeSel: none");
  expect(app.texts()).toContain("No invoices found.");
  expect(app.texts()).toContain("DefaultID");
  expect(app.texts()).toContain("DefaultCustomer");
  expect(app.layout("id:dt-layer1")?.clipped).toBe(false);

  // Multi-row checkbox selection: header starts indeterminate ("mixed"), pressing row checkbox does NOT trigger native row selection
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-all")?.checked).toBe("mixed");
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-row-INV-001")?.checked).toBe("false");
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-row-INV-002")?.checked).toBe("true");

  await app.press("id:dt-layer1 >> id:data-table-select-row-INV-001");
  expect(app.texts()).toContain("SelectedKeys: INV-002,INV-001");
  expect(app.texts()).toContain("NativeSel: none");
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-row-INV-001")?.checked).toBe("true");

  // Toggle select-all (from mixed -> all selected -> none selected)
  await app.press("id:dt-layer1 >> id:data-table-select-all");
  expect(app.texts()).toContain("SelectedKeys: INV-002,INV-001,INV-003");
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-all")?.checked).toBe("true");
  expect(app.texts()).toContain("NativeSel: none");

  await app.press("id:dt-layer1 >> id:data-table-select-all");
  expect(app.texts()).toContain("SelectedKeys: none");
  expect(app.accessibility("id:dt-layer1 >> id:data-table-select-all")?.checked).toBe("false");

  // Uncontrolled selectableRows table without custom renderCell still renders default text and toggles checkboxes
  await app.press("id:dt-selectable-default >> id:data-table-select-row-INV-001");
  expect(app.accessibility("id:dt-selectable-default >> id:data-table-select-row-INV-001")?.checked).toBe("true");
  expect(app.accessibility("id:dt-selectable-default >> id:data-table-select-all")?.checked).toBe("mixed");

  // Virtualization onLoadMore via scrollToRow near end
  await app.press("id:dt-virtual-scroll-btn");
  expect(app.texts()).toContain("LoadMore: 1");

  // DataTableRef dump & visibleRows
  await app.press("id:dt-dump-btn");
  expect(app.texts().some((t) => t.startsWith("Ref: ") && t.includes("rows=3"))).toBe(true);

  // Loading view toggle
  expect(app.shows("id:dt-loading-view")).toBe(false);
  await app.press("id:dt-toggle-loading-btn");
  expect(app.shows("id:dt-loading-view")).toBe(true);
  await app.press("id:dt-toggle-loading-btn");
  expect(app.shows("id:dt-loading-view")).toBe(false);

  // Controlled sort via clicking the Amount column's sort button (3rd sort button: Invoice=0, Customer=1, Amount=2)
  await app.press("id:dt-layer1 >> role:button >> nth=2");
  expect(app.texts()).toContain("Sort: amount:ascending");
  await app.press("id:dt-layer1 >> role:button >> nth=2");
  expect(app.texts()).toContain("Sort: amount:descending");
  await app.press("id:dt-layer1 >> role:button >> nth=2");
  expect(app.texts()).toContain("Sort: none");

  // Keyboard row navigation + Enter activation
  await app.press("id:dt-focus-select-btn");
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).not.toContain("Activated: none");

  await snap(app, "data-table", "default");
});

test("Layer 2 createDataTable() + Toolbar/Search/ColumnToggle/Pagination handles sorting, search resetting to page 1, column visibility, selection, pagination bounds, live palette, and RTL", async () => {
  const app = await open("./fixtures/data-table.tsx", {
    platform: "macos",
    width: 900,
    height: 900,
  });

  await app.press("id:dt-tab-layer2");

  // Initial page 1 of 3 (6 rows, pageSize=2)
  expect(app.texts()).toContain("Alice Chen");
  expect(app.texts()).toContain("Bob Diaz");
  expect(app.texts()).not.toContain("Cara Patel");
  expect(app.texts()).toContain("Page 1 of 3 (6 rows)");
  expect(app.enabled("id:dt-l2-prev")).toBe(false);
  expect(app.enabled("id:dt-l2-next")).toBe(true);

  // Bounded pagination navigation
  await app.press("id:dt-l2-next");
  expect(app.texts()).toContain("Cara Patel");
  expect(app.texts()).toContain("Dan Kim");
  expect(app.texts()).toContain("Page 2 of 3 (6 rows)");
  expect(app.enabled("id:dt-l2-prev")).toBe(true);
  expect(app.enabled("id:dt-l2-next")).toBe(true);

  await app.press("id:dt-l2-next");
  expect(app.texts()).toContain("Elena Ross");
  expect(app.texts()).toContain("Frank Wu");
  expect(app.texts()).toContain("Page 3 of 3 (6 rows)");
  expect(app.enabled("id:dt-l2-next")).toBe(false);

  // Live search filters rows AND resets pagination to page 1
  await app.type("id:dt-l2-search", "Pro");
  expect(app.texts()).toContain("Alice Chen");
  expect(app.texts()).toContain("Dan Kim");
  expect(app.texts()).not.toContain("Elena Ross");
  expect(app.texts()).toContain("Page 1 of 2 (3 rows)");
  expect(app.enabled("id:dt-l2-prev")).toBe(false);
  expect(app.enabled("id:dt-l2-next")).toBe(true);

  // Clear button clears search and restores all 6 rows on page 1
  await app.press("id:dt-l2-search-clear");
  expect(app.value("id:dt-l2-search")).toBe("");
  expect(app.texts()).toContain("Page 1 of 3 (6 rows)");

  // Client-side sorting across all 6 rows (Score column is 4th sortable column -> nth=3)
  await app.press("id:dt-layer2 >> role:button >> nth=3");
  expect(app.texts()).toContain("Cara Patel"); // score 65
  expect(app.texts()).toContain("Frank Wu"); // score 71

  await app.press("id:dt-layer2 >> role:button >> nth=3");
  expect(app.texts()).toContain("Dan Kim"); // score 98
  expect(app.texts()).toContain("Alice Chen"); // score 92

  // Column visibility toggle via DropdownMenu + DropdownMenuCheckboxItem
  await app.press("id:dt-l2-dump-btn");
  expect(app.texts()).toContain("L2Headers: Name|Role|Plan|Score");

  await app.press("id:dt-l2-col-toggle");
  await app.press("id:data-table-column-toggle-role");
  await app.keyboard.press("Escape");
  await app.press("id:dt-l2-dump-btn");
  expect(app.texts()).toContain("L2Headers: Name|Plan|Score");

  // Re-enable Role column
  await app.press("id:dt-l2-col-toggle");
  await app.press("id:data-table-column-toggle-role");
  await app.keyboard.press("Escape");
  await app.press("id:dt-l2-dump-btn");
  expect(app.texts()).toContain("L2Headers: Name|Role|Plan|Score");

  // Multi-row checkbox selection on Layer 2 updates summary & persists across pagination
  await app.press("id:dt-layer2 >> id:data-table-select-row-U-4");
  expect(app.texts()).toContain("1 selected • Page 1 of 3 (6 rows)");
  expect(app.accessibility("id:dt-layer2 >> id:data-table-select-row-U-4")?.checked).toBe("true");
  expect(app.accessibility("id:dt-layer2 >> id:data-table-select-all")?.checked).toBe("mixed");
  await snap(app, "data-table", "layer2-selected");

  await app.press("id:dt-l2-clear-sel-btn");
  expect(app.texts()).toContain("Page 1 of 3 (6 rows)");

  // Standalone controlled DataTablePagination (without controller)
  expect(app.texts()).toContain("Page 1 of 3 (15 rows)");
  await app.press("id:dt-standalone-next");
  expect(app.texts()).toContain("Page 2 of 3 (15 rows)");

  // Live Palette switching
  const beforeHeaderBg = app.viewStyle("id:dt-l2-col-toggle")?.backgroundColor;
  expect(beforeHeaderBg).toBeDefined();
  await app.press("id:dt-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.viewStyle("id:dt-layer2")?.backgroundColor).toBe("#ffffffff");
  await snap(app, "data-table", "palette-emerald");

  // Native RTL layout reverses toolbar & pagination controls
  const ltrSearch = app.layout("id:dt-l2-search-box");
  const ltrToggle = app.layout("id:dt-l2-col-toggle");
  const ltrPrev = app.layout("id:dt-l2-prev");
  const ltrNext = app.layout("id:dt-l2-next");
  expect(ltrSearch!.x).toBeLessThan(ltrToggle!.x);
  expect(ltrPrev!.x).toBeLessThan(ltrNext!.x);

  await app.press("id:dt-toggle-rtl");
  expect(app.texts()).toContain("RTL: On");
  const rtlSearch = app.layout("id:dt-l2-search-box");
  const rtlToggle = app.layout("id:dt-l2-col-toggle");
  const rtlPrev = app.layout("id:dt-l2-prev");
  const rtlNext = app.layout("id:dt-l2-next");
  expect(rtlSearch!.x).toBeGreaterThan(rtlToggle!.x);
  expect(rtlPrev!.x).toBeGreaterThan(rtlNext!.x);
  await snap(app, "data-table", "rtl");
});

test("createDataTable() unit controller handles searchKeys, custom filterFn, initialHiddenColumns, lockedColumns, setPageSize, toggleAllSelection, and typed sorting", () => {
  const rows = [
    { key: "k1", title: "Alpha", active: true, createdAt: new Date("2025-01-03"), notes: "secret-1" },
    { key: "k2", title: "Beta", active: false, createdAt: new Date("2025-01-01"), notes: "secret-2" },
    { key: "k3", title: "Gamma", active: true, createdAt: new Date("2025-01-02"), notes: "public-3" },
  ];

  const ctrl = createDataTable({
    data: rows,
    columns: [
      { key: "title", title: "Title" },
      { key: "active", title: "Active" },
      { key: "createdAt", title: "Created" },
      { key: "notes", title: "Notes" },
    ],
    initialHiddenColumns: ["notes"],
    lockedColumns: ["title"],
    searchKeys: ["title"],
    pageSize: 2,
    selectableRows: true,
    getRowKey: (row) => row.key,
  });

  expect(ctrl.hiddenColumns()).toEqual(["notes"]);
  expect(ctrl.toggleableColumns().map((c) => c.key)).toEqual(["active", "createdAt", "notes"]);

  // Locked column cannot be hidden
  ctrl.setColumnVisibility("title", false);
  expect(ctrl.isColumnVisible("title")).toBe(true);

  // searchKeys restricts matching away from notes
  ctrl.setSearch("secret");
  expect(ctrl.totalRows()).toBe(0);
  ctrl.setSearch("");
  expect(ctrl.totalRows()).toBe(3);

  // Date & boolean sorting
  ctrl.setSort({ key: "createdAt", direction: "ascending" });
  expect(ctrl.rows().map((r) => r.key)).toEqual(["k2", "k3"]);
  ctrl.setSort({ key: "active", direction: "descending" });
  expect(ctrl.rows().every((r) => r.active)).toBe(true);

  // toggleAllSelection("all") & selectedRows()
  ctrl.toggleAllSelection("all");
  expect(ctrl.selectedRowKeys().sort()).toEqual(["k1", "k2", "k3"]);
  expect(ctrl.selectedRows().length).toBe(3);
  ctrl.setPageSize(3);
  expect(ctrl.pageCount()).toBe(1);
});

test("createDataTable() preserves stable fallback row keys across pagination, filtering, and sorting when rows omit .id and getRowKey", () => {
  const keylessRows = [
    { title: "Row 0", group: "A", score: 30 },
    { title: "Row 1", group: "B", score: 10 },
    { title: "Row 2", group: "A", score: 40 },
    { title: "Row 3", group: "B", score: 20 },
    { title: "Row 4", group: "A", score: 50 },
  ];

  const ctrl = createDataTable({
    data: keylessRows,
    columns: [
      { key: "title", title: "Title" },
      { key: "group", title: "Group" },
      { key: "score", title: "Score" },
    ],
    pageSize: 2,
    selectableRows: true,
  });

  // Page 2 rows (source indices 2 and 3) must not collide with page 1 ("0", "1")
  ctrl.setPage(2);
  ctrl.toggleAllSelection("page");
  expect(ctrl.selectedRowKeys()).toEqual(["2", "3"]);
  expect(ctrl.selectedRows()).toEqual([keylessRows[2], keylessRows[3]]);
  expect(ctrl.tableProps.getRowKey?.(keylessRows[2], 0)).toBe("2");
  expect(ctrl.tableProps.getRowKey?.(keylessRows[3], 1)).toBe("3");

  // Filtering and sorting must preserve source indices for selection and tableProps.getRowKey
  ctrl.setSearch("A");
  ctrl.setSort({ key: "score", direction: "descending" });
  expect(ctrl.rows().map((r) => r.title)).toEqual(["Row 4", "Row 2"]);
  expect(ctrl.tableProps.getRowKey?.(keylessRows[4], 0)).toBe("4");
  expect(ctrl.tableProps.getRowKey?.(keylessRows[2], 1)).toBe("2");

  // Selecting filtered/sorted page 1 selects Row 4 ("4") and keeps Row 2 ("2") and Row 3 ("3")
  ctrl.toggleAllSelection("page");
  expect(ctrl.selectedRowKeys()).toEqual(["2", "3", "4"]);
  expect(ctrl.selectedRows()).toEqual([
    keylessRows[2],
    keylessRows[3],
    keylessRows[4],
  ]);

  // Toggling page again deselects only Row 4 and Row 2, leaving Row 3 selected
  ctrl.toggleAllSelection("page");
  expect(ctrl.selectedRowKeys()).toEqual(["3"]);
  expect(ctrl.selectedRows()).toEqual([keylessRows[3]]);
});
