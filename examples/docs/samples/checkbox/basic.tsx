import { signal } from "nsh";
import { Checkbox, Field, FieldLabel } from "nsh-neobrutalism";
export default function Example() {
  const checked = signal(false);
  return (
    <Field orientation="horizontal" class="max-w-56">
      <Checkbox
        accessibilityLabel="Accept terms and conditions"
        checked={checked()}
        onChange={({ checked: next }) => checked.set(next)}
      />
      <FieldLabel onPress={() => checked.set(!checked())}>Accept terms and conditions</FieldLabel>
    </Field>
  );
}
