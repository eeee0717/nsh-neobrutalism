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
  const items = ["Hard disks", "External disks", "CDs, DVDs, and iPods", "Connected servers"];
  const selected = signal(items.slice(0, 2));
  const toggle = (item: string) => selected.update(values =>
    values.includes(item) ? values.filter(value => value !== item) : [...values, item]);
  return (
    <FieldSet class="w-full max-w-[333px]">
      <FieldLegend variant="label">Show these items on the desktop:</FieldLegend>
      <FieldDescription>Select the items you want to show on the desktop.</FieldDescription>
      <FieldGroup class="gap-3">
        {items.map(item => (
          <Field orientation="horizontal">
            <Checkbox accessibilityLabel={item} checked={selected().includes(item)} onChange={() => toggle(item)} />
            <FieldLabel class="font-medium" onPress={() => toggle(item)}>{item}</FieldLabel>
          </Field>
        ))}
      </FieldGroup>
    </FieldSet>
  );
}
import { signal } from "nsh";
