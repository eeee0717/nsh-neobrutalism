import { View, signal } from "nsh";
import { Progress, Slider } from "nsh-neobrutalism";

export default function Example() {
  const value = signal(50);
  return (
    <View class="w-full max-w-sm gap-4">
      <Progress value={value()} />
      <Slider
        value={value()}
        min={0}
        max={100}
        step={1}
        onChange={({ value: next }) => {
          if (typeof next === "number") value.set(next);
        }}
        accessibilityLabel="Progress"
      />
    </View>
  );
}
