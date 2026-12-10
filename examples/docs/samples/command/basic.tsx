import { View, signal } from "nsh";
import { Button, CommandDialog } from "nsh-neobrutalism";

const commands = [
  { id: "calendar", label: "Calendar", group: "Suggestions" },
  { id: "search-emoji", label: "Search Emoji", group: "Suggestions" },
  { id: "calculator", label: "Calculator", group: "Suggestions" },
];
export default function Example() {
  const open = signal(false);
  return (
    <View class="items-center gap-2">
      <Button variant="neutral" label="Open Menu" onPress={() => open.set(true)} />
      <CommandDialog
        showCloseButton
        open={open()}
        onOpenChange={(next) => open.set(next)}
        items={commands}
        placeholder="Type a command or search..."
        onSelect={() => open.set(false)}
      />
    </View>
  );
}
