import { Picker, Text, View, signal } from "nsh";
import { Button, Label } from "nsh-neobrutalism";

export default function Example() {
  const selected = signal("No file chosen");
  return (
    <View class="w-full max-w-64 gap-2">
      <Label>Picture</Label>
      <Button
        variant="neutral"
        label="Choose file"
        onPress={async () => {
          const [file] = await Picker.pickFiles({
            filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp"] }],
          });
          if (file) selected.set(file.name);
        }}
      />
      <Text>{selected()}</Text>
    </View>
  );
}
