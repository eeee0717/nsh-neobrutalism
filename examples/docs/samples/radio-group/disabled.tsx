import { Field, FieldLabel, RadioGroup, RadioGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <RadioGroup defaultValue="option2" class="w-fit">
      <Field orientation="horizontal">
        <RadioGroupItem value="option1" disabled />
        <FieldLabel class="font-medium">Disabled</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="option2" />
        <FieldLabel class="font-medium">Option 2</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="option3" />
        <FieldLabel class="font-medium">Option 3</FieldLabel>
      </Field>
    </RadioGroup>
  );
}
