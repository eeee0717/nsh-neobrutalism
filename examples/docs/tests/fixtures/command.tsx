import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { Sparkles, Terminal } from "nsh-icon-lucide";
import {
  Command,
  CommandDialog,
  CommandShortcut,
  type CommandEntry,
  type CommandItem,
  type CommandRef,
} from "nsh-neobrutalism/command";
import { applyPalette } from "nsh-neobrutalism/theme";

const COMMAND_ITEMS: CommandItem[] = [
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
    id: "locked-deploy",
    label: "Deploy Production (Locked)",
    group: "Actions",
    disabled: true,
  },
  {
    id: "theme-blue",
    label: "Theme: Neobrutalist Blue",
    keywords: ["palette", "color"],
    group: "Settings",
    checked: true,
  },
  {
    id: "settings",
    label: "Preferences",
    keywords: ["config", "options"],
    group: "Settings",
    shortcut: "mod+,",
  },
];

function CommandFixture() {
  const selectedId = signal("none");
  const highlightedId = signal("none");
  const queryText = signal("");
  const cancelCount = signal(0);
  const loading = signal(false);
  const matchedCount = signal(-1);
  const paletteLabel = signal("green");
  const dialogOpen = signal(false);
  const dialogSelected = signal("none");
  const dialogCancelCount = signal(0);
  const stayOpen = signal(false);
  const staySelected = signal("none");

  let cmdRef: CommandRef | undefined;

  return (
    <Scroll class="flex-1 bg-secondary p-4">
      <View class="gap-4 max-w-xl pb-8">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="cmd-selected-log" class="text-xs font-bold text-foreground">
            {`Selected: ${selectedId()}`}
          </Text>
          <Text testID="cmd-highlight-log" class="text-xs font-bold text-foreground">
            {`Highlighted: ${highlightedId()}`}
          </Text>
          <Text testID="cmd-query-log" class="text-xs font-bold text-foreground">
            {`Query: ${queryText()}`}
          </Text>
          <Text testID="cmd-cancel-log" class="text-xs font-bold text-foreground">
            {`CancelCount: ${cancelCount()}`}
          </Text>
          <Text testID="cmd-matched-log" class="text-xs font-bold text-foreground">
            {`Matched: ${matchedCount()}`}
          </Text>
          <Text testID="cmd-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Text testID="cmd-dialog-open-log" class="text-xs font-bold text-foreground">
            {`DialogOpen: ${dialogOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="cmd-dialog-selected-log" class="text-xs font-bold text-foreground">
            {`DialogSelected: ${dialogSelected()}`}
          </Text>
          <Text testID="cmd-dialog-cancel-log" class="text-xs font-bold text-foreground">
            {`DialogCancel: ${dialogCancelCount()}`}
          </Text>
          <Text testID="cmd-stay-selected-log" class="text-xs font-bold text-foreground">
            {`StaySelected: ${staySelected()}`}
          </Text>
        </View>

        <View class="flex flex-row flex-wrap gap-2">
          <BaseButton
            testID="cmd-dialog-trigger"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-xs font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onPress={() => dialogOpen.set(true)}
          >
            Open Command Dialog
          </BaseButton>
          <BaseButton
            testID="cmd-dialog-stay-trigger"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onPress={() => stayOpen.set(true)}
          >
            Open Stay Dialog
          </BaseButton>
        </View>

        <Command
          ref={(r) => {
            cmdRef = r;
          }}
          testID="cmd-inline"
          accessibilityLabel="Workspace commands"
          searchAccessibilityLabel="Search workspace commands"
          placeholder="Search commands..."
          items={COMMAND_ITEMS}
          loading={loading()}
          header={
            <View testID="cmd-header" class="px-3 py-1.5 border-b-2 border-border bg-background">
              <Text class="text-xs font-bold text-foreground">Quick Actions</Text>
            </View>
          }
          footer={
            <View testID="cmd-footer" class="px-3 py-1.5 border-t-2 border-border bg-background flex flex-row justify-between">
              <Text class="text-xs font-medium text-foreground">Navigate with arrows</Text>
              <CommandShortcut class="text-foreground opacity-100">Enter</CommandShortcut>
            </View>
          }
          onSelect={({ id }) => selectedId.set(id)}
          onHighlightChange={({ highlighted }) => highlightedId.set(highlighted ?? "none")}
          onQueryChange={({ query }) => queryText.set(query)}
          onCancel={() => cancelCount.update((n) => n + 1)}
        />

        <View class="flex flex-row flex-wrap gap-2">
          <BaseButton
            testID="cmd-toggle-loading"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold"
            onPress={() => loading.update((v) => !v)}
          >
            Toggle Loading
          </BaseButton>
          <BaseButton
            testID="cmd-ref-focus"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold"
            onPress={() => cmdRef?.focus()}
          >
            Ref Focus
          </BaseButton>
          <BaseButton
            testID="cmd-ref-highlight"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold"
            onPress={() => cmdRef?.highlight("settings")}
          >
            Ref Highlight
          </BaseButton>
          <BaseButton
            testID="cmd-ref-count"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold"
            onPress={() => {
              void cmdRef?.matchedCount().then((n) => matchedCount.set(n));
            }}
          >
            Ref Count
          </BaseButton>
          <BaseButton
            testID="cmd-palette-emerald"
            class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            Switch Emerald
          </BaseButton>
        </View>

        <CommandDialog
          open={dialogOpen()}
          onOpenChange={dialogOpen.set}
          shortcut="mod+k"
          testID="cmd-dialog"
          dialogTestID="cmd-dialog-panel"
          backdropTestID="cmd-dialog-backdrop"
          title="Global Command Menu"
          description="Search commands and jump to actions."
          searchAccessibilityLabel="Search global commands"
          placeholder="Type a command..."
          items={COMMAND_ITEMS}
          onSelect={({ id }) => dialogSelected.set(id)}
          onCancel={() => dialogCancelCount.update((n) => n + 1)}
        />

        <CommandDialog
          open={stayOpen()}
          onOpenChange={stayOpen.set}
          closeOnSelect={false}
          showCloseButton
          closeButtonTestID="cmd-dialog-close-btn"
          testID="cmd-dialog-stay"
          dialogTestID="cmd-dialog-stay-panel"
          backdropTestID="cmd-dialog-stay-backdrop"
          title="Persistent Command Menu"
          description="Stays open after selection."
          searchAccessibilityLabel="Search persistent commands"
          items={COMMAND_ITEMS}
          onSelect={({ id }) => staySelected.set(id)}
        />

        <Command
          testID="cmd-custom"
          accessibilityLabel="Custom command slots"
          searchable={false}
          items={[
            { id: "alpha", label: "Alpha Run", shortcut: "mod+1" },
            { id: "beta", label: "Beta Build", checked: true },
          ]}
          searchPrefix={<Icon icon={Terminal} size={16} />}
          checkIcon={<Icon icon={Sparkles} size={14} />}
          renderItem={(entry: CommandEntry) => (
            <View class="flex flex-row items-center justify-between gap-2 flex-1">
              <Text class="text-sm font-bold text-primary-foreground group-focus:text-foreground">
                {`Custom: ${entry.label}`}
              </Text>
              {entry.shortcutLabel ? (
                <CommandShortcut>{entry.shortcutLabel}</CommandShortcut>
              ) : null}
            </View>
          )}
          onSelect={({ id }) => selectedId.set(id)}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(CommandFixture);
