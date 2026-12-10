import { Checkbox, Field, FieldGroup, FieldLabel } from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="mx-auto w-56">
      <Field orientation="horizontal" invalid>
        <Checkbox invalid />
        <FieldLabel>Accept terms and conditions</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
