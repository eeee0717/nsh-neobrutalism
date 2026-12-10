import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
  Select,
  Switch,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({
    defaultValues: {
      plan: "basic",
      billingPeriod: "monthly",
      addons: [] as string[],
      emailNotifications: false,
    },
  });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>You're almost there!</CardTitle>
          <CardDescription>Choose your subscription plan and billing period.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="plan"
            render={(field) => (
              <FormItem>
                <FormLabel>Subscription Plan</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value()} onValueChange={field.onChange}>
                    <RadioGroupItem value="basic">Basic</RadioGroupItem>
                    <RadioGroupItem value="pro">Pro</RadioGroupItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="billingPeriod"
            render={(field) => (
              <FormItem>
                <FormLabel>Billing Period</FormLabel>
                <FormControl>
                  <Select
                    value={field.value()}
                    items={[
                      { value: "monthly", title: "Monthly" },
                      { value: "yearly", title: "Yearly" },
                    ]}
                    onChange={({ value }) => field.onChange(value ?? "monthly")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="addons"
            render={(field) => (
              <FormItem>
                <FormLabel>Add-ons</FormLabel>
                <FormControl>
                  <View class="gap-2">
                    {["Analytics", "Backup", "Priority Support"].map((addon) => (
                      <Checkbox
                        checked={field.value().includes(addon)}
                        onChange={({ checked }) =>
                          field.onChange(
                            checked
                              ? [...field.value(), addon]
                              : field.value().filter((value) => value !== addon),
                          )
                        }
                      >
                        {addon}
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
                <FormLabel>Email Notifications</FormLabel>
                <FormControl>
                  <Switch
                    accessibilityLabel="Email notifications"
                    checked={field.value()}
                    onChange={({ checked }) => field.onChange(checked)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <View class="flex-row gap-2">
            <Button
              variant="neutral"
              label="Reset"
              onPress={() => {
                form.reset();
                submitted.set("");
              }}
            />
            <Button
              label="Save"
              onPress={form.handleSubmit((values) => submitted.set(JSON.stringify(values)))}
            />
          </View>
          {() => (submitted() ? <Text>{submitted()}</Text> : null)}
        </CardContent>
      </Card>
    </Form>
  );
}
