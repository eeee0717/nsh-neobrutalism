import { Text, View, signal } from "nsh";
import { InputOTP } from "nsh-neobrutalism";

export default function Example() {
  const code = signal("");
  return (
    <View class="items-center gap-2">
      <InputOTP
        length={6}
        groups={1}
        validationType="numeric"
        accessibilityLabel="Verification code"
        value={code()}
        onChange={({ value }) => code.set(value)}
      />
      <Text class="text-center text-sm">{code() ? `You entered: ${code()}` : "Enter your one-time password."}</Text>
    </View>
  );
}
