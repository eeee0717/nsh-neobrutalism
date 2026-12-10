import { Slider } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Slider
      defaultValue={33}
      max={100}
      step={1}
      class="w-full max-w-sm"
      accessibilityLabel="Value"
    />
  );
}
