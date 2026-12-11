import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ToggleGroup class="self-center" defaultValue="all">
      <ToggleGroupItem value="all" accessibilityLabel="Show all">
        All
      </ToggleGroupItem>
      <ToggleGroupItem value="missed" accessibilityLabel="Show missed">
        Missed
      </ToggleGroupItem>
      <ToggleGroupItem value="archived" accessibilityLabel="Show archived">
        Archived
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
