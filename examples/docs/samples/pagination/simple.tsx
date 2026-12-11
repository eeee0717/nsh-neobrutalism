import { signal } from "nsh";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "nsh-neobrutalism";

export default function Example() {
  const page = signal(2);
  return (
    <Pagination>
      <PaginationContent>
        {[1, 2, 3, 4, 5].map((number) => (
          <PaginationItem>
            <PaginationLink isActive={page() === number} onPress={() => page.set(number)}>
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  );
}
