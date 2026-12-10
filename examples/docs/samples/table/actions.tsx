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

export default function Example() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Price</TableHead>
          <TableHead class="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow>
            <TableCell class="font-bold">{product.name}</TableCell>
            <TableCell>{product.price}</TableCell>
            <TableCell class="text-right">
              <DropdownMenu
                trigger={
                  <Button
                    variant="noShadow"
                    size="icon"
                    class="size-8 bg-secondary text-foreground"
                  >
                    <Icon icon={MoreHorizontal} size={16} />
                    <Text>Open menu</Text>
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
