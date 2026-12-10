import {
  Checkbox,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldSet>
      <FieldLegend variant="label">Show these items on the desktop:</FieldLegend>
      <FieldDescription>Select the items you want to show on the desktop.</FieldDescription>
      <FieldGroup class="gap-3">
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel class="font-medium">Hard disks</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel class="font-medium">External disks</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <FieldLabel class="font-medium">CDs, DVDs, and iPods</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <FieldLabel class="font-medium">Connected servers</FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
