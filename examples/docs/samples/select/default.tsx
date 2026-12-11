import { Select } from "nsh-neobrutalism";

const options = [
  { value: "apple", title: "Apple" },
  { value: "banana", title: "Banana" },
  { value: "blueberry", title: "Blueberry" },
  { value: "grapes", title: "Grapes" },
  { value: "pineapple", title: "Pineapple" },
];
export default function Example() {
  return <Select class="w-[180px]" items={options.map(option => ({ ...option, group: "Fruits" }))} accessibilityLabel="Fruit" placeholder="Select a fruit" />;
}
