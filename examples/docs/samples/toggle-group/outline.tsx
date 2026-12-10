import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ToggleGroup variant="outline" defaultValue="all">
      <ToggleGroupItem value="all" accessibilityLabel="Toggle all">
        All
      </ToggleGroupItem>
      <ToggleGroupItem value="missed" accessibilityLabel="Toggle missed">
        Missed
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
