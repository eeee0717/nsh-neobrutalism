import { Field, FieldContent, FieldDescription, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field orientation="horizontal" class="max-w-sm">
      <FieldContent>
        <FieldLabel>Share across devices</FieldLabel>
        <FieldDescription>
          Focus is shared across devices, and turns off when you leave the app.
        </FieldDescription>
      </FieldContent>
      <Switch />
    </Field>
  );
}
