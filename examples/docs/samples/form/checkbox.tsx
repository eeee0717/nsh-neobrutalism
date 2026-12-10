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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  createForm,
} from "nsh-neobrutalism";
const options = [
  { value: "push", title: "Push notifications" },
  { value: "email", title: "Email notifications" },
];
export default function Example() {
  const form = createForm({ defaultValues: { responses: true, tasks: ["push"] } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="responses"
            render={(field) => (
              <FormItem>
                <FormLabel>Responses</FormLabel>
                <FormControl>
                  <Checkbox
                    checked={field.value()}
                    onChange={({ checked }) => field.onChange(checked)}
                  >
                    Push notifications
                  </Checkbox>
                </FormControl>
                <FormDescription>Get notified for requests that take time.</FormDescription>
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
                <FormDescription>Get notified when your tasks have updates.</FormDescription>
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
