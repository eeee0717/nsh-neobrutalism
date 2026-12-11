import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import { CreditCard, Settings, User } from "nsh-icon-lucide";
import { Button, CommandDialog, CommandShortcut } from "nsh-neobrutalism";

const commands = [
  { id: "profile", label: "Profile", group: "Settings", shortcut: "mod+p" },
  { id: "billing", label: "Billing", group: "Settings", shortcut: "mod+b" },
  { id: "settings", label: "Settings", group: "Settings", shortcut: "mod+s" },
];
const icons = { profile: User, billing: CreditCard, settings: Settings };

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
        renderItem={(entry) => (
          <View class="flex-1 flex-row items-center gap-2">
            <Icon icon={icons[entry.id as keyof typeof icons]} size={20} />
            <Text class="flex-1 text-sm font-medium">{entry.label}</Text>
            <CommandShortcut>{entry.shortcutLabel}</CommandShortcut>
          </View>
        )}
      />
    </View>
  );
}
