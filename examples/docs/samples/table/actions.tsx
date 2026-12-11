import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { MoreHorizontal } from "nsh-icon-lucide";
import {
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-neobrutalism";

const products = [
  { name: "Wireless Mouse", price: "$29.99" },
  { name: "Mechanical Keyboard", price: "$129.99" },
  { name: "USB-C Hub", price: "$49.99" },
];

const productColumn = "flex-[2] min-w-[136px]";
const priceColumn = "min-w-[84px]";
const actionsColumn = "w-[23%] min-w-[84px] flex-none justify-end";

export default function Example() {
  return (
    <Table accessibilityLabel="Products" class="min-w-[310px]">
      <TableHeader>
        <TableRow>
          <TableHead class={productColumn}>Product</TableHead>
          <TableHead class={priceColumn}>Price</TableHead>
          <TableHead class={actionsColumn}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow>
            <TableCell class={productColumn}><Text class="text-sm font-bold text-foreground">{product.name}</Text></TableCell>
            <TableCell class={priceColumn}>{product.price}</TableCell>
            <TableCell class={actionsColumn}>
              <DropdownMenu
                align="end"
                trigger={
                  <Button
                    variant="noShadow"
                    size="icon"
                    class="size-8 p-0 bg-secondary text-foreground"
                    accessibilityLabel="Open menu"
                  >
                    <Icon icon={MoreHorizontal} size={16} />
                  </Button>
                }
              >
                <DropdownMenuItem>Edit</DropdownMenuItem>

                <DropdownMenuItem>Duplicate</DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem>Delete</DropdownMenuItem>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
