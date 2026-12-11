import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronDown } from "nsh-icon-lucide";
import {
  Label,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  Select,
} from "nsh-neobrutalism";

const sizes = [
  { value: "10", title: "10" },
  { value: "25", title: "25" },
  { value: "50", title: "50" },
  { value: "100", title: "100" },
];
export default function Example() {
  const page = signal(2);
  const rowsPerPage = signal("25");
  return (
    <View class="w-full max-w-[394px] flex-row items-center gap-4">
      <View class="min-w-0 flex-1 flex-row items-center gap-2">
        <Label class="min-w-0 flex-1 leading-snug">Rows per page</Label>
        <Select
          class="w-[69px] shrink-0 min-[480px]:w-20"
          items={sizes}
          value={rowsPerPage()}
          onChange={({ value }) => rowsPerPage.set(value ?? "25")}
          accessibilityLabel="Rows per page"
          align="start"
          trigger={
            <View class="flex-row items-center justify-between gap-1.5 h-10 w-full rounded-(--radius) border-2 border-border bg-primary px-2 text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-[480px]:px-3">
              <Text class="whitespace-nowrap text-sm font-medium">{rowsPerPage()}</Text>
              <Icon icon={ChevronDown} size={16} />
            </View>
          }
        />
      </View>
      <Pagination class="shrink-0">
        <PaginationContent class="flex-nowrap">
          <PaginationItem>
            <PaginationPrevious
              accessibilityLabel="Previous page"
              disabled={page() === 1}
              onPress={() => page.set(page() - 1)}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              accessibilityLabel="Next page"
              disabled={page() === 10}
              onPress={() => page.set(page() + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </View>
  );
}
