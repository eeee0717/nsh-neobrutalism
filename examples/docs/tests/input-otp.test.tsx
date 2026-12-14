import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("InputOTP supports numeric typing, Backspace, onChange, onComplete, ref.focus(), and live palette switching", async () => {
  const app = await open("./fixtures/input-otp.tsx", {
    platform: "macos",
    width: 640,
    height: 820,
  });

  expect(app.texts()).toContain("Numeric: ");
  expect(app.texts()).toContain("Complete: none");
  expect(app.texts()).toContain("Palette: green");
  expect(app.enabled("id:otp-numeric")).toBe(true);
  expect(app.enabled("id:otp-disabled")).toBe(false);

  expect(app.accessibility("label:Verification code")).toMatchObject({
    label: "Verification code",
    description: "Enter the 4-digit code sent to your device.",
    disabled: false,
  });
  expect(app.accessibility("label:Disabled OTP")).toMatchObject({
    label: "Disabled OTP",
    disabled: true,
  });

  const numericLayout = app.layout("id:otp-numeric");
  expect(numericLayout).not.toBeNull();
  expect(numericLayout!.clipped).toBe(false);

  await snap(app, "input-otp", "default");

  // ref.focus() focuses the OTP input
  await app.press("id:otp-focus-btn");
  expect(app.texts()).toContain("Focus: 1/0");
  await snap(app, "input-otp", "focus-visible");

  // Numeric typing filters non-digits and fires onChange + onComplete on final digit
  await app.type("id:otp-numeric", "12a3");
  expect(app.texts()).toContain("Numeric: 123");
  expect(app.texts()).toContain("Complete: none");

  await app.type("id:otp-numeric", "4");
  expect(app.texts()).toContain("Numeric: 1234");
  expect(app.texts()).toContain("Complete: 1234");
  await snap(app, "input-otp", "filled");

  // Backspace deletes the last digit
  await app.keyboard.press("Backspace");
  expect(app.texts()).toContain("Numeric: 123");

  // Live palette switch
  await app.press("id:otp-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "input-otp", "palette-emerald");
});

test("InputOTP supports alphanumeric typing, groups, masked, invalid, disabled, and InputOTPSeparator", async () => {
  const app = await open("./fixtures/input-otp.tsx", {
    platform: "macos",
    width: 640,
    height: 820,
  });

  // Grouped 6-digit OTP starts with defaultValue "123" and accepts further digits
  await app.type("id:otp-grouped", "456");
  expect(app.texts()).toContain("Grouped: 123456");

  // Alphanumeric OTP upper-cases ASCII letters and drops punctuation
  await app.type("id:otp-alpha", "a9!z");
  expect(app.texts()).toContain("Alpha: A9Z");

  // Masked OTP updates value while hiding digits visually
  await app.type("id:otp-masked", "89");
  expect(app.texts()).toContain("Masked: 1289");

  // Disabled OTP rejects interaction
  await expect(app.press("id:otp-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Separator helpers render cleanly
  expect(app.shows("id:otp-sep-default")).toBe(true);
  expect(app.shows("id:otp-sep-icon")).toBe(true);
  expect(app.texts()).toContain("-");
});
