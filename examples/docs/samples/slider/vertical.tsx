import { Slider } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Slider
      axis="vertical"
      defaultValue={25}
      max={100}
      step={1}
      class="h-40"
      accessibilityLabel="Value"
    />
  );
}
