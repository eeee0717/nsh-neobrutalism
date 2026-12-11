import { Checkbox, Field, FieldGroup, FieldLabel } from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="mx-auto w-56">
      <Field orientation="horizontal">
        <Checkbox disabled accessibilityLabel="Enable notifications" />
        <FieldLabel disabled>Enable notifications</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
