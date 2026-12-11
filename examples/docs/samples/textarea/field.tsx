import { type InputRef } from "nsh";
import { Field, FieldDescription, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  let input: InputRef | undefined;
  return (
    <Field class="max-w-xs">
      <FieldLabel targetRef={() => input}>Message</FieldLabel>
      <FieldDescription>Enter your message below.</FieldDescription>
      <Textarea ref={ref => { input = ref; }} accessibilityLabel="Message" placeholder="Type your message here." />
    </Field>
  );
}
