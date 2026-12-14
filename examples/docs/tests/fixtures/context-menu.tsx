import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowRight, Star } from "nsh-icon-lucide";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "nsh-neobrutalism/context-menu";
import { applyPalette } from "nsh-neobrutalism/theme";

function ContextMenuFixture() {
  const lastAction = signal("none");
  const keepOpenCount = signal(0);
  const openState = signal("closed");
  const subOpenState = signal("closed");
  const controlledOpen = signal(false);
  const cancelCount = signal(0);
  const disabledOpenCount = signal(0);
  const showBookmarks = signal(true);
  const showFullUrls = signal(false);
  const radioPerson = signal("pedro");
  const uncontrolledRadioLog = signal("compact");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-4xl">
        <View class="flex flex-row flex-wrap items-center justify-between gap-2">
          <View class="flex flex-row flex-wrap gap-x-4 gap-y-1 flex-1">
            <Text testID="action-log" class="text-xs font-bold text-foreground">
              {`Action: ${lastAction()}`}
            </Text>
            <Text testID="keep-open-log" class="text-xs font-bold text-foreground">
              {`KeepOpen: ${keepOpenCount()}`}
            </Text>
            <Text testID="open-log" class="text-xs font-bold text-foreground">
              {`Open: ${openState()}`}
            </Text>
            <Text testID="sub-open-log" class="text-xs font-bold text-foreground">
              {`SubOpen: ${subOpenState()}`}
            </Text>
            <Text testID="controlled-open-log" class="text-xs font-bold text-foreground">
              {`ControlledOpen: ${controlledOpen() ? "open" : "closed"}`}
            </Text>
            <Text testID="cancel-log" class="text-xs font-bold text-foreground">
              {`Cancels: ${cancelCount()}`}
            </Text>
            <Text testID="disabled-open-log" class="text-xs font-bold text-foreground">
              {`DisabledOpenCount: ${disabledOpenCount()}`}
            </Text>
            <Text testID="checkbox-log" class="text-xs font-bold text-foreground">
              {`Bookmarks: ${showBookmarks() ? "on" : "off"} | FullUrls: ${showFullUrls() ? "on" : "off"}`}
            </Text>
            <Text testID="radio-log" class="text-xs font-bold text-foreground">
              {`Person: ${radioPerson()} | Density: ${uncontrolledRadioLog()}`}
            </Text>
            <Text testID="palette-log" class="text-xs font-bold text-foreground">
              {`Palette: ${paletteLabel()}`}
            </Text>
          </View>
          <View class="flex flex-row items-center gap-2">
            <Button
              testID="open-controlled-btn"
              class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-xs font-bold"
              onPress={() => controlledOpen.set(true)}
            >
              <Text class="text-xs font-bold text-primary-foreground">
                Open Controlled
              </Text>
            </Button>
            <Button
              testID="palette-emerald"
              class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-medium"
              onPress={() => {
                applyPalette("emerald");
                paletteLabel.set("emerald");
              }}
            >
              <Text class="text-xs font-medium text-foreground">
                Switch Emerald
              </Text>
            </Button>
            <Button
              testID="outside-target"
              class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-medium"
              onPress={() => lastAction.set("outside")}
            >
              <Text class="text-xs font-medium text-foreground">Outside</Text>
            </Button>
          </View>
        </View>

        <View class="flex flex-row flex-wrap items-start gap-3">
          <ContextMenu
            testID="context-basic"
            onOpenChange={({ open }) => openState.set(open ? "open" : "closed")}
            trigger={
              <View
                testID="trigger-basic"
                class="w-44 h-24 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-3"
              >
                <Text class="text-sm font-bold text-foreground">
                  Right-click canvas
                </Text>
              </View>
            }
          >
            <ContextMenuLabel testID="menu-label">Canvas Actions</ContextMenuLabel>
            <ContextMenuSeparator testID="menu-sep" />
            <ContextMenuGroup testID="menu-group">
              <ContextMenuItem
                testID="item-back"
                onSelect={() => lastAction.set("back")}
              >
                Back
                <ContextMenuShortcut testID="shortcut-back">⌘[</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem
                testID="item-disabled"
                disabled
                onSelect={() => lastAction.set("disabled")}
              >
                Forward
              </ContextMenuItem>
              <ContextMenuItem
                testID="item-keep-open"
                inset
                closeOnSelect={false}
                onSelect={() => keepOpenCount.update((c) => c + 1)}
              >
                Reload
              </ContextMenuItem>
            </ContextMenuGroup>
            <ContextMenuSeparator />
            <ContextMenuSub
              testID="sub-more"
              onOpenChange={({ open }) => subOpenState.set(open ? "open" : "closed")}
              trigger={
                <ContextMenuSubTrigger testID="sub-more-trigger">
                  More Tools
                </ContextMenuSubTrigger>
              }
            >
              <ContextMenuSubContent testID="sub-more-content">
                <ContextMenuItem
                  testID="sub-item-save"
                  onSelect={() => lastAction.set("save-page")}
                >
                  Save Page As…
                </ContextMenuItem>
                <ContextMenuItem
                  testID="sub-item-shortcut"
                  onSelect={() => lastAction.set("create-shortcut")}
                >
                  Create Shortcut…
                </ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuSub
              testID="sub-custom-icon"
              trigger={
                <ContextMenuSubTrigger
                  testID="sub-custom-trigger"
                  icon={<Icon icon={ArrowRight} size={14} />}
                >
                  Share To
                </ContextMenuSubTrigger>
              }
            >
              <ContextMenuItem
                testID="sub-item-copy-link"
                onSelect={() => lastAction.set("share-link")}
              >
                Copy Link
              </ContextMenuItem>
            </ContextMenuSub>
            <ContextMenuSub
              testID="sub-disabled"
              disabled
              trigger={
                <ContextMenuSubTrigger testID="sub-disabled-trigger">
                  Disabled Submenu
                </ContextMenuSubTrigger>
              }
            >
              <ContextMenuItem
                testID="sub-disabled-item"
                onSelect={() => lastAction.set("sub-disabled")}
              >
                Should Not Show
              </ContextMenuItem>
            </ContextMenuSub>
            <ContextMenuSub
              testID="sub-trigger-disabled"
              trigger={
                <ContextMenuSubTrigger
                  testID="sub-trigger-disabled-trigger"
                  disabled
                >
                  Trigger Disabled Sub
                </ContextMenuSubTrigger>
              }
            >
              <ContextMenuItem
                testID="sub-trigger-disabled-item"
                onSelect={() => lastAction.set("sub-trigger-disabled")}
              >
                Should Not Open
              </ContextMenuItem>
            </ContextMenuSub>
            <ContextMenuSeparator />
            <ContextMenuItem
              testID="item-delete"
              variant="destructive"
              onSelect={() => lastAction.set("delete")}
            >
              Delete Canvas
            </ContextMenuItem>
          </ContextMenu>

          <ContextMenu
            testID="context-controlled"
            open={controlledOpen()}
            onOpenChange={({ open }) => controlledOpen.set(open)}
            onCancel={() => cancelCount.update((c) => c + 1)}
            trigger={
              <View
                testID="trigger-controlled"
                class="w-44 h-24 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-3"
              >
                <Text class="text-sm font-bold text-foreground">
                  Controlled target
                </Text>
              </View>
            }
          >
            <ContextMenuItem
              testID="controlled-item-leading-disabled"
              disabled
              onSelect={() => lastAction.set("leading-disabled")}
            >
              Unavailable Action
            </ContextMenuItem>
            <ContextMenuItem
              testID="controlled-item-copy"
              onSelect={() => lastAction.set("controlled-copy")}
            >
              Copy Selection
            </ContextMenuItem>
            <ContextMenuItem
              testID="controlled-item-mid-disabled"
              disabled
              onSelect={() => lastAction.set("mid-disabled")}
            >
              Paste (Disabled)
            </ContextMenuItem>
            <ContextMenuItem
              testID="controlled-item-duplicate"
              onSelect={() => lastAction.set("controlled-duplicate")}
            >
              Duplicate
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              testID="controlled-item-archive"
              variant="destructive"
              onSelect={() => lastAction.set("controlled-archive")}
            >
              Archive
            </ContextMenuItem>
          </ContextMenu>

          <ContextMenu
            testID="context-choices"
            trigger={
              <View
                testID="trigger-choices"
                class="w-44 h-24 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-3"
              >
                <Text class="text-sm font-bold text-foreground">
                  Right-click choices
                </Text>
              </View>
            }
          >
            <ContextMenuLabel>View Options</ContextMenuLabel>
            <ContextMenuSeparator />
            <ContextMenuCheckboxItem
              testID="check-bookmarks"
              checked={showBookmarks()}
              closeOnSelect={false}
              onCheckedChange={(checked) => showBookmarks.set(checked)}
            >
              Show Bookmarks Bar
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              testID="check-urls"
              checked={showFullUrls()}
              closeOnSelect={false}
              indicator={<Icon icon={Star} size={14} />}
              onCheckedChange={(checked) => showFullUrls.set(checked)}
            >
              Show Full URLs
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              testID="check-uncontrolled"
              defaultChecked={false}
              closeOnSelect={false}
            >
              Show Grid
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              testID="check-disabled"
              checked
              disabled
            >
              Locked Setting
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuLabel>People</ContextMenuLabel>
            <ContextMenuRadioGroup
              testID="radio-person-group"
              value={radioPerson()}
              onValueChange={(value) => radioPerson.set(value)}
            >
              <ContextMenuRadioItem
                testID="radio-pedro"
                value="pedro"
                closeOnSelect={false}
              >
                Pedro Duarte
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                testID="radio-colm"
                value="colm"
                closeOnSelect={false}
              >
                Colm Tuite
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                testID="radio-ada"
                value="ada"
                closeOnSelect={false}
                indicator={<Icon icon={Star} size={12} />}
              >
                Ada Lovelace
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                testID="radio-disabled"
                value="guest"
                disabled
              >
                Guest (Disabled)
              </ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            <ContextMenuSeparator />
            <ContextMenuLabel>Density</ContextMenuLabel>
            <ContextMenuRadioGroup
              testID="radio-density-group"
              defaultValue="compact"
              onValueChange={(value) => uncontrolledRadioLog.set(value)}
            >
              <ContextMenuRadioItem
                testID="radio-density-compact"
                value="compact"
                closeOnSelect={false}
              >
                Compact
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                testID="radio-density-cozy"
                value="cozy"
                closeOnSelect={false}
              >
                Cozy
              </ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenu>

          <ContextMenu
            testID="context-disabled"
            disabled
            onOpenChange={({ open }) => {
              if (open) disabledOpenCount.update((c) => c + 1);
            }}
            trigger={
              <View
                testID="trigger-disabled"
                class="w-40 h-24 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-3 opacity-60"
              >
                <Text class="text-sm font-bold text-foreground">
                  Disabled Area
                </Text>
              </View>
            }
          >
            <ContextMenuItem
              testID="disabled-menu-item"
              onSelect={() => lastAction.set("should-not-fire")}
            >
              Unreachable
            </ContextMenuItem>
          </ContextMenu>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(ContextMenuFixture);
