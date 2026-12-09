import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Command,
  CommandDialog,
  CommandShortcut,
  type CommandItem,
} from "nsh-neobrutalism";

const DEMO_COMMANDS: CommandItem[] = [
  {
    id: "new-file",
    label: "Create New File",
    keywords: ["touch", "document"],
    group: "Files",
    shortcut: "mod+n",
  },
  {
    id: "open-terminal",
    label: "Open Terminal",
    keywords: ["shell", "console"],
    group: "Files",
    shortcut: "mod+j",
  },
  {
    id: "deploy-locked",
    label: "Deploy Production (Locked)",
    group: "Actions",
    disabled: true,
  },
  {
    id: "theme-blue",
    label: "Theme: Neobrutalist Blue",
    keywords: ["palette", "color"],
    group: "Preferences",
    checked: true,
  },
  {
    id: "settings",
    label: "Workspace Settings",
    keywords: ["config", "options"],
    group: "Preferences",
    shortcut: "mod+,",
  },
];

/** Isolated showcase demo for inline `Command` and modal `CommandDialog`. */
export function CommandDemo() {
  const inlineSelected = signal("none");
  const loading = signal(false);
  const dialogOpen = signal(false);
  const dialogSelected = signal("none");

  return (
    <View testID="demo-command" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Inline Command Menu</CardTitle>
          <CardDescription>
            Virtualized searchable list with grouped sections, shortcuts, checked items, and
            header/footer slots.
          </CardDescription>
        </CardHeader>

        <CardContent class="gap-4">
          <View class="flex flex-row flex-wrap items-center justify-between gap-2">
            <Text testID="demo-command-selected" class="text-sm font-bold text-foreground">
              {`Last selected: ${inlineSelected()}`}
            </Text>
            <Button
              testID="demo-command-loading-toggle"
              size="sm"
              variant="neutral"
              label={loading() ? "Stop Loading" : "Simulate Loading"}
              onPress={() => loading.update((v) => !v)}
            />
          </View>

          <View class="max-w-lg">
            <Command
              testID="demo-command-inline"
              accessibilityLabel="Workspace commands"
              placeholder="Type a command or search..."
              items={DEMO_COMMANDS}
              loading={loading()}
              header={
                <View class="border-b-2 border-border bg-background px-3 py-1.5">
                  <Text class="text-xs font-bold text-foreground">Quick Actions</Text>
                </View>
              }
              footer={
                <View class="flex flex-row items-center justify-between border-t-2 border-border bg-background px-3 py-1.5">
                  <Text class="text-xs font-medium text-foreground">
                    Use arrows to navigate, Enter to run
                  </Text>
                  <CommandShortcut class="text-foreground opacity-100">Esc</CommandShortcut>
                </View>
              }
              onSelect={({ id }) => inlineSelected.set(id)}
            />
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Command Dialog</CardTitle>
          <CardDescription>
            Centered modal command palette with autoFocus, optional Cmd/Ctrl+K shortcut, and
            Escape/selection dismissal.
          </CardDescription>
        </CardHeader>

        <CardContent class="gap-3">
          <Text testID="demo-command-dialog-selected" class="text-sm font-bold text-foreground">
            {`Dialog command: ${dialogSelected()}`}
          </Text>

          <View class="flex flex-row flex-wrap items-center gap-3">
            <Button
              testID="demo-command-dialog-trigger"
              label="Open Command Palette (Cmd+K)"
              onPress={() => dialogOpen.set(true)}
            />
          </View>

          <CommandDialog
            open={dialogOpen()}
            onOpenChange={dialogOpen.set}
            shortcut="mod+k"
            testID="demo-command-dialog"
            dialogTestID="demo-command-dialog-panel"
            title="Command Palette"
            description="Search available workspace commands."
            placeholder="Search commands..."
            items={DEMO_COMMANDS}
            onSelect={({ id }) => dialogSelected.set(id)}
          />
        </CardContent>
      </Card>
    </View>
  );
}
