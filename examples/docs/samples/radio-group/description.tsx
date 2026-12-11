import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  const selected = signal("comfortable");
  const options = [
    { id: "default", label: "Default", description: "Standard spacing for most use cases." },
    { id: "comfortable", label: "Comfortable", description: "More space between elements." },
    { id: "compact", label: "Compact", description: "Minimal spacing for dense layouts." },
  ];
  return (
    <RadioGroup value={selected()} onValueChange={selected.set} class="w-full max-w-[271px]">
      {options.map(option => (
        <Field orientation="horizontal" class="items-start">
          <RadioGroupItem value={option.id} accessibilityLabel={option.label} class="mt-px" />
          <FieldContent>
            <FieldLabel onPress={() => selected.set(option.id)}>{option.label}</FieldLabel>
            <FieldDescription>{option.description}</FieldDescription>
          </FieldContent>
        </Field>
      ))}
    </RadioGroup>
  );
}
import { signal } from "nsh";
