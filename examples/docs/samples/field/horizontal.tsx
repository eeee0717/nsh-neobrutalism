import { signal } from "nsh";
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Switch,
} from "nsh-neobrutalism";

export default function Example() {
  const airplane = signal(false);
  const newsletter = signal(true);

  return (
    <FieldGroup class="max-w-md">
      <Field orientation="horizontal" class="items-start">
        <FieldContent>
          <FieldLabel onPress={() => airplane.set(!airplane())} accessibilityElementsHidden>
            Airplane Mode
          </FieldLabel>
          <FieldDescription>Turn on airplane mode to disable all connections.</FieldDescription>
        </FieldContent>
        <Switch
          accessibilityLabel="Airplane Mode"
          checked={airplane()}
          onChange={({ checked }) => airplane.set(checked)}
        />
      </Field>
      <Field orientation="horizontal" class="items-start">
        <Checkbox
          class="mt-px"
          accessibilityLabel="Subscribe to newsletter"
          checked={newsletter()}
          onChange={({ checked }) => newsletter.set(checked)}
        />
        <FieldContent>
          <FieldLabel onPress={() => newsletter.set(!newsletter())} accessibilityElementsHidden>
            Subscribe to newsletter
          </FieldLabel>
          <FieldDescription>
            Receive weekly updates about new features and promotions.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
