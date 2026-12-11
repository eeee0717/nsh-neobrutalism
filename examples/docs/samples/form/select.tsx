import { cleanup, Text, View, windowSize } from "nsh";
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
  Select,
  Toaster,
  createForm,
  createToastManager,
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
  const form = createForm({ defaultValues: { language: "" } });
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
  const stacked = () => windowSize().width < 540;
  return (
    <Form form={form} class="items-center">
      <Card class="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Language Preferences</CardTitle>
          <CardDescription>Select your preferred spoken language.</CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <FormField
            form={form}
            name="language"
            validate={(value) => value ? undefined : "Please select your spoken language."}
            render={(field) => (
              <FormItem class="gap-4">
                <View class={stacked() ? "gap-4" : "flex-row items-center gap-4"}>
                  <View class={stacked() ? "gap-2" : "min-w-0 flex-1 gap-2"}>
                    <FormLabel>Spoken Language</FormLabel>
                    <FormDescription>For best results, select the language you speak.</FormDescription>
                  </View>
                  <FormControl class={stacked() ? "w-full" : "w-[120px] shrink-0"}>
                    <Select
                      items={languages}
                      value={field.value()}
                      onChange={({ value }) => field.onChange(value ?? "")}
                      placeholder="Select"
                    />
                  </FormControl>
                </View>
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
