import { InputOTP } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputOTP
      length={6}
      groups={3}
      showSeparators
      validationType="numeric"
      accessibilityLabel="Verification code"
    />
  );
}
