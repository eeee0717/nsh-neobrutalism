import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "nsh-neobrutalism";

export default function Example() {
  const checked = signal(true);
  return (
    <FieldGroup class="w-full max-w-72">
      <Field orientation="horizontal" class="items-start">
        <Checkbox
          accessibilityLabel="Accept terms and conditions"
          checked={checked()}
          onChange={({ checked: next }) => checked.set(next)}
          class="mt-px"
        />
        <FieldContent>
          <FieldLabel onPress={() => checked.set(!checked())}>Accept terms and conditions</FieldLabel>
          <FieldDescription>
            By clicking this checkbox, you agree to the terms and conditions.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
import { signal } from "nsh";
