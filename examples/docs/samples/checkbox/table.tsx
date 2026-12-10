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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="w-8">
            <Checkbox checked={selectAll()} onChange={({ checked }) => handleSelectAll(checked)} />
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tableData.map((row) => (
          <TableRow>
            <TableCell>
              <Checkbox
                checked={selectedRows().has(row.id)}
                onChange={({ checked }) =>
                  ((checked) => handleSelectRow(row.id, checked === true))(checked)
                }
              />
            </TableCell>
            <TableCell class="font-bold">{row.name}</TableCell>
            <TableCell>{row.email}</TableCell>
            <TableCell>{row.role}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
