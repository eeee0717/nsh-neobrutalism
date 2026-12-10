import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-neobrutalism";

const INVOICES = [
  { invoice: "INV-001", status: "Paid", method: "Credit Card", amount: "$250.00" },
  { invoice: "INV-002", status: "Pending", method: "PayPal", amount: "$150.00" },
  { invoice: "INV-003", status: "Unpaid", method: "Bank Transfer", amount: "$350.00" },
  { invoice: "INV-004", status: "Paid", method: "Credit Card", amount: "$450.00" },
];

/** Isolated showcase demo for `Table` covering invoice table styling, row selection, and horizontal scroll overflow. */
export function TableDemo() {
  const selectedId = signal("INV-002");

  return (
    <View testID="demo-table" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Invoices Table</CardTitle>
          <CardDescription>
            Structured table with primary-tinted header/footer, 2px borders, 4px shadow, and 6px scroll clearance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-2">
            <Text class="text-xs font-bold text-foreground">
              {`Highlighted: ${selectedId()}`}
            </Text>
            {INVOICES.map((row) => (
              <Button
                size="xs"
                variant={selectedId() === row.invoice ? "default" : "neutral"}
                label={row.invoice}
                onPress={() => selectedId.set(row.invoice)}
              />
            ))}
          </View>

          <Table accessibilityLabel="Recent invoices">
            <TableHeader>
              <TableRow>
                <TableHead class="w-28 flex-none">Invoice</TableHead>
                <TableHead class="flex-1">Status</TableHead>
                <TableHead class="flex-1">Method</TableHead>
                <TableHead class="w-24 flex-none justify-end">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INVOICES.map((row) => (
                <TableRow
                  accessibilityState={{ selected: selectedId() === row.invoice }}
                >
                  <TableCell class="w-28 flex-none">
                    <Text class="text-sm font-bold text-foreground">{row.invoice}</Text>
                  </TableCell>
                  <TableCell class="flex-1">
                    <Badge variant={row.status === "Paid" ? "default" : "neutral"}>
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell class="flex-1">{row.method}</TableCell>
                  <TableCell class="w-24 flex-none justify-end">{row.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell class="flex-1">Total</TableCell>
                <TableCell class="w-24 flex-none justify-end">$1,200.00</TableCell>
              </TableRow>
            </TableFooter>
            <TableCaption>A list of your recent invoices.</TableCaption>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Horizontal Overflow Wrapper</CardTitle>
          <CardDescription>
            Wide fixed-width columns scroll horizontally inside Table without clipping 4px shadows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="w-full max-w-md">
            <Table accessibilityLabel="Service metrics">
              <TableHeader>
                <TableRow>
                  <TableHead class="w-36 flex-none">Service</TableHead>
                  <TableHead class="w-36 flex-none">Region</TableHead>
                  <TableHead class="w-36 flex-none">P95 Latency</TableHead>
                  <TableHead class="w-36 flex-none">Uptime</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell class="w-36 flex-none">API Gateway</TableCell>
                  <TableCell class="w-36 flex-none">us-east-1</TableCell>
                  <TableCell class="w-36 flex-none">18 ms</TableCell>
                  <TableCell class="w-36 flex-none">99.98%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell class="w-36 flex-none">Auth Worker</TableCell>
                  <TableCell class="w-36 flex-none">eu-west-1</TableCell>
                  <TableCell class="w-36 flex-none">24 ms</TableCell>
                  <TableCell class="w-36 flex-none">99.95%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
