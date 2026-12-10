import { Text, View, signal } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "nsh-icon-lucide";
import { CommandDialog, CommandShortcut } from "nsh-neobrutalism";

const commands = [
  { id: "calendar", label: "Calendar", group: "Suggestions" },
  { id: "search-emoji", label: "Search Emoji", group: "Suggestions" },
  { id: "calculator", label: "Calculator", group: "Suggestions" },
  { id: "profile", label: "Profile", group: "Settings", shortcut: "mod+p" },
  { id: "billing", label: "Billing", group: "Settings", shortcut: "mod+b" },
  { id: "settings", label: "Settings", group: "Settings", shortcut: "mod+s" },
];
const icons = { calendar: Calendar, "search-emoji": Smile, calculator: Calculator, profile: User, billing: CreditCard, settings: Settings };

export default function Example() {
  const open = signal(false);

  return (
    <View class="flex-row items-center gap-1">
      <Text class="text-sm">Press</Text>
      <Button class="h-5 flex-row items-center gap-1 rounded-(--radius) border-2 border-border bg-primary px-1.5 focus-visible:ring-2" accessibilityLabel="Open command palette" onPress={() => open.set(true)}>
        <Text class="font-mono text-xs font-bold">⌘</Text><Text class="font-mono text-[10px] font-bold">J</Text>
      </Button>
      <CommandDialog
        shortcut="mod+j"
        showCloseButton
        open={open()}
        onOpenChange={(next) => open.set(next)}
        items={commands}
        placeholder="Type a command or search..."
        renderItem={(entry) => (
          <View class="flex-1 flex-row items-center gap-2">
            <Icon icon={icons[entry.id as keyof typeof icons]} size={20} />
            <Text class="flex-1 text-sm font-medium">{entry.label}</Text>
            {entry.shortcutLabel && <CommandShortcut>{entry.shortcutLabel}</CommandShortcut>}
          </View>
        )}
      />
    </View>
  );
}
