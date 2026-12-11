import { cleanup, Text } from "nsh";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { emails: [{ id: 1, address: "" }, { id: 2, address: "" }] } });
  const toastManager = createToastManager();
  cleanup(() => toastManager.dispose());
  const submit = form.handleSubmit((values) => {
    toastManager.add({
      title: "You submitted the following values:",
      description: (
        <Text class="mt-2 rounded-(--radius) border-2 border-border bg-secondary p-3 font-mono text-xs">
          {JSON.stringify({ emails: values.emails.map(({ address }) => ({ address })) }, null, 2)}
        </Text>
      ),
    });
  });
  return (
    <Form form={form} class="items-center">
      <Card class="w-full max-w-md">
        <CardHeader class="border-b-2 border-border pb-6">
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
              <FormItem class="gap-4">
                <FormItem>
                  <FormLabel>Email Addresses</FormLabel>
                  <FormDescription>
                    Add up to 5 email addresses where we can contact you.
                  </FormDescription>
                </FormItem>
                <Each of={field.value()} key={(row) => row.id}>
                  {(row) => (
                    <InputGroup>
                      <InputGroupInput
                        accessibilityLabel="Email address"
                        placeholder="name@example.com"
                        keyboardType="email-address"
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
                      {() => field.value().length > 1 ? (
                        <InputGroupAddon align="inline-end" class="pe-1">
                          <InputGroupButton
                            size="icon-xs"
                            accessibilityLabel="Remove email address"
                            onPress={() =>
                              field.onChange(field.value().filter((item) => item.id !== row().id))
                            }
                          >
                            <Icon icon={X} size={16} />
                          </InputGroupButton>
                        </InputGroupAddon>
                      ) : null}
                    </InputGroup>
                  )}
                </Each>
                <Button
                  variant="neutral"
                  size="sm"
                  class="self-start"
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
        </CardContent>
        <CardFooter class="gap-2 border-t-2 border-border pt-6">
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
