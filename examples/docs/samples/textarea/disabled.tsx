import { Field, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field class="max-w-xs">
      <FieldLabel>Message</FieldLabel>
      <Textarea placeholder="Type your message here." disabled />
    </Field>
  );
}
