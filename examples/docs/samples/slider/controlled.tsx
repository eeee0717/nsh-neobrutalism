import { View, Text, signal } from "nsh";
import { Label, Slider } from "nsh-neobrutalism";
export default function Example() {
  const range = signal<[number, number]>([0.3, 0.7]);
  return (
    <View class="w-full max-w-sm gap-3">
      <View class="flex-row items-center justify-between">
        <Label>Temperature</Label>
        <Text>{range().join(", ")}</Text>
      </View>
      <Slider
        value={range()}
        min={0}
        max={1}
        step={0.1}
        accessibilityLabel="Temperature"
        onChange={({ value }) => {
          if (Array.isArray(value)) range.set(value);
        }}
      />
    </View>
  );
}
