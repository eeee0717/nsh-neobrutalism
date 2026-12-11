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
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";
const options = [
  { value: "push", title: "Push notifications" },
  { value: "email", title: "Email notifications" },
];
export default function Example() {
  const form = createForm({ defaultValues: { responses: true, tasks: [] as string[] } });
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
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences.</CardDescription>
        </CardHeader>
        <CardContent class="gap-8">
          <FormField
            form={form}
            name="responses"
            render={(field) => (
              <FormItem>
                <FormLabel>Responses</FormLabel>
                <FormDescription>
                  Get notified for requests that take time, like research or image generation.
                </FormDescription>
                <FormControl>
                  <Checkbox
                    checked={field.value()}
                    disabled
                  >
                    Push notifications
                  </Checkbox>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="tasks"
            validate={(value) =>
              value.length ? undefined : "Select at least one notification type."
            }
            render={(field) => (
              <FormItem>
                <FormLabel>Tasks</FormLabel>
                <FormDescription>Get notified when tasks you've created have updates.</FormDescription>
                <FormControl>
                  <View class="gap-2">
                    {options.map((option) => (
                      <Checkbox
                        checked={field.value().includes(option.value)}
                        onChange={({ checked }) =>
                          field.onChange(
                            checked
                              ? [...field.value(), option.value]
                              : field.value().filter((value) => value !== option.value),
                          )
                        }
                      >
                        {option.title}
                      </Checkbox>
                    ))}
                  </View>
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
