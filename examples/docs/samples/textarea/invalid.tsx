import { Field, FieldDescription, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field invalid class="max-w-xs">
      <FieldLabel>Message</FieldLabel>
      <Textarea placeholder="Type your message here." invalid />
      <FieldDescription>Please enter a valid message.</FieldDescription>
    </Field>
  );
}
