import { signal, View, windowSize } from "nsh";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "nsh-neobrutalism";

export default function Example() {
  const page = signal(2);
  const totalPages = 10;
  const wide = () => windowSize().width >= 480;
  const firstPage = () => Math.max(1, Math.min(page() - 1, totalPages - (wide() ? 2 : 1)));

  return (
    <Pagination accessibilityLabel="Pages">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious disabled={page() === 1} onPress={() => page.set(page() - 1)} />
        </PaginationItem>
        {[0, 1].map((offset) => (
          <PaginationItem>
            <PaginationLink
              isActive={page() === firstPage() + offset}
              onPress={() => page.set(firstPage() + offset)}
            >
              {firstPage() + offset}
            </PaginationLink>
          </PaginationItem>
        ))}
        {() => wide() ? (
          <View class="flex-row items-center">
            <PaginationItem>
              <PaginationLink
                isActive={page() === firstPage() + 2}
                onPress={() => page.set(firstPage() + 2)}
              >
                {firstPage() + 2}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          </View>
        ) : null}
        <PaginationItem>
          <PaginationNext disabled={page() === totalPages} onPress={() => page.set(page() + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
