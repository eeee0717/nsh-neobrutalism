import { cleanup, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

const plans = [
  { id: "starter", title: "Starter (100K tokens/month)", description: "For everyday use with basic features." },
  { id: "pro", title: "Pro (1M tokens/month)", description: "For advanced AI usage with more features." },
  { id: "enterprise", title: "Enterprise (Unlimited tokens)", description: "For large teams and heavy usage." },
];

export default function Example() {
  const form = createForm({ defaultValues: { plan: "" } });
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
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Subscription Plan</CardTitle>
          <CardDescription>See pricing and features for each plan.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="plan"
            validate={(value) => value ? undefined : "You must select a subscription plan to continue."}
            render={(field) => (
              <FormItem>
                <FormLabel>Plan</FormLabel>
                <FormDescription>
                  You can upgrade or downgrade your plan at any time.
                </FormDescription>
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
        </CardContent>
        <CardFooter class="gap-2">
          <Button
            variant="neutral"
            label="Reset"
            onPress={() => form.reset()}
          />
          <Button
            label="Save"
            onPress={submit}
          />
        </CardFooter>
      </Card>
      <Toaster manager={toastManager} overlayTestID="docs-toast-viewport" />
    </Form>
  );
}
