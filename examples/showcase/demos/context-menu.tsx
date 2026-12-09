import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  FileDown,
  RotateCw,
  Share2,
  Trash2,
  Wrench,
} from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
} from "nsh-neobrutalism";

/** Isolated showcase demo for `ContextMenu` covering right-click canvas, submenus, checkboxes, radio groups, and controlled open. */
export function ContextMenuDemo() {
  const lastAction = signal("none");
  const showBookmarks = signal(true);
  const showFullUrls = signal(false);
  const selectedPerson = signal("pedro");
  const controlledOpen = signal(false);

  return (
    <View testID="demo-context-menu" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Right-Click Canvas &amp; Submenus</CardTitle>
          <CardDescription>
            Secondary-click the bordered canvas to open a pointer-anchored menu with groups, shortcuts, disabled and destructive rows, and cascading submenus.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-context-action" class="text-sm font-bold text-foreground">
            {`Last action: ${lastAction()}`}
          </Text>

          <ContextMenu
            testID="demo-context-canvas-menu"
            trigger={
              <View
                testID="demo-context-canvas-trigger"
                class="w-full max-w-md h-36 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-4"
              >
                <Text class="text-sm font-bold text-foreground">
                  Right-click anywhere in this area
                </Text>
                <Text class="text-xs text-foreground opacity-75">
                  Try keyboard arrows, Enter, Escape, and More Tools submenu
                </Text>
              </View>
            }
          >
            <ContextMenuLabel>Navigation</ContextMenuLabel>
            <ContextMenuSeparator />
            <ContextMenuGroup>
              <ContextMenuItem
                testID="demo-context-back"
                onSelect={() => lastAction.set("back")}
              >
                <Icon icon={ArrowLeft} size={14} />
                Back
                <ContextMenuShortcut>⌘[</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem
                disabled
                onSelect={() => lastAction.set("forward")}
              >
                <Icon icon={ArrowRight} size={14} />
                Forward
                <ContextMenuShortcut>⌘]</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem
                testID="demo-context-reload"
                onSelect={() => lastAction.set("reload")}
              >
                <Icon icon={RotateCw} size={14} />
                Reload
                <ContextMenuShortcut>⌘R</ContextMenuShortcut>
              </ContextMenuItem>
            </ContextMenuGroup>
            <ContextMenuSeparator />
            <ContextMenuSub
              trigger={
                <ContextMenuSubTrigger testID="demo-context-more-trigger">
                  <Icon icon={Wrench} size={14} />
                  More Tools
                </ContextMenuSubTrigger>
              }
            >
              <ContextMenuSubContent>
                <ContextMenuItem
                  testID="demo-context-save"
                  onSelect={() => lastAction.set("save-page")}
                >
                  <Icon icon={FileDown} size={14} />
                  Save Page As…
                  <ContextMenuShortcut>⇧⌘S</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem
                  testID="demo-context-share"
                  onSelect={() => lastAction.set("share")}
                >
                  <Icon icon={Share2} size={14} />
                  Share Link
                </ContextMenuItem>
                <ContextMenuItem
                  testID="demo-context-copy"
                  onSelect={() => lastAction.set("copy")}
                >
                  <Icon icon={Copy} size={14} />
                  Copy Selector
                </ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuSeparator />
            <ContextMenuItem
              testID="demo-context-delete"
              variant="destructive"
              onSelect={() => lastAction.set("delete")}
            >
              <Icon icon={Trash2} size={14} />
              Delete Selection
              <ContextMenuShortcut>⌫</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenu>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checkboxes, Radio Group &amp; Controlled Open</CardTitle>
          <CardDescription>
            Shared checkbox and radio primitives, plus controlled open anchoring below the trigger with immediate keyboard focus.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-context-prefs" class="text-sm font-bold text-foreground">
            {`Bookmarks: ${showBookmarks() ? "on" : "off"} · Full URLs: ${showFullUrls() ? "on" : "off"} · Person: ${selectedPerson()}`}
          </Text>

          <View class="flex flex-row flex-wrap items-center gap-3">
            <Button
              variant="neutral"
              testID="demo-context-open-controlled"
              onPress={() => controlledOpen.set(true)}
            >
              Open Controlled Menu
            </Button>

            <ContextMenu
              testID="demo-context-preferences"
              open={controlledOpen()}
              onOpenChange={({ open }) => controlledOpen.set(open)}
              trigger={
                <View
                  testID="demo-context-prefs-trigger"
                  class="w-64 h-24 border-2 border-dashed border-border rounded-(--radius) bg-background items-center justify-center p-4"
                >
                  <Text class="text-sm font-bold text-foreground">
                    Right-click or use button
                  </Text>
                </View>
              }
            >
              <ContextMenuLabel>View</ContextMenuLabel>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem
                checked={showBookmarks()}
                closeOnSelect={false}
                onCheckedChange={(checked) => showBookmarks.set(checked)}
              >
                Show Bookmarks Bar
              </ContextMenuCheckboxItem>
              <ContextMenuCheckboxItem
                checked={showFullUrls()}
                closeOnSelect={false}
                onCheckedChange={(checked) => showFullUrls.set(checked)}
              >
                Show Full URLs
              </ContextMenuCheckboxItem>
              <ContextMenuSeparator />
              <ContextMenuLabel>People</ContextMenuLabel>
              <ContextMenuRadioGroup
                value={selectedPerson()}
                onValueChange={(value) => selectedPerson.set(value)}
              >
                <ContextMenuRadioItem value="pedro" closeOnSelect={false}>
                  Pedro Duarte
                </ContextMenuRadioItem>
                <ContextMenuRadioItem value="colm" closeOnSelect={false}>
                  Colm Tuite
                </ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenu>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
