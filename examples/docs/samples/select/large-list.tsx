import { Select } from "nsh-neobrutalism";
const items = Array.from({ length: 100 }, (_, index) => ({
  value: `item-${index}`,
  title: `Item ${index}`,
}));
export default function Example() {
  return (
    <Select
      class="w-[180px]"
      items={items}
      placeholder="Large List"
      accessibilityLabel="Large List"
    />
  );
}
