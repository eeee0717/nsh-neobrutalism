import {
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
        <RadioGroupItem value="email">
          <FieldLabel invalid class="font-medium">Email only</FieldLabel>
        </RadioGroupItem>
        <RadioGroupItem value="sms">
          <FieldLabel invalid class="font-medium">SMS only</FieldLabel>
        </RadioGroupItem>
        <RadioGroupItem value="both">
          <FieldLabel invalid class="font-medium">Both Email & SMS</FieldLabel>
        </RadioGroupItem>
      </RadioGroup>
    </FieldSet>
  );
}
