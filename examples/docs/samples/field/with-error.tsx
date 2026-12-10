import { Field, FieldDescription, FieldError, FieldLabel, Input } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Field invalid class="max-w-sm">
      <FieldLabel>Username</FieldLabel>
      <Input defaultValue="ab" invalid class="border-red-500" />
      <FieldDescription>Pick a unique username.</FieldDescription>
      <FieldError
        errors={[
          { message: "Username must be at least 3 characters." },
          { message: "Username is already taken." },
        ]}
      />
    </Field>
  );
}
