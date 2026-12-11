import { signal, View } from "nsh";
import { Switch, Label } from "nsh-neobrutalism";
export default function Example() {
  const checked = signal(false);
  return (
    <View class="flex-row items-center gap-2">
      <Switch
        accessibilityLabel="Airplane Mode"
        checked={checked()}
        onChange={({ checked: next }) => checked.set(next)}
      />
      <Label onPress={() => checked.set(!checked())}>Airplane Mode</Label>
    </View>
  );
}
