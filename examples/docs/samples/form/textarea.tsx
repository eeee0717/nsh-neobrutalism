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
  Textarea,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { about: "" } });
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
          <CardTitle>Personalization</CardTitle>
          <CardDescription>
            Customize your experience by telling us more about yourself.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="about"
            validate={(value) =>
              value.length < 10 || value.length > 200 ? "Use 10–200 characters." : undefined
            }
            render={(field) => (
              <FormItem>
                <FormLabel>More about you</FormLabel>
                <FormControl>
                  <Textarea
                    minHeight={120}
                    placeholder="I'm a software engineer..."
                    value={field.value()}
                    onChange={({ value }) => field.onChange(value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormDescription>Tell us more about yourself.</FormDescription>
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
