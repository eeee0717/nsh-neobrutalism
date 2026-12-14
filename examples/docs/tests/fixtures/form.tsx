import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Checkbox } from "nsh-neobrutalism/checkbox";
import {
  createForm,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
  type StandardSchemaV1,
} from "nsh-neobrutalism/form";
import { Input } from "nsh-neobrutalism/input";
import { RadioGroup, RadioGroupItem } from "nsh-neobrutalism/radio-group";
import { Select } from "nsh-neobrutalism/select";
import { Switch } from "nsh-neobrutalism/switch";
import { Textarea } from "nsh-neobrutalism/textarea";
import { applyPalette } from "nsh-neobrutalism/theme";

interface ProfileFormValues {
  [key: string]: unknown;
  username: string;
  email: string;
  bio: string;
  role: string;
  plan: string;
  alerts: boolean;
  terms: boolean;
}

const profileSchema: StandardSchemaV1<ProfileFormValues, ProfileFormValues> = {
  "~standard": {
    version: 1,
    vendor: "test-schema",
    validate(raw) {
      const data = raw as ProfileFormValues;
      const issues: Array<{
        message: string;
        path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
      }> = [];

      const username = data.username.trim();
      if (username.length < 3) {
        issues.push({
          message: "Username must be at least 3 characters.",
          path: ["username"],
        });
        issues.push({
          message: "Secondary username issue that should be ignored.",
          path: ["username"],
        });
      }

      const email = data.email.trim();
      if (!email) {
        issues.push({
          message: "Email is required.",
          path: [{ key: "email" }],
        });
      } else if (!email.includes("@")) {
        issues.push({
          message: "Enter a valid email address.",
          path: [{ key: "email" }],
        });
      }

      if (data.bio.trim().length < 5) {
        issues.push({
          message: "Bio must be at least 5 characters.",
          path: ["bio"],
        });
      }

      if (!data.role) {
        issues.push({
          message: "Role is required.",
          path: ["role"],
        });
      }

      if (!data.plan) {
        issues.push({
          message: "Plan is required.",
          path: ["plan"],
        });
      }

      if (!data.alerts) {
        issues.push({
          message: "Enable security alerts.",
          path: ["alerts"],
        });
      }

      if (!data.terms) {
        issues.push({
          message: "Accept terms to continue.",
          path: ["terms"],
        });
      }

      return issues.length > 0 ? { issues } : { value: data };
    },
  },
};

function FieldInspectorBadge() {
  const field = useFormField<ProfileFormValues, "username">();
  return (
    <Text testID="form-username-inspector" class="text-xs font-medium text-foreground">
      {`useFormField(${field.name}): touched=${field.touched()} dirty=${field.dirty()} invalid=${field.invalid()}`}
    </Text>
  );
}

