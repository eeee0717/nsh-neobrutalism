import { signal } from "nsh";
import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-neobrutalism";

const tableData = [
  {
    id: "1",
    name: "Sarah Chen",
    email: "sarah.chen@example.com",
    role: "Admin",
  },
  {
    id: "2",
    name: "Marcus Rodriguez",
    email: "marcus.rodriguez@example.com",
    role: "User",
  },
  {
    id: "3",
    name: "Priya Patel",
    email: "priya.patel@example.com",
    role: "User",
  },
  {
    id: "4",
    name: "David Kim",
    email: "david.kim@example.com",
    role: "Editor",
  },
];

export default function Example() {
  const selectedRows = signal<Set<string>>(new Set(["1"]));

  const selectAll = () => selectedRows().size === tableData.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      selectedRows.set(new Set(tableData.map((row) => row.id)));
    } else {
      selectedRows.set(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedRows());
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    selectedRows.set(newSelected);
  };

  return (
      <Table class="min-w-[504px]" containerTestID="checkbox-table-scroll">
        <TableHeader>
          <TableRow>
            <TableHead class="h-12 w-[33px] flex-none pe-0">
              <Checkbox accessibilityLabel="Select all rows" checked={selectAll()} onChange={({ checked }) => handleSelectAll(checked)} />
            </TableHead>
            <TableHead class="w-[144px] flex-none">Name</TableHead>
            <TableHead class="min-w-[245px]">Email</TableHead>
            <TableHead class="w-[78px] flex-none">Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tableData.map((row) => (
            <TableRow
              accessibilityState={{ selected: selectedRows().has(row.id) }}
              class={selectedRows().has(row.id) ? "bg-primary" : undefined}
            >
              <TableCell class="w-[33px] flex-none py-4 pe-0">
                <Checkbox
                  accessibilityLabel={`Select ${row.email}`}
                  checked={selectedRows().has(row.id)}
                  onChange={({ checked }) => handleSelectRow(row.id, checked)}
                />
              </TableCell>
              <TableCell class="w-[144px] flex-none py-4 font-bold">{row.name}</TableCell>
              <TableCell class="min-w-[245px] py-4">{row.email}</TableCell>
              <TableCell class="w-[78px] flex-none py-4">{row.role}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  );
}
