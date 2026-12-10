import { View, signal } from "nsh";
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
  const page = signal(1);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Label>Rows per page</Label>
      <Select items={sizes} defaultValue="25" />
      <Pagination page={page()} totalPages={10}>
        <PaginationContent>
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
