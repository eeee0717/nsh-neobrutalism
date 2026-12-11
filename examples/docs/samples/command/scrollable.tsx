import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import {
  Bell, Calculator, Calendar, ClipboardPaste, Code, Copy, CreditCard, FileText,
  Folder, FolderPlus, HelpCircle, Home, Image, Inbox, LayoutGrid, List, Plus,
  Scissors, Settings, Trash, User, ZoomIn, ZoomOut,
} from "nsh-icon-lucide";
import { Button, CommandDialog, CommandShortcut } from "nsh-neobrutalism";

const sections = [
  ["Navigation", [
    ["Home", Home, "⌘H"], ["Inbox", Inbox, "⌘I"],
    ["Documents", FileText, "⌘D"], ["Folders", Folder, "⌘F"],
  ]],
  ["Actions", [
    ["New File", Plus, "⌘N"], ["New Folder", FolderPlus, "⇧⌘N"],
    ["Copy", Copy, "⌘C"], ["Cut", Scissors, "⌘X"], ["Paste", ClipboardPaste, "⌘V"], ["Delete", Trash, "⌫"],
  ]],
  ["View", [
    ["Grid View", LayoutGrid], ["List View", List], ["Zoom In", ZoomIn, "⌘+"], ["Zoom Out", ZoomOut, "⌘-"],
  ]],
  ["Account", [
    ["Profile", User, "⌘P"], ["Billing", CreditCard, "⌘B"], ["Settings", Settings, "⌘S"],
    ["Notifications", Bell], ["Help & Support", HelpCircle],
  ]],
  ["Tools", [
    ["Calculator", Calculator], ["Calendar", Calendar], ["Image Editor", Image], ["Code Editor", Code],
  ]],
] as const;

const commands = sections.flatMap(([group, entries]) =>
  entries.map(([label, icon, shortcut]) => ({ id: label, label, group, icon, shortcut })),
);
const byId = new Map(commands.map((command) => [String(command.id), command]));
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
        renderItem={(entry) => {
          const command = byId.get(entry.id);
          return (
            <View class="flex-1 flex-row items-center gap-2">
              {command && <Icon icon={command.icon} size={20} />}
              <Text class="flex-1 text-sm font-medium">{entry.label}</Text>
              {command?.shortcut && <CommandShortcut>{command.shortcut}</CommandShortcut>}
            </View>
          );
        }}
      />
    </View>
  );
}
