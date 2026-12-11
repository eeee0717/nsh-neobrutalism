import { View, Text, signal } from "nsh";
import { Label, Slider } from "nsh-neobrutalism";
export default function Example() {
  const range = signal<[number, number]>([0.3, 0.7]);
  return (
    <View class="w-full gap-3">
      <View class="flex-row items-center justify-between">
        <Label>Temperature</Label>
        <Text class="text-sm">{range().join(", ")}</Text>
      </View>
      <Slider
        value={range()}
        min={0}
        max={1}
        step={0.1}
        accessibilityLabel="Temperature"
        class="px-0 py-0"
        trackClass="h-5"
        onChange={({ value }) => {
          if (Array.isArray(value)) range.set(value);
        }}
      />
    </View>
  );
}
