import { View } from "nsh";
import { Label, RadioGroup, RadioGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <RadioGroup defaultValue="comfortable">
      <View class="flex-row flex items-center gap-2">
        <RadioGroupItem value="default" />
        <Label>Default</Label>
      </View>
      <View class="flex-row flex items-center gap-2">
        <RadioGroupItem value="comfortable" />
        <Label>Comfortable</Label>
      </View>
      <View class="flex-row flex items-center gap-2">
        <RadioGroupItem value="compact" />
        <Label>Compact</Label>
      </View>
    </RadioGroup>
  );
}
