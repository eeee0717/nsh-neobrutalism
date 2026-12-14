import { mount, Scroll, signal, Text, View, type InputRef, type ViewRef } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Checkbox } from "nsh-neobrutalism/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "nsh-neobrutalism/field";
import { Input } from "nsh-neobrutalism/input";
import { RadioGroup, RadioGroupItem } from "nsh-neobrutalism/radio-group";
import { Select } from "nsh-neobrutalism/select";
import { Switch } from "nsh-neobrutalism/switch";
import { Textarea } from "nsh-neobrutalism/textarea";
import { applyPalette } from "nsh-neobrutalism/theme";

function FieldFixture() {
  let emailInputRef: InputRef | undefined;
  const emailDescRef = signal<ViewRef | undefined>(undefined);
  const emailErrorRef = signal<ViewRef | undefined>(undefined);

  const email = signal("");
  const submittedInvalid = signal(false);
  const autoInvalid = signal(false);
  const alertsEnabled = signal(true);
  const compactOptIn = signal(false);
  const rtl = signal(false);
  const emailFocusCount = signal(0);
  const paletteLabel = signal("green");

  const emailErrors = () => {
    if (!submittedInvalid()) {
      return [];
    }
    const trimmed = email().trim();
    if (!trimmed) {
      return [{ message: "Email is required." }];
    }
    if (!trimmed.includes("@")) {
      return [
        { message: "Enter a valid email address." },
        { message: "Enter a valid email address." },
        { message: "Must include an @ symbol." },
      ];
    }
    return [];
  };

  const hasEmailError = () => emailErrors().length > 0;

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View
        testID="field-root"
        style={rtl() ? { direction: "rtl" } : undefined}
        class="gap-5 max-w-2xl"
      >
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="field-email-log" class="text-xs font-bold text-foreground">
            {`Email: ${email() || "(empty)"}`}
          </Text>
          <Text testID="field-invalid-log" class="text-xs font-bold text-foreground">
            {`Invalid: ${hasEmailError() ? "true" : "false"}`}
          </Text>
          <Text testID="field-focus-log" class="text-xs font-bold text-foreground">
            {`Email focus: ${emailFocusCount()}`}
          </Text>
          <Text testID="field-alerts-log" class="text-xs font-bold text-foreground">
            {`Alerts: ${alertsEnabled() ? "on" : "off"}`}
          </Text>
          <Text testID="field-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <FieldSet testID="field-set">
          <FieldLegend testID="field-legend-main">Account Profile</FieldLegend>
          <FieldDescription testID="field-set-desc">
            Manage your primary contact details and notification preferences.
          </FieldDescription>

          <FieldGroup testID="field-group">
            {/* Vertical Field with Label targetRef, Description, Error, and accessibilityDescribedBy */}
            <Field
              testID="field-vertical"
              accessibilityLabel="Email field"
              orientation="vertical"
              invalid={hasEmailError()}
            >
              <FieldLabel testID="field-email-label" targetRef={() => emailInputRef}>
                Email address
              </FieldLabel>
              <Input
                ref={(el) => {
                  emailInputRef = el;
                }}
                testID="field-email-input"
                accessibilityLabel="Email address input"
                accessibilityDescribedBy={hasEmailError() ? (emailErrorRef() ?? null) : (emailDescRef() ?? null)}
                placeholder="ada@nsh.dev"
                value={email()}
                invalid={hasEmailError()}
                onChange={(e) => email.set(e.value)}
                onFocus={() => emailFocusCount.update((n) => n + 1)}
              />
              <FieldDescription
                ref={(el) => {
                  emailDescRef.set(el);
                }}
                testID="field-email-desc"
              >
                We use this address for security alerts.
              </FieldDescription>
              <FieldError
                ref={(el) => {
                  emailErrorRef.set(el);
                }}
                testID="field-email-error"
                errors={emailErrors()}
              />
            </Field>

            <FieldSeparator testID="field-sep-labeled">Preferences</FieldSeparator>

            {/* Horizontal Field with FieldContent + Switch */}
            <Field
              testID="field-horizontal"
              accessibilityLabel="Alerts field"
              orientation="horizontal"
            >
              <FieldContent testID="field-horizontal-content">
                <FieldTitle testID="field-alerts-title">Security alerts</FieldTitle>
                <FieldDescription testID="field-alerts-desc">
                  Receive instant warnings for unusual sign-ins.
                </FieldDescription>
              </FieldContent>
              <Switch
                testID="field-alerts-switch"
                accessibilityLabel="Security alerts toggle"
                checked={alertsEnabled()}
                onChange={(e) => alertsEnabled.set(e.checked)}
              />
            </Field>

            <FieldSeparator testID="field-sep-plain" />

            {/* Responsive Field using windowSize() breakpoint */}
            <Field
              testID="field-responsive"
              accessibilityLabel="Display name field"
              orientation="responsive"
            >
              <FieldLabel testID="field-responsive-label">Display name</FieldLabel>
              <FieldContent testID="field-responsive-content">
                <Input
                  testID="field-responsive-input"
                  accessibilityLabel="Display name input"
                  defaultValue="Ada Lovelace"
                />
                <FieldDescription testID="field-responsive-desc">
                  Shown publicly across shared workspaces.
                </FieldDescription>
              </FieldContent>
            </Field>

            {/* Nested FieldSet with legend variant="label" + children-mode FieldError */}
            <FieldSet testID="field-nested-set">
              <FieldLegend testID="field-legend-label" variant="label">
                Digest Options
              </FieldLegend>
              <Field orientation="horizontal" invalid={!compactOptIn()}>
                <Checkbox
                  testID="field-optin-checkbox"
                  accessibilityLabel="Weekly digest"
                  checked={compactOptIn()}
                  invalid={!compactOptIn()}
                  onChange={(e) => compactOptIn.set(e.checked)}
                >
                  Weekly summary
                </Checkbox>
                <FieldError testID="field-children-error">
                  {() => (!compactOptIn() ? "Opt in to continue." : null)}
                </FieldError>
              </Field>
            </FieldSet>

            {/* Empty FieldError should render nothing */}
            <FieldError testID="field-empty-error" errors={[undefined, { message: "" }]} />

            {/* Automatic Field -> control propagation (no explicit invalid / accessibilityDescribedBy) */}
            <Field
              testID="field-auto"
              accessibilityLabel="Username field"
              invalid={autoInvalid()}
            >
              <FieldLabel testID="field-auto-label">Username</FieldLabel>
              <Input
                testID="field-auto-input"
                accessibilityLabel="Username input"
                defaultValue="ada"
              />
              <FieldDescription testID="field-auto-desc">
                Choose a unique handle.
              </FieldDescription>
              <FieldError
                testID="field-auto-error"
                errors={autoInvalid() ? [{ message: "Handle is already taken." }] : []}
              />
            </Field>

            <Field
              testID="field-auto-extra"
              accessibilityLabel="Bio field"
              invalid={autoInvalid()}
            >
              <FieldLabel>Bio & Role</FieldLabel>
              <Textarea
                testID="field-auto-textarea"
                accessibilityLabel="Bio textarea"
                defaultValue="Engineer"
              />
              <Select
                testID="field-auto-select"
                accessibilityLabel="Role select"
                placeholder="Select role"
                items={[
                  { value: "admin", title: "Admin" },
                  { value: "member", title: "Member" },
                ]}
              />
              <RadioGroup
                testID="field-auto-radio"
                accessibilityLabel="Plan radio group"
                defaultValue="pro"
              >
                <RadioGroupItem testID="field-auto-radio-free" value="free">
                  Free
                </RadioGroupItem>
                <RadioGroupItem testID="field-auto-radio-pro" value="pro">
                  Pro
                </RadioGroupItem>
              </RadioGroup>
              <FieldDescription>Public workspace profile.</FieldDescription>
              <FieldError
                testID="field-auto-extra-error"
                errors={autoInvalid() ? [{ message: "Profile selection invalid." }] : []}
              />
            </Field>
          </FieldGroup>
        </FieldSet>

        <View class="flex flex-row flex-wrap items-center gap-2">
          <Button
            testID="field-validate-btn"
            label="Validate Email"
            size="sm"
            onPress={() => submittedInvalid.set(true)}
          />
          <Button
            testID="field-clear-error-btn"
            label="Reset Validation"
            size="sm"
            variant="neutral"
            onPress={() => submittedInvalid.set(false)}
          />
          <Button
            testID="field-auto-invalid-btn"
            label="Toggle Auto Invalid"
            size="sm"
            variant="neutral"
            onPress={() => autoInvalid.update((v) => !v)}
          />
          <Button
            testID="field-rtl-btn"
            label="Toggle RTL"
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
          />
          <Button
            testID="field-palette-emerald"
            label="Switch Emerald"
            size="sm"
            variant="neutral"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(FieldFixture);
