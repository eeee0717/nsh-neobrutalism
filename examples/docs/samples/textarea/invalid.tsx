import { type InputRef } from "nsh";
import { Field, FieldDescription, FieldLabel, Textarea } from "nsh-neobrutalism";

export default function Example() {
  let input: InputRef | undefined;
  return (
    <Field invalid class="max-w-xs">
      <FieldLabel targetRef={() => input}>Message</FieldLabel>
      <Textarea ref={ref => { input = ref; }} accessibilityLabel="Message" placeholder="Type your message here." invalid />
      <FieldDescription>Please enter a valid message.</FieldDescription>
    </Field>
  );
}
