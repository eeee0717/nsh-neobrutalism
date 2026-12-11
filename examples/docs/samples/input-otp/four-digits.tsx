import { InputOTP } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputOTP
      length={4}
      groups={1}
      validationType="numeric"
      accessibilityLabel="Verification code"
    />
  );
}
