import { signal, View, type InputRef, type ViewRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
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
  Input,
  Switch,
} from "nsh-neobrutalism";

/**
 * Isolated showcase demo for `Field` covering `FieldSet`, `FieldLegend`, `FieldGroup`,
 * vertical/horizontal/responsive orientations, validation errors, and `accessibilityDescribedBy`.
 */
export function FieldDemo() {
  let emailRef: InputRef | undefined;
  const emailDescRef = signal<ViewRef | undefined>(undefined);
  const emailErrorRef = signal<ViewRef | undefined>(undefined);

  const fullName = signal("Ada Lovelace");
  const email = signal("ada@");
  const showValidation = signal(true);
  const marketingOptIn = signal(false);
  const securityAlerts = signal(true);

  const emailErrors = () => {
    if (!showValidation()) {
      return [];
    }
    const trimmed = email().trim();
    if (!trimmed) {
      return [{ message: "Email address is required." }];
    }
    if (!trimmed.includes("@") || !trimmed.includes(".")) {
      return [
        { message: "Enter a valid email address." },
        { message: "Include a domain suffix (e.g. .dev)." },
      ];
    }
    return [];
  };

  const isEmailInvalid = () => emailErrors().length > 0;

  return (
    <View testID="demo-field" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Structured FieldSet & Validation</CardTitle>
          <CardDescription>
            Composes FieldSet, FieldLegend, FieldGroup, FieldLabel, FieldDescription, FieldError (role="alert"), and FieldSeparator.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldSet class="max-w-xl">
            <FieldLegend>Account Details</FieldLegend>
            <FieldDescription>
              Configure how teammates identify and contact your workspace profile.
            </FieldDescription>

            <FieldGroup>
              <Field orientation="responsive">
                <FieldLabel>Full name</FieldLabel>
                <FieldContent>
                  <Input
                    testID="demo-field-name"
                    value={fullName()}
                    onChange={(e) => fullName.set(e.value)}
                    placeholder="Ada Lovelace"
                  />
                  <FieldDescription>
                    Responsive orientation switches between vertical and horizontal at 640pt.
                  </FieldDescription>
                </FieldContent>
              </Field>

              <Field invalid={isEmailInvalid()}>
                <FieldLabel targetRef={() => emailRef}>Email address</FieldLabel>
                <Input
                  ref={(el) => {
                    emailRef = el;
                  }}
                  testID="demo-field-email"
                  accessibilityLabel="Account email address"
                  accessibilityDescribedBy={
                    isEmailInvalid()
                      ? (emailErrorRef() ?? null)
                      : (emailDescRef() ?? null)
                  }
                  value={email()}
                  invalid={isEmailInvalid()}
                  onChange={(e) => email.set(e.value)}
                  placeholder="ada@nsh.dev"
                />
                <FieldDescription
                  ref={(el) => {
                    emailDescRef.set(el);
                  }}
                >
                  Used for security notices and billing receipts.
                </FieldDescription>
                <FieldError
                  ref={(el) => {
                    emailErrorRef.set(el);
                  }}
                  errors={emailErrors()}
                />
              </Field>

              <FieldSeparator>Notifications</FieldSeparator>

              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Security alerts</FieldTitle>
                  <FieldDescription>
                    Notify immediately when a new device signs in.
                  </FieldDescription>
                </FieldContent>
                <Switch
                  accessibilityLabel="Security alerts"
                  checked={securityAlerts()}
                  onChange={(e) => securityAlerts.set(e.checked)}
                />
              </Field>

              <FieldSet>
                <FieldLegend variant="label">Digest Preferences</FieldLegend>
                <Field orientation="horizontal">
                  <Checkbox
                    checked={marketingOptIn()}
                    onChange={(e) => marketingOptIn.set(e.checked)}
                  >
                    Receive weekly product changelog
                  </Checkbox>
                </Field>
              </FieldSet>
            </FieldGroup>
          </FieldSet>
        </CardContent>

        <CardFooter>
          <Button
            label={showValidation() ? "Hide Validation" : "Show Validation"}
            size="sm"
            variant="neutral"
            onPress={() => showValidation.update((v) => !v)}
          />
          <Button
            label="Use Valid Email"
            size="sm"
            onPress={() => {
              email.set("ada@nsh.dev");
              showValidation.set(true);
            }}
          />
        </CardFooter>
      </Card>
    </View>
  );
}
