import { signal, View } from "nsh";
import { Checkbox, Label } from "nsh-neobrutalism";
export default function Example() {
  const checked = signal(false);
  return (
    <View class="flex-row items-center gap-2">
      <Checkbox
        accessibilityLabel="Accept terms and conditions"
        checked={checked()}
        onChange={({ checked: next }) => checked.set(next)}
      />
      <Label onPress={() => checked.set(!checked())} accessibilityElementsHidden>
        Accept terms and conditions
      </Label>
    </View>
  );
}
