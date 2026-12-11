import { View } from "nsh";
import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex flex-col gap-4">
      <ToggleGroup size="sm" defaultValue="top" variant="outline">
        <ToggleGroupItem value="top" accessibilityLabel="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" accessibilityLabel="Toggle bottom">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" accessibilityLabel="Toggle left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" accessibilityLabel="Toggle right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup defaultValue="top" variant="outline">
        <ToggleGroupItem value="top" accessibilityLabel="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" accessibilityLabel="Toggle bottom">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" accessibilityLabel="Toggle left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" accessibilityLabel="Toggle right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
    </View>
  );
}
