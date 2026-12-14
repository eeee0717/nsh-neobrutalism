import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  createDataTable,
  DataTable,
  DataTableColumnToggle,
  DataTablePagination,
  DataTableSearch,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableRef,
  type DataTableSort,
} from "nsh-neobrutalism/data-table";
import { applyPalette } from "nsh-neobrutalism/theme";

interface InvoiceRow {
  id: string;
  customer: string;
  status: string;
  amount: number;
}

const INVOICES: InvoiceRow[] = [
  { id: "INV-001", customer: "Acme Corp", status: "Paid", amount: 250 },
  { id: "INV-002", customer: "Globex Inc", status: "Pending", amount: 150 },
  { id: "INV-003", customer: "Initech", status: "Overdue", amount: 450 },
];

const COLUMNS: DataTableColumn[] = [
  { key: "id", title: "Invoice", width: 100, sortable: true },
  { key: "customer", title: "Customer", width: 140, grow: 1, sortable: true },
  { key: "status", title: "Status", width: 100 },
  { key: "amount", title: "Amount", width: 100, align: "end", sortable: true },
];

interface MemberRow {
  id: string;
  name: string;
  role: string;
  plan: string;
  score: number;
}

const MEMBERS: MemberRow[] = [
  { id: "U-1", name: "Alice Chen", role: "Admin", plan: "Pro", score: 92 },
  { id: "U-2", name: "Bob Diaz", role: "Editor", plan: "Team", score: 78 },
  { id: "U-3", name: "Cara Patel", role: "Viewer", plan: "Free", score: 65 },
  { id: "U-4", name: "Dan Kim", role: "Admin", plan: "Pro", score: 98 },
  { id: "U-5", name: "Elena Ross", role: "Editor", plan: "Pro", score: 85 },
  { id: "U-6", name: "Frank Wu", role: "Viewer", plan: "Team", score: 71 },
];

const MEMBER_COLUMNS: DataTableColumn[] = [
  { key: "name", title: "Name", width: 150, grow: 1, sortable: true },
  { key: "role", title: "Role", width: 110, sortable: true },
  { key: "plan", title: "Plan", width: 100, sortable: true },
  { key: "score", title: "Score", width: 90, align: "end", sortable: true },
];

