import { Clipboard, Scroll, Text, View } from "nsh";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowUpDown, Check, ChevronDown, Ellipsis } from "nsh-icon-lucide";
import {
  Button,
  Checkbox,
  createDataTable,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  Input,
} from "nsh-neobrutalism";

const payments = [
  { id: "m5gr84i9", email: "ken99@yahoo.com", status: "Success", amount: 316 },
  { id: "3u1reuv4", email: "Abe45@gmail.com", status: "Success", amount: 242 },
  { id: "derv1ws0", email: "Monserrat44@gmail.com", status: "Processing", amount: 837 },
  { id: "5kma53ae", email: "Silas22@gmail.com", status: "Success", amount: 874 },
  { id: "bhqecj4p", email: "carmella@hotmail.com", status: "Failed", amount: 721 },
];

const columns = [
  { key: "status", title: "Status", width: 112 },
  { key: "email", title: "Email", width: 210, sortable: true },
  { key: "amount", title: "Amount", width: 94 },
] as const;

const fontFamily = "DM Sans, DM Sans 9pt, sans-serif";
const bodyText = { fontFamily, fontSize: 14, fontWeight: 500, lineHeight: 20 };
const headingText = { ...bodyText, fontWeight: 700 };
const neutralButton = "bg-secondary text-foreground";
const popupClass = "min-w-32 bg-[#deeffe] text-foreground p-1 gap-0 shadow-none";
const itemClass = "px-2 hover:bg-[#009fff] focus:bg-[#009fff]";
const checkboxClass = "size-5 rounded-none bg-transparent text-foreground checked:bg-secondary indeterminate:bg-secondary";
const formatAmount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Example() {
  const table = createDataTable({
    data: payments,
    columns,
    selectableRows: true,
    pageSize: 10,
    searchKeys: ["email"],
  });
  const visibleColumns = () => columns.filter(column => table.isColumnVisible(column.key));
  const headingCell = (column: (typeof columns)[number]) => ({
    width: column.width,
    flexGrow: column.key === "email" || !table.isColumnVisible("email") ? 1 : 0,
  });
  const pageSelectionCount = () => table.rows().filter(payment => table.selectedRowKeys().includes(payment.id)).length;
  const allSelected = () => table.rows().length > 0 && pageSelectionCount() === table.rows().length;
  const filteredSelectionCount = () => table.filteredRows().filter(payment => table.selectedRowKeys().includes(payment.id)).length;

  return (
    <View class="w-full">
      <View class="flex-row items-center justify-between gap-3 py-4">
        <Input
          class="flex-1 min-w-0 max-w-sm"
          style={bodyText}
          placeholder="Filter emails..."
          accessibilityLabel="Filter emails"
          value={table.search()}
          onChange={({ value }) => table.setSearch(value)}
        />
        <DropdownMenu
          align="end"
          offset={4}
          popupClass={popupClass}
          trigger={
            <Button variant="noShadow" class={neutralButton}>
              <Text style={bodyText}>Columns</Text>
              <Icon icon={ChevronDown} size={16} />
            </Button>
          }
        >
          {columns.map(column => (
            <DropdownMenuCheckboxItem
              class={itemClass}
              closeOnSelect={false}
              checked={table.isColumnVisible(column.key)}
              onCheckedChange={visible => table.setColumnVisibility(column.key, visible)}
            >
              <Text style={bodyText}>{column.title}</Text>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenu>
      </View>

      <Scroll horizontal testID="payments-scroll" class="w-full" contentClass="min-w-full">
        <Table
          accessibilityLabel="Payments"
          class="w-full min-w-[512px] border-2 border-border bg-[#deeffe]"
        >
          <TableHeader>
            <TableRow class="h-12 flex-row items-center border-b-2 border-border">
              <TableHead class="w-[34px] pl-[14px]">
                <Checkbox
                  accessibilityLabel="Select all"
                  checked={allSelected()}
                  indeterminate={pageSelectionCount() > 0 && !allSelected()}
                  onChange={() => table.toggleAllSelection()}
                  indicatorClass={checkboxClass}
                  indeterminateIcon={<Icon icon={Check} size={16} />}
                  checkIcon={<Icon icon={Check} size={16} />}
                />
              </TableHead>
              <Each of={visibleColumns()} key={column => column.key}>
                {column => (
                  <TableHead
                    class={column().key === "amount" ? "items-end pr-4" : "items-start pl-4"}
                    style={headingCell(column())}
                  >
                    {column().key === "email" ? (
                      <Button
                        variant="noShadow"
                        size="sm"
                        class={neutralButton}
                        accessibilityLabel="Email"
                        onPress={() => table.setSort({
                          key: "email",
                          direction: table.sort()?.direction === "ascending" ? "descending" : "ascending",
                        })}
                      >
                        <Text style={bodyText}>Email</Text>
                        <Icon icon={ArrowUpDown} size={16} />
                      </Button>
                    ) : <Text style={headingText}>{column().title}</Text>}
                  </TableHead>
                )}
              </Each>
              <TableHead class="w-[68px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {() => table.rows().length === 0 ? (
              <TableRow class="h-24 items-center justify-center">
                <TableCell><Text style={bodyText}>No results.</Text></TableCell>
              </TableRow>
            ) : (
              <Each of={table.rows()} key={payment => payment.id}>
                {(payment, index) => (
                  <TableRow class={[
                    "flex-row items-center",
                    index() === table.rows().length - 1 ? "h-12" : "h-[50px] border-b-2 border-border",
                    table.selectedRowKeys().includes(payment().id) ? "bg-[#009fff]" : "bg-[#deeffe]",
                  ].join(" ")}>
                    <TableCell class="w-[34px] pl-[14px]">
                      <Checkbox
                        accessibilityLabel="Select row"
                        checked={table.selectedRowKeys().includes(payment().id)}
                        onChange={() => table.toggleRowSelection(payment().id)}
                        indicatorClass={checkboxClass}
                        checkIcon={<Icon icon={Check} size={16} />}
                      />
                    </TableCell>
                    <Each of={visibleColumns()} key={column => column.key}>
                      {column => (
                        <TableCell
                          class={column().key === "amount" ? "items-end pr-4" : "items-start px-4"}
                          style={headingCell(column())}
                        >
                          <Text class="truncate" style={bodyText}>
                            {column().key === "amount"
                              ? formatAmount.format(payment().amount)
                              : column().key === "email" ? payment().email.toLowerCase() : payment().status}
                          </Text>
                        </TableCell>
                      )}
                    </Each>
                    <TableCell class="w-[68px] pl-4">
                      <DropdownMenu
                        align="end"
                        offset={4}
                        popupClass={popupClass}
                        trigger={
                          <Button
                            variant="noShadow"
                            size="icon-xs"
                            class={`${neutralButton} p-0`}
                            accessibilityLabel="Open menu"
                          >
                            <Icon icon={Ellipsis} size={16} />
                          </Button>
                        }
                      >
                        <DropdownMenuLabel class="px-2"><Text style={headingText}>Actions</Text></DropdownMenuLabel>
                        <DropdownMenuItem class={itemClass} onSelect={() => Clipboard.writeText(payment().id)}>
                          <Text style={bodyText}>Copy payment ID</Text>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem class={itemClass}><Text style={bodyText}>View customer</Text></DropdownMenuItem>
                        <DropdownMenuItem class={itemClass}><Text style={bodyText}>View payment details</Text></DropdownMenuItem>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )}
              </Each>
            )}
          </TableBody>
        </Table>
      </Scroll>

      <View class="flex-row items-center justify-end gap-2 py-4">
        <Text class="flex-1" style={bodyText}>
          {`${filteredSelectionCount()} of ${table.totalRows()} row(s) selected.`}
        </Text>
        <Button variant="noShadow" size="sm" class={neutralButton} disabled={!table.canPreviousPage()} onPress={table.previousPage}>
          <Text style={bodyText}>Previous</Text>
        </Button>
        <Button variant="noShadow" size="sm" class={neutralButton} disabled={!table.canNextPage()} onPress={table.nextPage}>
          <Text style={bodyText}>Next</Text>
        </Button>
      </View>
    </View>
  );
}
