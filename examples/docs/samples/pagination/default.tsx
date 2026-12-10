import { signal } from "nsh";
import { Pagination } from "nsh-neobrutalism";

export default function Example() {
  const page = signal(2);
  return (
    <Pagination
      page={page()}
      totalPages={10}
      visiblePages={3}
      onChange={({ page: next }) => page.set(next)}
      accessibilityLabel="Pages"
    />
  );
}
