import { Picker, Text, View, signal } from "nsh";
import { Button, Label } from "nsh-neobrutalism";

export default function Example() {
  const selected = signal("No file chosen");
  const chooseFile = async () => {
    const [file] = await Picker.pickFiles();
    if (file) selected.set(file.name);
  };
  return (
    <View class="w-full max-w-64 gap-1.5">
      <Label onPress={chooseFile}>Picture</Label>
      <Button
        variant="neutral"
        accessibilityLabel="Choose file"
        onPress={chooseFile}
        class="w-full justify-start gap-1 px-3 shadow-none hover:translate-x-0 hover:translate-y-0"
      >
        <Text class="shrink-0 text-sm font-bold">Choose File</Text>
        <Text class="min-w-0 flex-1 text-sm font-medium line-clamp-1">{selected()}</Text>
      </Button>
    </View>
  );
}
