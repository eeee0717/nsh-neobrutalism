import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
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
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { plan: "starter" } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Subscription Plan</CardTitle>
          <CardDescription>See pricing and features for each plan.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="plan"
            render={(field) => (
              <FormItem>
                <FormLabel>Plan</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value()} onValueChange={field.onChange}>
                    <RadioGroupItem value="starter">Starter (100K tokens/month)</RadioGroupItem>
                    <RadioGroupItem value="pro">Pro (1M tokens/month)</RadioGroupItem>
                    <RadioGroupItem value="enterprise">
                      Enterprise (Unlimited tokens)
                    </RadioGroupItem>
                  </RadioGroup>
                </FormControl>
                <FormDescription>
                  You can upgrade or downgrade your plan at any time.
                </FormDescription>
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
