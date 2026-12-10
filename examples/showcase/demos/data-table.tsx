import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  createDataTable,
  DataTable,
  DataTableColumnToggle,
  DataTablePagination,
  DataTableSearch,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableRef,
} from "nsh-neobrutalism";

interface PaymentRow {
  id: string;
  customer: string;
  email: string;
  status: "Paid" | "Processing" | "Failed";
  amount: number;
}

const PAYMENTS: PaymentRow[] = [
  { id: "PAY-101", customer: "Acme Corp", email: "billing@acme.io", status: "Paid", amount: 316 },
  { id: "PAY-102", customer: "Globex Inc", email: "ap@globex.com", status: "Processing", amount: 242 },
  { id: "PAY-103", customer: "Initech", email: "finance@initech.dev", status: "Paid", amount: 837 },
  { id: "PAY-104", customer: "Umbrella Co", email: "ops@umbrella.org", status: "Failed", amount: 125 },
  { id: "PAY-105", customer: "Stark Labs", email: "pay@stark.ai", status: "Paid", amount: 980 },
  { id: "PAY-106", customer: "Wayne Ent", email: "treasury@wayne.co", status: "Processing", amount: 450 },
  { id: "PAY-107", customer: "Hooli", email: "accounts@hooli.xyz", status: "Paid", amount: 615 },
];

const PAYMENT_COLUMNS: DataTableColumn[] = [
  { key: "id", title: "Invoice", width: 96, sortable: true },
  { key: "customer", title: "Customer", width: 130, grow: 1, sortable: true },
  { key: "email", title: "Email", width: 170 },
  { key: "status", title: "Status", width: 112, sortable: true },
  { key: "amount", title: "Amount", width: 96, align: "end", sortable: true },
];

const VIRTUAL_COLUMNS: DataTableColumn[] = [
  { key: "row", title: "Row", width: 88 },
  { key: "service", title: "Service", width: 170, grow: 1 },
  { key: "region", title: "Region", width: 120 },
  { key: "latency", title: "P95", width: 96, align: "end" },
];

const VIRTUAL_ROWS = Array.from({ length: 40 }, (_, i) => ({
  id: `ROW-${i + 1}`,
  row: `#${i + 1}`,
  service: `worker-${(i % 6) + 1}.internal`,
  region: i % 2 === 0 ? "us-east-1" : "eu-west-1",
  latency: `${12 + (i % 19)} ms`,
}));

/** Isolated showcase demo for `DataTable` covering Layer 2 client-side chrome and Layer 1 virtualized grid. */
export function DataTableDemo() {
  const table = createDataTable<PaymentRow>({
    data: PAYMENTS,
    columns: PAYMENT_COLUMNS,
    pageSize: 4,
    selectableRows: true,
    sortComparators: {
      amount: (a, b) => a.amount - b.amount,
    },
  });

  const activatedLabel = signal("None");
  let virtualRef: DataTableRef | undefined;

  return (
    <View testID="demo-data-table" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Composable DataTable (Layer 2)</CardTitle>
          <CardDescription>
            Opt-in createDataTable() signal controller with live search, column visibility toggle, multi-row checkboxes, sorting, and bounded pagination.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <DataTableToolbar>
            <DataTableSearch
              table={table}
              placeholder="Search invoices..."
              accessibilityLabel="Search invoices"
            />
            <View class="flex flex-row items-center gap-2">
              {() =>
                table.selectedRowKeys().length > 0 ? (
                  <Button
                    size="sm"
                    variant="neutral"
                    label="Clear Selection"
                    onPress={() => table.clearSelection()}
                  />
                ) : null
              }
              <DataTableColumnToggle table={table} />
            </View>
          </DataTableToolbar>

          <DataTable<PaymentRow>
            accessibilityLabel="Payments data table"
            class="h-56 w-full"
            {...table.tableProps}
            renderCell={(cell) => {
              if (cell.key === "status") {
                const variant = cell.text === "Paid" ? "default" : "neutral";
                return (
                  <Badge variant={variant} class="text-xs">
                    {cell.text}
                  </Badge>
                );
              }
              if (cell.key === "amount") {
                return (
                  <View class="w-full flex flex-row justify-end">
                    <Text class="text-sm font-bold text-foreground">
                      {`$${cell.text}.00`}
                    </Text>
                  </View>
                );
              }
              return <Text class="text-sm text-foreground truncate">{cell.text}</Text>;
            }}
            empty={
              <Text class="text-sm font-medium text-foreground">
                No matching invoices found.
              </Text>
            }
          />

          <DataTablePagination table={table} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Virtualized Core DataTable (Layer 1)</CardTitle>
          <CardDescription>
            Direct nsh/base DataTable wrapper preserving native virtualization, DataTableRef imperative methods, and keyboard row activation.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-3">
          <View class="flex flex-row flex-wrap items-center gap-2">
            <Button
              size="xs"
              variant="neutral"
              label="Scroll to #25"
              onPress={() => virtualRef?.scrollToRow(24, true)}
            />
            <Button
              size="xs"
              variant="neutral"
              label="Select #1"
              onPress={() => {
                virtualRef?.select({ row: 0 });
                virtualRef?.focus();
              }}
            />
            <Text class="text-xs font-bold text-foreground">
              {`Activated: ${activatedLabel()}`}
            </Text>
          </View>

          <DataTable
            ref={(r) => {
              virtualRef = r;
            }}
            accessibilityLabel="Service nodes grid"
            class="h-52 w-full"
            columns={VIRTUAL_COLUMNS}
            data={VIRTUAL_ROWS}
            rowCount={VIRTUAL_ROWS.length}
            onRowActivate={({ row }) => {
              const target = VIRTUAL_ROWS[row];
              activatedLabel.set(target ? `${target.row} (${target.service})` : "None");
            }}
          />
        </CardContent>
      </Card>
    </View>
  );
}
