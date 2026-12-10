import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { emails: [{ id: 1, address: "" }] } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Contact Emails</CardTitle>
          <CardDescription>Manage your contact email addresses.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="emails"
            validate={(rows) =>
              rows.every((row) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.address))
                ? undefined
                : "Enter a valid email address for each row."
            }
            render={(field) => (
              <FormItem>
                <FormLabel>Email Addresses</FormLabel>
                <FormDescription>
                  Add up to 5 email addresses where we can contact you.
                </FormDescription>
                <Each of={field.value()} key={(row) => row.id}>
                  {(row) => (
                    <View class="flex-row items-center gap-2">
                      <Input
                        accessibilityLabel="Email address"
                        class="flex-1"
                        placeholder="name@example.com"
                        value={row().address}
                        onChange={({ value }) =>
                          field.onChange(
                            field
                              .value()
                              .map((item) =>
                                item.id === row().id ? { ...item, address: value } : item,
                              ),
                          )
                        }
                      />
                      <Button
                        size="sm"
                        disabled={field.value().length === 1}
                        label="Remove"
                        onPress={() =>
                          field.onChange(field.value().filter((item) => item.id !== row().id))
                        }
                      />
                    </View>
                  )}
                </Each>
                <Button
                  variant="neutral"
                  label="Add Email Address"
                  disabled={field.value().length >= 5}
                  onPress={() =>
                    field.onChange([
                      ...field.value(),
                      { id: Math.max(...field.value().map((item) => item.id)) + 1, address: "" },
                    ])
                  }
                />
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
