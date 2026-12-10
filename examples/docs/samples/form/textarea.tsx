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
  Textarea,
  createForm,
} from "nsh-neobrutalism";

export default function Example() {
  const form = createForm({ defaultValues: { about: "" } });
  const submitted = signal("");
  return (
    <Form form={form}>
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
                    minHeight={80}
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
