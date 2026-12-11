import { Slider } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Slider
      defaultValue={33}
      max={100}
      step={1}
      class="px-0 py-0"
      trackClass="h-5"
      accessibilityLabel="Value"
    />
  );
}
