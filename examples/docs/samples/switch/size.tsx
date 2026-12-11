import { FieldGroup, FieldLabel, Switch } from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="w-full max-w-[10rem]">
      <Switch size="sm" accessibilityLabel="Small">
        <FieldLabel>Small</FieldLabel>
      </Switch>
      <Switch accessibilityLabel="Default">
        <FieldLabel>Default</FieldLabel>
      </Switch>
    </FieldGroup>
  );
}
