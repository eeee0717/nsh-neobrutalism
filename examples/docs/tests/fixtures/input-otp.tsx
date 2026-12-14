import { mount, Scroll, signal, Text, View, type ViewRef } from "nsh";
import { Icon } from "nsh-icon";
import { Minus } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  InputOTP,
  InputOTPSeparator,
  type OtpInputRef,
} from "nsh-neobrutalism/input-otp";
import { applyPalette } from "nsh-neobrutalism/theme";

function InputOTPFixture() {
  let numericRef: OtpInputRef | undefined;
  let describedByRef: ViewRef | undefined;

  const numericValue = signal("");
  const completeValue = signal("none");
  const focusCount = signal(0);
  const blurCount = signal(0);
  const alphaValue = signal("");
  const groupedValue = signal("");
  const maskedValue = signal("12");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-lg">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="otp-numeric-log" class="text-xs font-bold text-foreground">
            {`Numeric: ${numericValue()}`}
          </Text>
          <Text testID="otp-complete-log" class="text-xs font-bold text-foreground">
            {`Complete: ${completeValue()}`}
          </Text>
          <Text testID="otp-focus-log" class="text-xs font-bold text-foreground">
            {`Focus: ${focusCount()}/${blurCount()}`}
          </Text>
          <Text testID="otp-alpha-log" class="text-xs font-bold text-foreground">
            {`Alpha: ${alphaValue()}`}
          </Text>
          <Text testID="otp-grouped-log" class="text-xs font-bold text-foreground">
            {`Grouped: ${groupedValue()}`}
          </Text>
          <Text testID="otp-masked-log" class="text-xs font-bold text-foreground">
            {`Masked: ${maskedValue()}`}
          </Text>
          <Text testID="otp-palette-log" class="text-xs text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <View class="gap-1.5">
          <Text class="text-sm font-bold text-foreground">Numeric 4-digit OTP (controlled)</Text>
          <InputOTP
            ref={(el) => {
              numericRef = el;
            }}
            testID="otp-numeric"
            accessibilityLabel="Verification code"
            accessibilityDescribedBy={describedByRef}
            length={4}
            validationType="numeric"
            value={numericValue()}
            onChange={({ value }) => numericValue.set(value)}
            onComplete={({ value }) => completeValue.set(value)}
            onFocus={() => focusCount.update((n) => n + 1)}
            onBlur={() => blurCount.update((n) => n + 1)}
          />
          <Text
            ref={(el) => {
              describedByRef = el;
            }}
            testID="otp-helper"
            class="text-xs text-foreground"
          >
            Enter the 4-digit code sent to your device.
          </Text>
        </View>

        <View class="flex flex-row items-center gap-2">
          <Button
            testID="otp-focus-btn"
            label="Focus OTP"
            size="sm"
            variant="neutral"
            onPress={() => numericRef?.focus()}
          />
          <Button
            testID="otp-clear-btn"
            label="Clear OTP"
            size="sm"
            variant="neutral"
            onPress={() => {
              numericValue.set("");
              completeValue.set("none");
            }}
          />
        </View>

        <View class="gap-1.5">
          <Text class="text-sm font-bold text-foreground">Grouped 6-digit OTP (2 groups of 3)</Text>
          <InputOTP
            testID="otp-grouped"
            accessibilityLabel="Two-factor code"
            length={6}
            groups={2}
            defaultValue="123"
            onChange={({ value }) => groupedValue.set(value)}
          />
        </View>

        <View class="gap-1.5">
          <Text class="text-sm font-bold text-foreground">Alphanumeric OTP</Text>
          <InputOTP
            testID="otp-alpha"
            accessibilityLabel="Invite code"
            length={4}
            validationType="alphanumeric"
            onChange={({ value }) => alphaValue.set(value)}
          />
        </View>

        <View class="gap-1.5">
          <Text class="text-sm font-bold text-foreground">Masked OTP</Text>
          <InputOTP
            testID="otp-masked"
            accessibilityLabel="Secret PIN"
            length={4}
            masked
            value={maskedValue()}
            onChange={({ value }) => maskedValue.set(value)}
          />
        </View>

        <View class="gap-1.5">
          <Text class="text-sm font-bold text-foreground">Invalid & Disabled OTPs</Text>
          <InputOTP
            testID="otp-invalid"
            accessibilityLabel="Invalid OTP"
            length={4}
            defaultValue="99"
            invalid
          />
          <InputOTP
            testID="otp-disabled"
            accessibilityLabel="Disabled OTP"
            length={4}
            defaultValue="42"
            disabled
          />
        </View>

        <View class="flex flex-row items-center gap-3">
          <InputOTPSeparator testID="otp-sep-default" />
          <InputOTPSeparator
            testID="otp-sep-icon"
            icon={<Icon icon={Minus} size={16} />}
          />
          <InputOTPSeparator testID="otp-sep-text">-</InputOTPSeparator>
        </View>

        <Button
          testID="otp-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(InputOTPFixture);
