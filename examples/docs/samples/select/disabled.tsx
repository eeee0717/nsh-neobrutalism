import { Select } from "nsh-neobrutalism";

const options = [
  { value: "apple", title: "Apple" },
  { value: "banana", title: "Banana" },
  { value: "blueberry", title: "Blueberry" },
  { value: "grapes", title: "Grapes", disabled: true },
  { value: "pineapple", title: "Pineapple" },
];
export default function Example() {
  return <Select class="w-[180px]" items={options} accessibilityLabel="Fruit" placeholder="Disabled" disabled />;
}
