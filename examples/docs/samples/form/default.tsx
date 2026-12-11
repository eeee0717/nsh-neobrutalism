import { View } from "nsh";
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
  const submit = form.handleSubmit((values) => console.log(values));
  return (
    <Form form={form} class="items-center">
      <View class="w-full max-w-[213px] gap-8">
        <FormField
          form={form}
          name="username"
          validate={(value) => (value.trim().length >= 2 ? undefined : "Username must be at least 2 characters.")}
          render={(field) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input
                  value={field.value()}
                  onChange={({ value }) => field.onChange(value)}
                  onBlur={field.onBlur}
                  onSubmit={submit}
                  placeholder="ekmas"
                />
              </FormControl>
              <FormDescription class="whitespace-nowrap">This is your public display name.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          label="Submit"
          class="self-start"
          onPress={submit}
        />
      </View>
    </Form>
  );
}
