import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldSet class="w-full max-w-xs">
      <FieldLegend variant="label">Notification Preferences</FieldLegend>
      <FieldDescription>Choose how you want to receive notifications.</FieldDescription>
      <RadioGroup invalid defaultValue="email">
        <Field orientation="horizontal" invalid>
          <RadioGroupItem value="email" />
          <FieldLabel class="font-medium">Email only</FieldLabel>
        </Field>
        <Field orientation="horizontal" invalid>
          <RadioGroupItem value="sms" />
          <FieldLabel class="font-medium">SMS only</FieldLabel>
        </Field>
        <Field orientation="horizontal" invalid>
          <RadioGroupItem value="both" />
          <FieldLabel class="font-medium">Both Email & SMS</FieldLabel>
        </Field>
      </RadioGroup>
    </FieldSet>
  );
}
