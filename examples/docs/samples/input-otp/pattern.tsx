import { View } from "nsh";
import { InputOTP, Label } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="gap-2">
      <Label>Digits Only</Label>
      <InputOTP
        length={6}
        groups={1}
        validationType="numeric"
        accessibilityLabel="Verification code"
      />
    </View>
  );
}
