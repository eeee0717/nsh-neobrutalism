import { View, type InputRef } from "nsh";
import { Input, Label } from "nsh-neobrutalism";
export default function Example() {
  let input: InputRef | undefined;
  return (
    <View class="w-full max-w-sm gap-2">
      <Label targetRef={() => input}>Email</Label>
      <Input
        ref={(element) => {
          input = element;
        }}
        accessibilityLabel="Email"
        keyboardType="email-address"
        placeholder="Email"
      />
    </View>
  );
}
