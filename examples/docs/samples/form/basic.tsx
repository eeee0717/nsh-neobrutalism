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
  Input,
  Textarea,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { title: "", description: "" } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Bug Report</CardTitle>
          <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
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
                <FormControl>
                  <Textarea
                    minHeight={80}
                    placeholder="Describe the issue"
                    value={field.value()}
                    onChange={({ value }) => field.onChange(value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormDescription>
                  Include steps to reproduce, expected behavior, and what actually happened.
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
              label="Submit"
              onPress={form.handleSubmit((values) => submitted.set(JSON.stringify(values)))}
            />
          </View>
          {() => (submitted() ? <Text>{submitted()}</Text> : null)}
        </CardContent>
      </Card>
    </Form>
  );
}
