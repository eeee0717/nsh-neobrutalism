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
  Switch,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { twoFactor: false } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>Manage your account security preferences.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="twoFactor"
            render={(field) => (
              <FormItem>
                <FormLabel>Multi-factor authentication</FormLabel>
                <FormControl>
                  <Switch
                    accessibilityLabel="Multi-factor authentication"
                    checked={field.value()}
                    onChange={({ checked }) => field.onChange(checked)}
                  />
                </FormControl>
                <FormDescription>
                  Enable multi-factor authentication to secure your account.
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
