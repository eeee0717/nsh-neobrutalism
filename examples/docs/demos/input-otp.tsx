import { signal, Text, View, type ViewRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  InputOTP,
  InputOTPSeparator,
  type OtpInputRef,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `InputOTP` covering numeric, grouped, alphanumeric, masked, and disabled modes. */
export function InputOTPDemo() {
  let codeRef: OtpInputRef | undefined;
  let helperRef: ViewRef | undefined;
  const code = signal("");
  const completed = signal("(incomplete)");
  const alphaCode = signal("");
  const maskedCode = signal("4821");

  return (
    <View testID="demo-input-otp" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Verification Code (6-Digit Grouped)</CardTitle>
          <CardDescription>
            Controlled numeric OTP split into 2 groups with active focus ring, data-filled feedback, and onComplete.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-3">
            <View class="flex flex-row items-center gap-3 flex-wrap">
              <InputOTP
                ref={(el) => {
                  codeRef = el;
                }}
                testID="demo-input-otp-primary"
                accessibilityLabel="One-time verification code"
                accessibilityDescribedBy={helperRef}
                length={6}
                groups={2}
                value={code()}
                onChange={({ value }) => code.set(value)}
                onComplete={({ value }) => completed.set(value)}
              />
              <InputOTPSeparator />
              <Text class="text-xs font-bold text-foreground">
                {`${code().length}/6`}
              </Text>
            </View>

            <Text
              ref={(el) => {
                helperRef = el;
              }}
              class="text-xs text-foreground opacity-80"
            >
              Enter the 6-digit code from your authenticator app.
            </Text>

            <Text class="text-sm font-medium text-foreground">
              {`Current code: ${code() || "(empty)"}`}
            </Text>
            <Text class="text-sm font-medium text-foreground">
              {`Last completed: ${completed()}`}
            </Text>
          </View>
        </CardContent>

        <CardFooter>
          <View class="flex flex-row gap-2">
            <Button
              label="Focus Input"
              size="sm"
              variant="neutral"
              onPress={() => codeRef?.focus()}
            />
            <Button
              label="Clear"
              size="sm"
              variant="neutral"
              onPress={() => {
                code.set("");
                completed.set("(incomplete)");
              }}
            />
          </View>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Validation Modes & States</CardTitle>
          <CardDescription>
            Alphanumeric invite codes, masked secure PIN entry, invalid destructive borders, and disabled dimming.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-4">
            <View class="gap-1.5">
              <Text class="text-sm font-bold text-foreground">Alphanumeric (4 chars)</Text>
              <InputOTP
                accessibilityLabel="Alphanumeric code"
                length={4}
                validationType="alphanumeric"
                value={alphaCode()}
                onChange={({ value }) => alphaCode.set(value)}
              />
            </View>

            <View class="gap-1.5">
              <Text class="text-sm font-bold text-foreground">Masked PIN</Text>
              <InputOTP
                accessibilityLabel="Masked PIN"
                length={4}
                masked
                value={maskedCode()}
                onChange={({ value }) => maskedCode.set(value)}
              />
            </View>

            <View class="gap-1.5">
              <Text class="text-sm font-bold text-foreground">Invalid</Text>
              <InputOTP
                accessibilityLabel="Invalid OTP"
                length={4}
                defaultValue="12"
                invalid
              />
            </View>

            <View class="gap-1.5">
              <Text class="text-sm font-bold text-foreground">Disabled</Text>
              <InputOTP
                accessibilityLabel="Disabled OTP"
                length={4}
                defaultValue="90"
                disabled
              />
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
