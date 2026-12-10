import { Field, FieldGroup, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="w-full max-w-[10rem]">
      <Field orientation="horizontal">
        <Switch size="sm" />
        <FieldLabel>Small</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Switch size="default" />
        <FieldLabel>Default</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
