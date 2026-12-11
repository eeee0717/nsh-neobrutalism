import { Label, RadioGroup, RadioGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <RadioGroup defaultValue="comfortable">
      <RadioGroupItem value="default" accessibilityLabel="Default">
        <Label>Default</Label>
      </RadioGroupItem>
      <RadioGroupItem value="comfortable" accessibilityLabel="Comfortable">
        <Label>Comfortable</Label>
      </RadioGroupItem>
      <RadioGroupItem value="compact" accessibilityLabel="Compact">
        <Label>Compact</Label>
      </RadioGroupItem>
    </RadioGroup>
  );
}
