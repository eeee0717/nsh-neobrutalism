import { InputOTP } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputOTP
      length={6}
      groups={2}
      validationType="numeric"
      accessibilityLabel="Verification code"
      disabled
    />
  );
}
