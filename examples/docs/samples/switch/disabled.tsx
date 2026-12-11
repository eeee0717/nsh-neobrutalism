import { Field, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field orientation="horizontal" class="w-fit">
      <Switch disabled accessibilityLabel="Disabled" />
      <FieldLabel disabled>Disabled</FieldLabel>
    </Field>
  );
}