function FormFixture() {
  const rtl = signal(false);
  const paletteLabel = signal("green");
  const showConditionalField = signal(true);

  const validSubmitCount = signal(0);
  const invalidSubmitCount = signal(0);
  const lastSubmittedEmail = signal("(none)");

  let resolveAsyncSubmit: (() => void) | undefined;

  const mainForm = createForm<ProfileFormValues>({
    defaultValues: {
      username: "ada",
      email: "",
      bio: "Systems engineer",
      role: "admin",
      plan: "pro",
      alerts: true,
      terms: false,
    },
    schema: profileSchema,
    validate: (values) => {
      if (values.username.trim().toLowerCase() === "reserved") {
        return { username: "Username is reserved." };
      }
      return undefined;
    },
  });

  const handleMainSubmit = mainForm.handleSubmit(
    async (values) => {
      await new Promise<void>((resolve) => {
        resolveAsyncSubmit = resolve;
      });
      validSubmitCount.update((c) => c + 1);
      lastSubmittedEmail.set(values.email);
    },
    () => {
      invalidSubmitCount.update((c) => c + 1);
    },
  );

  // Separate onBlur + async stale-guard form
  interface BlurFormValues {
    [key: string]: unknown;
    handle: string;
    note: string;
  }

  let asyncResolveQueue: Array<(err: string | undefined) => void> = [];
  const asyncCheckLog = signal("idle");

  const blurForm = createForm<BlurFormValues>({
    defaultValues: {
      handle: "",
      note: "",
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  // Separate onChange async Standard Schema form
  interface ChangeFormValues {
    [key: string]: unknown;
    code: string;
  }

  const asyncSchema: StandardSchemaV1<ChangeFormValues, ChangeFormValues> = {
    "~standard": {
      version: 1,
      vendor: "async-test",
      async validate(raw) {
        const data = raw as ChangeFormValues;
        await Promise.resolve();
        if (data.code.trim() !== "OK42") {
          return {
            issues: [{ message: "Code must equal OK42.", path: ["code"] }],
          };
        }
        return { value: data };
      },
    },
  };

  const changeForm = createForm<ChangeFormValues>({
    defaultValues: { code: "" },
    schema: asyncSchema,
    mode: "onChange",
  });

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View
        testID="form-root"
        style={rtl() ? { direction: "rtl" } : undefined}
        class="gap-6 max-w-2xl"
      >
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="form-status-log" class="text-xs font-bold text-foreground">
            {`isSubmitting=${mainForm.isSubmitting()} isSubmitted=${mainForm.isSubmitted()} submitCount=${mainForm.submitCount()} isValid=${mainForm.isValid()}`}
          </Text>
          <Text testID="form-submit-log" class="text-xs font-bold text-foreground">
            {`validSubmits=${validSubmitCount()} invalidSubmits=${invalidSubmitCount()} lastEmail=${lastSubmittedEmail()}`}
          </Text>
          <Text testID="form-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        {/* Main Form with all 6 control families */}
        <Form form={mainForm} testID="main-form">
          <FormField
            name="username"
            validate={(val) =>
              String(val).trim().toLowerCase() === "taken"
                ? "Field validator: taken."
                : undefined
            }
            render={(field) => (
              <FormItem testID="item-username">
                <View testID="row-username-header" class="flex flex-row items-center justify-between gap-2">
                  <FormLabel testID="label-username">Username</FormLabel>
                  <FieldInspectorBadge />
                </View>
                <FormControl>
                  <Input
                    testID="input-username"
                    accessibilityLabel="Username input"
                    value={field.value() as string}
                    onChange={(e) => field.onChange(e.value)}
                    onBlur={field.onBlur}
                    placeholder="ada"
                  />
                </FormControl>
                <FormDescription testID="desc-username">
                  Public handle (min 3 chars).
                </FormDescription>
                <FormMessage testID="msg-username" />
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="email"
            render={(field) => (
              <FormItem testID="item-email">
                <FormLabel testID="label-email">Email</FormLabel>
                <FormControl>
                  <Input
                    testID="input-email"
                    accessibilityLabel="Email input"
                    value={field.value()}
                    onChange={(e) => field.onChange(e.value)}
                    onBlur={field.onBlur}
                    placeholder="ada@nsh.dev"
                  />
                </FormControl>
                <FormDescription testID="desc-email">
                  Account notification address.
                </FormDescription>
                <FormMessage testID="msg-email" />
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="bio"
            render={(field) => (
              <FormItem testID="item-bio">
                <FormLabel testID="label-bio">Bio</FormLabel>
                <FormControl>
                  <Textarea
                    testID="input-bio"
                    accessibilityLabel="Bio textarea"
                    value={field.value()}
                    onChange={(e) => field.onChange(e.value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormDescription testID="desc-bio">
                  Short profile summary.
                </FormDescription>
                <FormMessage testID="msg-bio" />
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="role"
            render={(field) => (
              <FormItem testID="item-role">
                <FormLabel testID="label-role">Role</FormLabel>
                <FormControl>
                  <Select
                    testID="input-role"
                    accessibilityLabel="Role select"
                    value={field.value() || null}
                    onChange={(e) => field.onChange(e.value ?? "")}
                    placeholder="Select role"
                    items={[
                      { value: "admin", title: "Admin" },
                      { value: "member", title: "Member" },
                    ]}
                  />
                </FormControl>
                <FormDescription testID="desc-role">
                  Workspace permission level.
                </FormDescription>
                <FormMessage testID="msg-role" />
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="plan"
            render={(field) => (
              <FormItem testID="item-plan">
                <FormLabel testID="label-plan">Plan</FormLabel>
                <FormControl>
                  <RadioGroup
                    testID="input-plan"
                    accessibilityLabel="Plan radio group"
                    value={field.value()}
                    onValueChange={(val) => field.onChange(val)}
                  >
                    <RadioGroupItem testID="input-plan-free" value="free">
                      Free
                    </RadioGroupItem>
                    <RadioGroupItem testID="input-plan-pro" value="pro">
                      Pro
                    </RadioGroupItem>
                  </RadioGroup>
                </FormControl>
                <FormDescription testID="desc-plan">
                  Billing tier.
                </FormDescription>
                <FormMessage testID="msg-plan" />
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="alerts"
            render={(field) => (
              <FormItem testID="item-alerts" class="flex-row items-center justify-between gap-4">
                <View class="flex-1 gap-1">
                  <FormLabel testID="label-alerts">Security Alerts</FormLabel>
                  <FormDescription testID="desc-alerts">
                    Require security alerts.
                  </FormDescription>
                  <FormMessage testID="msg-alerts" />
                </View>
                <FormControl>
                  <Switch
                    testID="input-alerts"
                    accessibilityLabel="Alerts switch"
                    checked={field.value()}
                    onChange={(e) => field.onChange(e.checked)}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            form={mainForm}
            name="terms"
            render={(field) => (
              <FormItem testID="item-terms">
                <FormControl>
                  <Checkbox
                    testID="input-terms"
                    accessibilityLabel="Terms checkbox"
                    checked={field.value()}
                    onChange={(e) => field.onChange(e.checked)}
                  >
                    Accept terms and conditions
                  </Checkbox>
                </FormControl>
                <FormDescription testID="desc-terms">
                  Required before saving.
                </FormDescription>
                <FormMessage testID="msg-terms" />
              </FormItem>
            )}
          />

          <View class="flex flex-row flex-wrap items-center gap-2">
            <Button
              testID="btn-submit"
              label="Submit Profile"
              size="sm"
              onPress={handleMainSubmit}
            />
            <Button
              testID="btn-finish-async-submit"
              label="Finish Async Submit"
              size="sm"
              variant="neutral"
              onPress={() => resolveAsyncSubmit?.()}
            />
            <Button
              testID="btn-reset"
              label="Reset Form"
              size="sm"
              variant="neutral"
              onPress={() => mainForm.reset()}
            />
            <Button
              testID="btn-set-manual-error"
              label="Set Manual Error"
              size="sm"
              variant="neutral"
              onPress={() => mainForm.setError("email", "Manual server error.")}
            />
            <Button
              testID="btn-clear-errors"
              label="Clear Errors"
              size="sm"
              variant="neutral"
              onPress={() => mainForm.clearErrors()}
            />
            <Button
              testID="btn-clear-all-for-invalid-test"
              label="Invalidate Controls"
              size="sm"
              variant="neutral"
              onPress={() => {
                mainForm.setValue("bio", "hi");
                mainForm.setValue("role", "");
                mainForm.setValue("plan", "");
                mainForm.setValue("alerts", false);
                mainForm.setValue("terms", false);
                void mainForm.validate();
              }}
            />
          </View>
        </Form>

        {/* onBlur + async stale-guard + conditional cleanup form */}
        <Form form={blurForm} testID="blur-form">
          <Text testID="async-check-log" class="text-xs font-bold text-foreground">
            {`AsyncCheck: ${asyncCheckLog()} | handleErr=${blurForm.error("handle") ?? "none"} | noteErr=${blurForm.error("note") ?? "none"}`}
          </Text>

          <FormField
            form={blurForm}
            name="handle"
            validate={(val) => {
              if (!val.trim()) {
                return "Handle is required.";
              }
              return new Promise<string | undefined>((resolve) => {
                asyncResolveQueue.push(resolve);
                asyncCheckLog.set(`pending:${asyncResolveQueue.length}`);
              });
            }}
            render={(field) => (
              <FormItem testID="item-handle">
                <FormLabel>Async Handle</FormLabel>
                <FormControl>
                  <Input
                    testID="input-handle"
                    accessibilityLabel="Async handle input"
                    value={field.value()}
                    onChange={(e) => field.onChange(e.value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormMessage testID="msg-handle" />
              </FormItem>
            )}
          />

          {() =>
            showConditionalField() ? (
              <FormField
                form={blurForm}
                name="note"
                validate={(val) =>
                  val.trim().length < 2 ? "Conditional note too short." : undefined
                }
                render={(field) => (
                  <FormItem testID="item-note">
                    <FormLabel>Conditional Note</FormLabel>
                    <FormControl>
                      <Input
                        testID="input-note"
                        value={field.value()}
                        onChange={(e) => field.onChange(e.value)}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage testID="msg-note" />
                  </FormItem>
                )}
              />
            ) : null
          }

          <View class="flex flex-row flex-wrap items-center gap-2">
            <Button
              testID="btn-resolve-first-stale"
              label="Resolve 1st (Error)"
              size="sm"
              variant="neutral"
              onPress={() => asyncResolveQueue[0]?.("Stale handle error")}
            />
            <Button
              testID="btn-resolve-second-valid"
              label="Resolve 2nd (Valid)"
              size="sm"
              variant="neutral"
              onPress={() => asyncResolveQueue[1]?.(undefined)}
            />
            <Button
              testID="btn-blur-handle"
              label="Trigger Blur"
              size="sm"
              variant="neutral"
              onPress={() => {}}
            />
            <Button
              testID="btn-validate-note"
              label="Validate Note"
              size="sm"
              variant="neutral"
              onPress={() => void blurForm.validate("note")}
            />
            <Button
              testID="btn-toggle-note"
              label="Toggle Note Field"
              size="sm"
              variant="neutral"
              onPress={() => {
                showConditionalField.update((v) => !v);
                void blurForm.validate("note");
              }}
            />
          </View>
        </Form>

        {/* onChange async Standard Schema form */}
        <Form form={changeForm} testID="change-form">
          <FormField
            form={changeForm}
            name="code"
            render={(field) => (
              <FormItem testID="item-code">
                <FormLabel>Access Code (onChange)</FormLabel>
                <FormControl>
                  <Input
                    testID="input-code"
                    accessibilityLabel="Access code input"
                    value={field.value()}
                    onChange={(e) => field.onChange(e.value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormMessage testID="msg-code" />
              </FormItem>
            )}
          />
        </Form>

        {/* Controls for RTL and Palette */}
        <View class="flex flex-row flex-wrap items-center gap-2">
          <Button
            testID="btn-rtl"
            label="Toggle RTL"
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
          />
          <Button
            testID="btn-palette-emerald"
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
mount(FormFixture);
