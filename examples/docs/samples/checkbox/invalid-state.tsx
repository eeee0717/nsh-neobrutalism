import { signal } from "nsh";
import { Checkbox, Field, FieldGroup, FieldLabel } from "nsh-neobrutalism";

export default function Example() {
  const checked = signal(false);
  return (
    <FieldGroup class="mx-auto w-56">
      <Field orientation="horizontal" invalid>
        <Checkbox invalid accessibilityLabel="Accept terms and conditions" checked={checked()} onChange={({ checked: next }) => checked.set(next)} />
        <FieldLabel onPress={() => checked.set(!checked())}>Accept terms and conditions</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
