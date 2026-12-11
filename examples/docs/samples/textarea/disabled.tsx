import { Field, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field class="max-w-xs">
      <FieldLabel disabled class="disabled:opacity-50">Message</FieldLabel>
      <Textarea accessibilityLabel="Message" placeholder="Type your message here." disabled />
    </Field>
  );
}