function DataTableFixture() {
  const section = signal<"layer1" | "layer2">("layer1");
  const sort = signal<DataTableSort | null>(null);
  const selectedKeys = signal<string[]>(["INV-002"]);
  const activatedRow = signal<string>("none");
  const refLog = signal<string>("none");
  const loading = signal(false);
  const loadMoreCount = signal(0);
  const nativeSelectionLog = signal("none");
  const paletteLabel = signal("green");
  const rtl = signal(false);
  const standalonePage = signal(1);
  let tableRef: DataTableRef | undefined;
  let virtualRef: DataTableRef | undefined;
  let layer2Ref: DataTableRef | undefined;
  const layer2DumpHeaders = signal("");

  const controller = createDataTable<MemberRow>({
    data: MEMBERS,
    columns: MEMBER_COLUMNS,
    pageSize: 2,
    selectableRows: true,
    sortComparators: {
      score: (a, b) => a.score - b.score,
    },
  });

  const sortedInvoices = () => {
    const s = sort();
    if (!s) return INVOICES;
    const copy = [...INVOICES];
    copy.sort((a, b) => {
      const av = a[s.key as keyof InvoiceRow];
      const bv = b[s.key as keyof InvoiceRow];
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return s.direction === "descending" ? -cmp : cmp;
    });
    return copy;
  };

  return (
    <Scroll class="flex-1 bg-background p-6">
      <View class="gap-4 max-w-4xl">
        <View class="flex flex-row items-center gap-2">
          <Button
            testID="dt-tab-layer1"
            size="xs"
            variant={section() === "layer1" ? "default" : "neutral"}
            label="Layer 1"
            onPress={() => section.set("layer1")}
          />
          <Button
            testID="dt-tab-layer2"
            size="xs"
            variant={section() === "layer2" ? "default" : "neutral"}
            label="Layer 2"
            onPress={() => section.set("layer2")}
          />
        </View>

        {() =>
          section() === "layer1" ? (
            <View testID="dt-layer1-section" class="gap-4">
              <View class="flex flex-row flex-wrap items-center gap-3">
                <Text testID="dt-sort-log" class="text-xs font-bold text-foreground">
                  {`Sort: ${sort() ? `${sort()!.key}:${sort()!.direction ?? "ascending"}` : "none"}`}
                </Text>
                <Text testID="dt-selected-keys-log" class="text-xs font-bold text-foreground">
                  {`SelectedKeys: ${selectedKeys().join(",") || "none"}`}
                </Text>
                <Text testID="dt-activated-log" class="text-xs font-bold text-foreground">
                  {`Activated: ${activatedRow()}`}
                </Text>
                <Text testID="dt-ref-log" class="text-xs font-bold text-foreground">
                  {`Ref: ${refLog()}`}
                </Text>
                <Text testID="dt-loadmore-log" class="text-xs font-bold text-foreground">
                  {`LoadMore: ${loadMoreCount()}`}
                </Text>
                <Text testID="dt-native-sel-log" class="text-xs font-bold text-foreground">
                  {`NativeSel: ${nativeSelectionLog()}`}
                </Text>
                <Button
                  testID="dt-dump-btn"
                  size="xs"
                  variant="neutral"
                  label="Dump"
                  onPress={async () => {
                    if (!tableRef) return;
                    const dumped = await tableRef.dump();
                    const vis = await tableRef.visibleRows();
                    refLog.set(`${dumped.headers.join("|")};rows=${dumped.rows.length};vis=${vis.start}-${vis.end}`);
                  }}
                />
                <Button
                  testID="dt-focus-select-btn"
                  size="xs"
                  variant="neutral"
                  label="Focus & Select Row 0"
                  onPress={() => {
                    tableRef?.select({ row: 0 });
                    tableRef?.focus();
                  }}
                />
                <Button
                  testID="dt-toggle-loading-btn"
                  size="xs"
                  variant="neutral"
                  label="Toggle Loading"
                  onPress={() => loading.set(!loading())}
                />
              </View>

              <DataTable<InvoiceRow>
                testID="dt-layer1"
                ref={(r) => {
                  tableRef = r;
                }}
                accessibilityLabel="Invoices grid"
                class="h-44 w-full"
                columns={COLUMNS}
                data={sortedInvoices()}
                sort={sort()}
                onSortChange={({ sort: nextSort }) => sort.set(nextSort)}
                selectedRowKeys={selectedKeys()}
                onSelectedRowKeysChange={(keys) => selectedKeys.set(keys)}
                getRowKey={(row) => row.id}
                loading={loading()}
                loadingView={
                  <View testID="dt-loading-view" class="bg-primary px-3 py-1.5 rounded-(--radius) border-2 border-border">
                    <Text class="text-xs font-bold text-primary-foreground">Loading rows...</Text>
                  </View>
                }
                renderCell={(cell) => {
                  if (cell.key === "status") {
                    return (
                      <Text testID={`dt-custom-status-${cell.row}`} class="text-xs font-bold text-foreground">
                        {`[${cell.text}]`}
                      </Text>
                    );
                  }
                  if (cell.key === "amount") {
                    return (
                      <View class="w-full flex flex-row justify-end">
                        <Text class="text-sm text-foreground">{cell.text}</Text>
                      </View>
                    );
                  }
                  return <Text class="text-sm text-foreground">{cell.text}</Text>;
                }}
                onRowActivate={({ row }) => {
                  const target = sortedInvoices()[row];
                  activatedRow.set(target ? target.id : "none");
                }}
                onSelectionChange={({ selection }) => {
                  nativeSelectionLog.set(
                    selection ? `row=${selection.row ?? "null"},col=${selection.column ?? "null"}` : "none",
                  );
                }}
              />

              <DataTable<InvoiceRow>
                testID="dt-selectable-default"
                accessibilityLabel="Selectable default cells grid"
                class="h-40 w-full"
                columns={[
                  { key: "id", title: "DefaultID", width: 100 },
                  { key: "customer", title: "DefaultCustomer", width: 140, grow: 1 },
                ]}
                data={INVOICES}
                selectableRows
              />

              <DataTable
                testID="dt-empty"
                accessibilityLabel="Empty grid"
                class="h-32 w-full"
                columns={COLUMNS}
                data={[]}
                empty={
                  <Text testID="dt-empty-slot" class="text-sm font-bold text-foreground">
                    No invoices found.
                  </Text>
                }
              />

              <Button
                testID="dt-virtual-scroll-btn"
                size="xs"
                variant="neutral"
                label="Scroll Virtual Bottom"
                onPress={() => {
                  virtualRef?.scrollToRow(46);
                }}
              />
              <DataTable
                testID="dt-virtual"
                ref={(r) => {
                  virtualRef = r;
                }}
                accessibilityLabel="Virtual grid"
                class="h-36 w-full"
                columns={[
                  { key: "id", title: "Row ID", width: 120 },
                  { key: "label", title: "Label", width: 200, grow: 1 },
                ]}
                data={[
                  { id: "R-10", label: "Virtual Row 10" },
                  { id: "R-11", label: "Virtual Row 11" },
                ]}
                dataStart={10}
                rowCount={50}
                hasMore={true}
                loadMoreThreshold={5}
                onLoadMore={() => loadMoreCount.set(loadMoreCount() + 1)}
              />
            </View>
          ) : (
            /* Layer 2: createDataTable() + Toolbar + Search + ColumnToggle + Pagination */
            <View
              testID="dt-layer2-section"
              class="gap-3"
              style={{ direction: rtl() ? "rtl" : "ltr" }}
            >
              <View class="flex flex-row flex-wrap items-center gap-3">
                <Text testID="dt-palette-log" class="text-xs font-bold text-foreground">
                  {`Palette: ${paletteLabel()}`}
                </Text>
                <Text testID="dt-rtl-log" class="text-xs font-bold text-foreground">
                  {`RTL: ${rtl() ? "On" : "Off"}`}
                </Text>
                <Text testID="dt-l2-dump-log" class="text-xs font-bold text-foreground">
                  {`L2Headers: ${layer2DumpHeaders()}`}
                </Text>
                <Button
                  testID="dt-palette-emerald"
                  size="xs"
                  variant="neutral"
                  label="Palette Emerald"
                  onPress={() => {
                    applyPalette("emerald");
                    paletteLabel.set("emerald");
                  }}
                />
                <Button
                  testID="dt-toggle-rtl"
                  size="xs"
                  variant="neutral"
                  label="Toggle RTL"
                  onPress={() => rtl.set(!rtl())}
                />
                <Button
                  testID="dt-l2-dump-btn"
                  size="xs"
                  variant="neutral"
                  label="Dump L2"
                  onPress={async () => {
                    if (!layer2Ref) return;
                    const dumped = await layer2Ref.dump();
                    layer2DumpHeaders.set(dumped.headers.filter(Boolean).join("|"));
                  }}
                />
                <Button
                  testID="dt-l2-clear-sel-btn"
                  size="xs"
                  variant="neutral"
                  label="Clear Selection"
                  onPress={() => controller.clearSelection()}
                />
              </View>

              <DataTableToolbar testID="dt-l2-toolbar">
                <DataTableSearch
                  testID="dt-l2-search"
                  containerTestID="dt-l2-search-box"
                  clearTestID="dt-l2-search-clear"
                  table={controller}
                  placeholder="Search members..."
                  accessibilityLabel="Search members"
                />
                <DataTableColumnToggle
                  testID="dt-l2-col-toggle"
                  table={controller}
                  label="Columns"
                />
              </DataTableToolbar>

              <DataTable<MemberRow>
                testID="dt-layer2"
                ref={(r) => {
                  layer2Ref = r;
                }}
                accessibilityLabel="Team directory grid"
                class="h-44 w-full"
                {...controller.tableProps}
              />

              <DataTablePagination
                testID="dt-l2-pagination"
                summaryTestID="dt-l2-summary"
                previousTestID="dt-l2-prev"
                nextTestID="dt-l2-next"
                table={controller}
              />

              <DataTablePagination
                testID="dt-standalone-pagination"
                summaryTestID="dt-standalone-summary"
                previousTestID="dt-standalone-prev"
                nextTestID="dt-standalone-next"
                page={standalonePage()}
                pageCount={3}
                totalRows={15}
                onPageChange={(next) => standalonePage.set(next)}
              />
            </View>
          )
        }
      </View>
    </Scroll>
  );
}

applyPalette();
mount(DataTableFixture);
