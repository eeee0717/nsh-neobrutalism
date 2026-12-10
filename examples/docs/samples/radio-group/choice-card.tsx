import { View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <RadioGroup defaultValue="plus" class="max-w-sm">
      <View>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Plus</FieldTitle>
            <FieldDescription>For individuals and small teams.</FieldDescription>
          </FieldContent>
          <RadioGroupItem value="plus" />
        </Field>
      </View>
      <View>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Pro</FieldTitle>
            <FieldDescription>For growing businesses.</FieldDescription>
          </FieldContent>
          <RadioGroupItem value="pro" />
        </Field>
      </View>
      <View>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Enterprise</FieldTitle>
            <FieldDescription>For large teams and enterprises.</FieldDescription>
          </FieldContent>
          <RadioGroupItem value="enterprise" />
        </Field>
      </View>
    </RadioGroup>
  );
}
