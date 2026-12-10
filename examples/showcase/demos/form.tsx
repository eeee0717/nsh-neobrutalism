import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  createForm,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  RadioGroup,
  RadioGroupItem,
  Select,
  Switch,
  Textarea,
  type StandardSchemaV1,
} from "nsh-neobrutalism";

interface AccountFormValues {
  [key: string]: unknown;
  username: string;
  email: string;
  bio: string;
  role: string;
  plan: string;
  alerts: boolean;
  terms: boolean;
}

const accountSchema: StandardSchemaV1<AccountFormValues, AccountFormValues> = {
  "~standard": {
    version: 1,
    vendor: "showcase-schema",
    validate(raw) {
      const data = raw as AccountFormValues;
      const issues: Array<{
        message: string;
        path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
      }> = [];

      if (data.username.trim().length < 3) {
        issues.push({
          message: "Username must be at least 3 characters.",
          path: ["username"],
        });
      }
      if (!data.email.trim().includes("@")) {
        issues.push({
          message: "Enter a valid email address.",
          path: ["email"],
        });
      }
      if (data.bio.trim().length < 10) {
        issues.push({
          message: "Bio must be at least 10 characters.",
          path: ["bio"],
        });
      }
      if (!data.role) {
        issues.push({ message: "Select a workspace role.", path: ["role"] });
      }
      if (!data.terms) {
        issues.push({
          message: "Accept the terms to continue.",
          path: ["terms"],
        });
      }

      return issues.length > 0 ? { issues } : { value: data };
    },
  },
};

/**
 * Isolated showcase demo for `Form` demonstrating `createForm()`, Standard Schema v1
 * validation, field-level validators, `onSubmit` + `onChange` revalidation, and automatic
 * `invalid` / `accessibilityDescribedBy` propagation across all NSH form controls.
 */
export function FormDemo() {
  const statusMessage = signal("Fill in the form and submit to validate.");

  const form = createForm<AccountFormValues>({
    defaultValues: {
      username: "ada",
      email: "",
      bio: "Building native Neobrutalist apps.",
      role: "admin",
      plan: "pro",
      alerts: true,
      terms: false,
    },
    schema: accountSchema,
  });

  const onSubmit = form.handleSubmit(
    async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      statusMessage.set(
        `Saved profile for @${values.username} (${values.email}, plan: ${values.plan}).`,
      );
    },
    () => {
      statusMessage.set("Please resolve the highlighted validation errors.");
    },
  );

  return (
    <View testID="demo-form" class="gap-6">
      <Card class="max-w-xl">
        <CardHeader>
          <CardTitle>Validated Profile Form</CardTitle>
          <CardDescription>
            Zero-dependency createForm() with Standard Schema v1, default onSubmit + onChange revalidation, and automatic control propagation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form form={form}>
            <FormField
              form={form}
              name="username"
              validate={(val) =>
                val.trim().toLowerCase() === "admin"
                  ? "The handle 'admin' is reserved."
                  : undefined
              }
              render={(field) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input
                      testID="demo-form-username"
                      value={field.value()}
                      onChange={(e) => field.onChange(e.value)}
                      onBlur={field.onBlur}
                      placeholder="ada_lovelace"
                    />
                  </FormControl>
                  <FormDescription>
                    Public handle shown in workspace activity.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="email"
              render={(field) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      testID="demo-form-email"
                      value={field.value()}
                      onChange={(e) => field.onChange(e.value)}
                      onBlur={field.onBlur}
                      placeholder="ada@nsh.dev"
                    />
                  </FormControl>
                  <FormDescription>
                    Used for sign-in notices and billing alerts.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="bio"
              render={(field) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      testID="demo-form-bio"
                      value={field.value()}
                      onChange={(e) => field.onChange(e.value)}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <FormDescription>
                    Tell teammates what you work on.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="role"
              render={(field) => (
                <FormItem>
                  <FormLabel>Workspace Role</FormLabel>
                  <FormControl>
                    <Select
                      testID="demo-form-role"
                      value={field.value() || null}
                      onChange={(e) => field.onChange(e.value ?? "")}
                      placeholder="Choose role"
                      items={[
                        { value: "admin", title: "Admin" },
                        { value: "editor", title: "Editor" },
                        { value: "viewer", title: "Viewer" },
                      ]}
                    />
                  </FormControl>
                  <FormDescription>
                    Determines default project permissions.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="plan"
              render={(field) => (
                <FormItem>
                  <FormLabel>Billing Plan</FormLabel>
                  <FormControl>
                    <RadioGroup
                      orientation="horizontal"
                      value={field.value()}
                      onValueChange={(val) => field.onChange(val)}
                    >
                      <RadioGroupItem value="starter">Starter</RadioGroupItem>
                      <RadioGroupItem value="pro">Pro</RadioGroupItem>
                      <RadioGroupItem value="team">Team</RadioGroupItem>
                    </RadioGroup>
                  </FormControl>
                  <FormDescription>
                    Switch tiers anytime without losing history.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="alerts"
              render={(field) => (
                <FormItem class="flex-row items-center justify-between gap-4">
                  <View class="flex-1 gap-1">
                    <FormLabel>Security Alerts</FormLabel>
                    <FormDescription>
                      Notify immediately on new device sign-ins.
                    </FormDescription>
                  </View>
                  <FormControl>
                    <Switch
                      accessibilityLabel="Security alerts"
                      checked={field.value()}
                      onChange={(e) => field.onChange(e.checked)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              form={form}
              name="terms"
              render={(field) => (
                <FormItem>
                  <FormControl>
                    <Checkbox
                      checked={field.value()}
                      onChange={(e) => field.onChange(e.checked)}
                    >
                      I accept the workspace terms of service
                    </Checkbox>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Text class="text-xs font-bold text-foreground">
              {statusMessage()}
            </Text>
          </Form>
        </CardContent>

        <CardFooter>
          <Button
            label={form.isSubmitting() ? "Saving..." : "Save Profile"}
            size="sm"
            disabled={form.isSubmitting()}
            onPress={onSubmit}
          />
          <Button
            label="Reset"
            size="sm"
            variant="neutral"
            onPress={() => {
              form.reset();
              statusMessage.set("Form reset to default values.");
            }}
          />
        </CardFooter>
      </Card>
    </View>
  );
}
