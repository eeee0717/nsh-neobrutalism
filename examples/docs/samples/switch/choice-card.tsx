import { View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldTitle,
  Switch,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <FieldGroup class="w-full max-w-sm">
      <View>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Share across devices</FieldTitle>
            <FieldDescription>
              Focus is shared across devices, and turns off when you leave the app.
            </FieldDescription>
          </FieldContent>
          <Switch />
        </Field>
      </View>
      <View>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Enable notifications</FieldTitle>
            <FieldDescription>
              Receive notifications when focus mode is enabled or disabled.
            </FieldDescription>
          </FieldContent>
          <Switch defaultChecked />
        </Field>
      </View>
    </FieldGroup>
  );
}
