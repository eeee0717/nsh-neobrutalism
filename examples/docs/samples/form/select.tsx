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
  Select,
  createForm,
} from "nsh-neobrutalism";
const languages = [
  { value: "auto", title: "Auto" },
  { value: "en", title: "English" },
  { value: "es", title: "Spanish" },
  { value: "fr", title: "French" },
  { value: "de", title: "German" },
  { value: "it", title: "Italian" },
  { value: "zh", title: "Chinese" },
  { value: "ja", title: "Japanese" },
];
export default function Example() {
  const form = createForm({ defaultValues: { language: "auto" } });
  const submitted = signal("");
  return (
    <Form form={form}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Language Preferences</CardTitle>
          <CardDescription>Select your preferred spoken language.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="language"
            render={(field) => (
              <FormItem>
                <FormLabel>Spoken Language</FormLabel>
                <FormControl>
                  <Select
                    items={languages}
                    value={field.value()}
                    onChange={({ value }) => field.onChange(value ?? "auto")}
                    placeholder="Select"
                  />
                </FormControl>
                <FormDescription>For best results, select the language you speak.</FormDescription>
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
