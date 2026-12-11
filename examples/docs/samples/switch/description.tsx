import { Field, FieldContent, FieldDescription, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  const checked = signal(false);
  return (
    <Field orientation="horizontal" class="max-w-sm items-start">
      <FieldContent>
        <FieldLabel onPress={() => checked.update(value => !value)}>Share across devices</FieldLabel>
        <FieldDescription>
          Focus is shared across devices, and turns off when you leave the app.
        </FieldDescription>
      </FieldContent>
      <Switch accessibilityLabel="Share across devices" checked={checked()} onChange={({ checked: next }) => checked.set(next)} />
    </Field>
  );
}
import { signal } from "nsh";
