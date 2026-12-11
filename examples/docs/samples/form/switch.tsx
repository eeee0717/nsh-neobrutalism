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
  Switch,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { twoFactor: false } });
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
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>Manage your account security preferences.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="twoFactor"
            render={(field) => (
              <FormItem>
                <View class="flex-row items-center gap-4">
                  <View class="min-w-0 flex-1 gap-2">
                    <FormLabel>Multi-factor authentication</FormLabel>
                    <FormDescription>
                      Enable multi-factor authentication to secure your account.
                    </FormDescription>
                  </View>
                  <FormControl class="shrink-0">
                    <Switch
                      accessibilityLabel="Multi-factor authentication"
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
