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
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
  InputGroupText,
  Toaster,
  createForm,
  createToastManager,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { title: "", description: "" } });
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
          <CardTitle>Bug Report</CardTitle>
          <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
        </CardHeader>
        <CardContent class="gap-6">
          <FormField
            form={form}
            name="title"
            validate={(value) =>
              value.length < 5 || value.length > 32 ? "Use 5–32 characters." : undefined
            }
            render={(field) => (
              <FormItem>
                <FormLabel>Bug Title</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Login button not working on mobile"
                    value={field.value()}
                    onChange={({ value }) => field.onChange(value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            form={form}
            name="description"
            validate={(value) =>
              value.length < 20 || value.length > 100 ? "Use 20–100 characters." : undefined
            }
            render={(field) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <InputGroup class="flex-col flex-nowrap">
                  <FormControl class="w-full">
                    <InputGroupTextarea
                      minHeight={140}
                      class="w-full flex-none"
                      placeholder="I'm having an issue with the login button on mobile."
                      value={field.value()}
                      onChange={({ value }) => field.onChange(value)}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <InputGroupAddon align="block-end">
                    <InputGroupText>{`${field.value().length}/100 characters`}</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FormDescription>
                  Include steps to reproduce, expected behavior, and what actually happened.
                </FormDescription>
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
            label="Submit"
            onPress={submit}
          />
        </CardFooter>
      </Card>
      <Toaster manager={toastManager} overlayTestID="docs-toast-viewport" />
    </Form>
  );
}
