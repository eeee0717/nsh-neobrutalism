import { signal } from "nsh";
import { InputOTP } from "nsh-neobrutalism";

export default function Example() {
  const code = signal("000000");
  return (
    <InputOTP
      length={6}
      groups={3}
      showSeparators
      validationType="numeric"
      accessibilityLabel="Verification code"
      invalid
      value={code()}
      onChange={({ value }) => code.set(value)}
    />
  );
}
