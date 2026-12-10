import { Text, View, signal } from "nsh";
import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { username: "" } });
  const saved = signal("");
  return (
    <Form form={form}>
      <View class="w-full max-w-sm gap-3">
        <FormField
          form={form}
          name="username"
          validate={(value) => (value.trim() ? undefined : "Enter username")}
          render={(field) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input
                  value={field.value()}
                  onChange={({ value }) => field.onChange(value)}
                  onBlur={field.onBlur}
                  placeholder="ekmas"
                />
              </FormControl>
              <FormDescription>This is your public display name.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          label="Submit"
          onPress={form.handleSubmit((values) => saved.set(`Saved: ${values.username}`))}
        />
        <Text>{saved()}</Text>
      </View>
    </Form>
  );
}
