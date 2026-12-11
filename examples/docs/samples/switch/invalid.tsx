import { Field, FieldContent, FieldDescription, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  const checked = signal(false);
  return (
    <Field orientation="horizontal" class="max-w-sm items-start" invalid>
      <FieldContent>
        <FieldLabel onPress={() => checked.update(value => !value)}>Accept terms and conditions</FieldLabel>
        <FieldDescription>You must accept the terms and conditions to continue.</FieldDescription>
      </FieldContent>
      <Switch trackClass="border-border" invalid accessibilityLabel="Accept terms and conditions" checked={checked()} onChange={({ checked: next }) => checked.set(next)} />
    </Field>
  );
}
import { signal } from "nsh";
