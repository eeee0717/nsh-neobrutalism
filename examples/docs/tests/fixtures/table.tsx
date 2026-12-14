import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-neobrutalism/table";
import { applyPalette } from "nsh-neobrutalism/theme";

const INVOICES = [
  { id: "INV-001", status: "Paid", method: "Credit Card", amount: "$250.00" },
  { id: "INV-002", status: "Pending", method: "PayPal", amount: "$150.00" },
  { id: "INV-003", status: "Unpaid", method: "Bank Transfer", amount: "$350.00" },
];

function TableFixture() {
  const paletteLabel = signal("green");
  const selectedInvoice = signal("INV-002");

  return (
    <Scroll class="flex-1 bg-background p-6">
      <View class="gap-6 max-w-2xl">
        <View class="flex flex-row flex-wrap items-center gap-4">
          <Text testID="table-selected-log" class="text-xs font-bold text-foreground">
            {`Selected: ${selectedInvoice()}`}
          </Text>
          <Text testID="table-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Button
            testID="table-palette-emerald"
            size="sm"
            variant="neutral"
            label="Switch Emerald"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
          <Button
            testID="table-select-inv1"
            size="sm"
            label="Select INV-001"
            onPress={() => selectedInvoice.set("INV-001")}
          />
        </View>

        {/* 1. Standard invoice table with header, body, selected row, footer, and caption */}
        <Table
          testID="table-basic"
          containerTestID="table-basic-scroll"
          accessibilityLabel="Recent invoices"
          caption={
            <TableCaption testID="table-basic-caption">
              A list of your recent invoices.
            </TableCaption>
          }
        >
          <TableHeader testID="table-basic-header">
            <TableRow testID="table-head-row">
              <TableHead testID="table-head-invoice" class="w-28 flex-none">
                Invoice
              </TableHead>
              <TableHead testID="table-head-status" class="flex-1">
                Status
              </TableHead>
              <TableHead testID="table-head-method" class="flex-1">
                Method
              </TableHead>
              <TableHead testID="table-head-amount" class="w-28 flex-none justify-end">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INVOICES.map((inv) => (
              <TableRow
                testID={`table-row-${inv.id}`}
                accessibilityState={{ selected: selectedInvoice() === inv.id }}
              >
                <TableCell class="w-28 flex-none">
                  <Text class="text-sm font-bold text-foreground">{inv.id}</Text>
                </TableCell>
                <TableCell class="flex-1">{inv.status}</TableCell>
                <TableCell class="flex-1">{inv.method}</TableCell>
                <TableCell class="w-28 flex-none justify-end">{inv.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter testID="table-basic-footer">
            <TableRow>
              <TableCell class="flex-1">Total</TableCell>
              <TableCell class="w-28 flex-none justify-end">$750.00</TableCell>
            </TableRow>
          </TableFooter>
        </Table>

        {/* 2. Narrow viewport container testing horizontal Scroll overflow & shadow clearance */}
        <View testID="table-narrow-box" class="w-[386px]">
          <Table
            testID="table-wide"
            containerTestID="table-wide-scroll"
            accessibilityLabel="Wide metrics table"
          >
            <TableHeader>
              <TableRow>
                <TableHead class="w-32 flex-none">Service</TableHead>
                <TableHead class="w-32 flex-none">Region</TableHead>
                <TableHead class="w-32 flex-none">Latency</TableHead>
                <TableHead testID="table-wide-col-uptime" class="w-32 flex-none">
                  Uptime
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell class="w-32 flex-none">Gateway</TableCell>
                <TableCell class="w-32 flex-none">us-east-1</TableCell>
                <TableCell class="w-32 flex-none">14ms</TableCell>
                <TableCell testID="table-wide-cell-uptime" class="w-32 flex-none">
                  99.98%
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </View>

        {/* 3. Empty TableBody leaves TableHeader bottom border intact */}
        <Table
          testID="table-empty"
          containerTestID="table-empty-scroll"
          accessibilityLabel="Empty invoices table"
        >
          <TableHeader testID="table-empty-header">
            <TableRow>
              <TableHead class="w-28 flex-none">ID</TableHead>
              <TableHead class="flex-1">Customer</TableHead>
              <TableHead class="w-28 flex-none justify-end">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody testID="table-empty-body" />
        </Table>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(TableFixture);
