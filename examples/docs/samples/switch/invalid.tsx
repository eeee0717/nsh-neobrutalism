import { Field, FieldContent, FieldDescription, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field orientation="horizontal" class="max-w-sm" invalid>
      <FieldContent>
        <FieldLabel>Accept terms and conditions</FieldLabel>
        <FieldDescription>You must accept the terms and conditions to continue.</FieldDescription>
      </FieldContent>
      <Switch invalid />
    </Field>
  );
}
