import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Switch,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="max-w-md">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Airplane Mode</FieldLabel>
          <FieldDescription>Turn on airplane mode to disable all connections.</FieldDescription>
        </FieldContent>
        <Switch />
      </Field>
      <Field orientation="horizontal">
        <Checkbox defaultChecked />
        <FieldContent>
          <FieldLabel>Subscribe to newsletter</FieldLabel>
          <FieldDescription>
            Receive weekly updates about new features and promotions.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
