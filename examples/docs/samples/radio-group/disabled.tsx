import { FieldLabel, RadioGroup, RadioGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <RadioGroup defaultValue="option2">
      <RadioGroupItem value="option1" disabled accessibilityLabel="Disabled">
        <FieldLabel class="font-medium">Disabled</FieldLabel>
      </RadioGroupItem>
      <RadioGroupItem value="option2" accessibilityLabel="Option 2">
        <FieldLabel class="font-medium">Option 2</FieldLabel>
      </RadioGroupItem>
      <RadioGroupItem value="option3" accessibilityLabel="Option 3">
        <FieldLabel class="font-medium">Option 3</FieldLabel>
      </RadioGroupItem>
    </RadioGroup>
  );
}
