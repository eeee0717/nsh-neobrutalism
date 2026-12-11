import { type InputRef } from "nsh";
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "nsh-neobrutalism";

export default function Example() {
  let username: InputRef | undefined;
  return (
    <Field invalid class="max-w-sm">
      <FieldLabel targetRef={() => username}>Username</FieldLabel>
      <Input
        ref={(node) => { username = node; }}
        accessibilityLabel="Username"
        defaultValue="ab"
        invalid
        class="border-red-500"
      />
      <FieldDescription>Pick a unique username.</FieldDescription>
      <FieldError
        class="ps-1"
        errors={[
          { message: "Username must be at least 3 characters." },
          { message: "Username is already taken." },
        ]}
      />
    </Field>
  );
}
