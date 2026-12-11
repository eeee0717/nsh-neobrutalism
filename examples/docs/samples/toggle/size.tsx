import { View } from "nsh";
import { Toggle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap items-center gap-2">
      <Toggle variant="outline" accessibilityLabel="Toggle small" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline" accessibilityLabel="Toggle default" size="default">
        Default
      </Toggle>
      <Toggle variant="outline" accessibilityLabel="Toggle large" size="lg">
        Large
      </Toggle>
    </View>
  );
}
