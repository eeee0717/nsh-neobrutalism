import { cleanup, Text } from "nsh";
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
  Input,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { username: "" } });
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
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Update your profile information below.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="username"
            validate={(value) => (/^\w{3,10}$/.test(value) ? undefined : "Enter a valid username.")}
            render={(field) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input
                    placeholder="shadcn"
                    value={field.value()}
                    onChange={({ value }) => field.onChange(value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormDescription>Use 3–10 letters, numbers, or underscores.</FormDescription>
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
