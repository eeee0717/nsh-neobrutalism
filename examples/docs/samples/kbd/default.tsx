import { View } from "nsh";
import { Kbd } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex items-center gap-2">
      <Kbd>Ctrl</Kbd>
      <Kbd>⌘K</Kbd>
      <Kbd>Ctrl + B</Kbd>
    </View>
  );
}
