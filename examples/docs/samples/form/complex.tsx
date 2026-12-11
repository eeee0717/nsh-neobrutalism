import { cleanup, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
  Select,
  Switch,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

const plans = [
  { id: "basic", title: "Basic", description: "For individuals and small teams" },
  { id: "pro", title: "Pro", description: "For businesses with higher demands" },
];
const addons = [
  { id: "analytics", title: "Analytics", description: "Advanced analytics and reporting" },
  { id: "backup", title: "Backup", description: "Automated daily backups" },
  { id: "support", title: "Priority Support", description: "24/7 premium customer support" },
];

export default function Example() {
  const form = createForm({
    defaultValues: {
      plan: "basic",
      billingPeriod: "",
      addons: [] as string[],
      emailNotifications: false,
    },
  });
  const toastManager = createToastManager();
  cleanup(() => toastManager.dispose());
  const submit = form.handleSubmit((values) => {
    toastManager.add({
      title: "You submitted the following values:",
      description: (
        <Text class="mt-2 rounded-(--radius) border-2 border-border bg-secondary p-3 font-mono text-xs">
          {JSON.stringify(values, null, 2)}
        </Text>
      ),
    });
  });
  return (
    <Form form={form} class="items-center">
      <Card class="w-full max-w-sm">
        <CardHeader class="border-b-2 border-border pb-6">
          <CardTitle>You're almost there!</CardTitle>
          <CardDescription>Choose your subscription plan and billing period.</CardDescription>
        </CardHeader>
        <CardContent class="gap-8">
          <FormField
            form={form}
            name="plan"
            render={(field) => (
              <FormItem>
                <FormLabel>Subscription Plan</FormLabel>
                <FormDescription>Choose your subscription plan.</FormDescription>
                <FormControl>
                  <RadioGroup value={field.value()} onValueChange={field.onChange} class="gap-3">
                    {plans.map((plan) => (
                      <RadioGroupItem
                        value={plan.id}
                        accessibilityLabel={plan.title}
                        class="flex-row-reverse items-start gap-4 rounded-(--radius) border-2 border-border bg-secondary p-4"
                      >
                        <View class="min-w-0 flex-1 gap-1.5">
                          <Text class="text-sm font-bold">{plan.title}</Text>
                          <Text class="text-sm">{plan.description}</Text>
                        </View>
                      </RadioGroupItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="billingPeriod"
            validate={(value) => value ? undefined : "Please select a billing period"}
            render={(field) => (
              <FormItem>
                <FormLabel>Billing Period</FormLabel>
                <FormControl>
                  <Select
                    value={field.value()}
                    placeholder="Select"
                    items={[
                      { value: "monthly", title: "Monthly" },
                      { value: "yearly", title: "Yearly" },
                    ]}
                    onChange={({ value }) => field.onChange(value ?? "")}
                  />
                </FormControl>
                <FormDescription>Choose how often you want to be billed.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="addons"
            validate={(value) => value.length ? undefined : "Please select at least one add-on"}
            render={(field) => (
              <FormItem>
                <FormLabel>Add-ons</FormLabel>
                <FormDescription>Select additional features you'd like to include.</FormDescription>
                <FormControl>
                  <View class="gap-1">
                    {addons.map((addon) => (
                      <Checkbox
                        class="items-start gap-3"
                        accessibilityLabel={addon.title}
                        checked={field.value().includes(addon.id)}
                        onChange={({ checked }) =>
                          field.onChange(
                            checked
                              ? [...field.value(), addon.id]
                              : field.value().filter((value) => value !== addon.id),
                          )
                        }
                      >
                        <View class="min-w-0 flex-1 gap-1">
                          <Text class="text-sm font-bold">{addon.title}</Text>
                          <Text class="text-sm">{addon.description}</Text>
                        </View>
                      </Checkbox>
                    ))}
                  </View>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="emailNotifications"
            render={(field) => (
              <FormItem>
                <View class="flex-row items-center gap-4">
                  <View class="min-w-0 flex-1 gap-2">
                    <FormLabel>Email Notifications</FormLabel>
                    <FormDescription>Receive email updates about your subscription</FormDescription>
                  </View>
                  <FormControl class="shrink-0">
                    <Switch
                      accessibilityLabel="Email notifications"
                      checked={field.value()}
                      onChange={({ checked }) => field.onChange(checked)}
                    />
                  </FormControl>
                </View>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
        <CardFooter class="flex-col flex-nowrap items-stretch gap-2 border-t-2 border-border pt-6">
          <Button
            label="Save Preferences"
            onPress={submit}
          />
          <Button
            variant="neutral"
            label="Reset"
            onPress={() => form.reset()}
          />
        </CardFooter>
      </Card>
      <Toaster manager={toastManager} overlayTestID="docs-toast-viewport" />
    </Form>
  );
}
