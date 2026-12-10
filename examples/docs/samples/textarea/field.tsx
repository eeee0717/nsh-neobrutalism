import { Field, FieldDescription, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field class="max-w-xs">
      <FieldLabel>Message</FieldLabel>
      <FieldDescription>Enter your message below.</FieldDescription>
      <Textarea placeholder="Type your message here." />
    </Field>
  );
}
