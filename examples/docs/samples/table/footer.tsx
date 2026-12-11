import { Text } from "nsh";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-neobrutalism";

const invoices = [
  {
    invoice: "INV001",
    paymentStatus: "Paid",
    totalAmount: "$250.00",
    paymentMethod: "Credit Card",
  },
  {
    invoice: "INV002",
    paymentStatus: "Pending",
    totalAmount: "$150.00",
    paymentMethod: "PayPal",
  },
  {
    invoice: "INV003",
    paymentStatus: "Unpaid",
    totalAmount: "$350.00",
    paymentMethod: "Bank Transfer",
  },
  {
    invoice: "INV004",
    paymentStatus: "Paid",
    totalAmount: "$450.00",
    paymentMethod: "Credit Card",
  },
  {
    invoice: "INV005",
    paymentStatus: "Paid",
    totalAmount: "$550.00",
    paymentMethod: "PayPal",
  },
  {
    invoice: "INV006",
    paymentStatus: "Pending",
    totalAmount: "$200.00",
    paymentMethod: "Bank Transfer",
  },
  {
    invoice: "INV007",
    paymentStatus: "Unpaid",
    totalAmount: "$300.00",
    paymentMethod: "Credit Card",
  },
];

const invoiceColumn = "w-[19%] min-w-[84px] max-w-[100px] flex-none";
const statusColumn = "min-w-[80px]";
const methodColumn = "min-w-[88px] flex-[2]";
const amountColumn = "w-[27%] min-w-[96px] flex-none justify-end";

export default function Example() {
  return (
    <Table
      accessibilityLabel="Recent invoices with totals"
      class="min-w-[358px]"
      caption={<TableCaption>A list of your recent invoices.</TableCaption>}
    >
      <TableHeader>
        <TableRow>
          <TableHead class={invoiceColumn}>Invoice</TableHead>
          <TableHead class={statusColumn}>Status</TableHead>
          <TableHead class={methodColumn}>Method</TableHead>
          <TableHead class={amountColumn}>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.slice(0, 3).map((invoice) => (
          <TableRow>
            <TableCell class={invoiceColumn}><Text class="text-sm font-bold text-foreground">{invoice.invoice}</Text></TableCell>
            <TableCell class={statusColumn}>{invoice.paymentStatus}</TableCell>
            <TableCell class={methodColumn}>{invoice.paymentMethod}</TableCell>
            <TableCell class={amountColumn}>{invoice.totalAmount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell class={amountColumn}>$2,500.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
