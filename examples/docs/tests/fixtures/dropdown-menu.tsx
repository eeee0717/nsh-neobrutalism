import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowRight, Star } from "nsh-icon-lucide";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "nsh-neobrutalism/dropdown-menu";
import { applyPalette } from "nsh-neobrutalism/theme";

function DropdownMenuFixture() {
  const lastAction = signal("none");
  const keepOpenCount = signal(0);
  const openState = signal("closed");
  const controlledOpen = signal(false);
  const subOpenState = signal("closed");
  const showStatusBar = signal(true);
  const showPanel = signal(false);
  const radioPosition = signal("bottom");
  const uncontrolledRadioLog = signal("left");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="action-log" class="text-xs font-bold text-foreground">
            {`Action: ${lastAction()}`}
          </Text>
          <Text testID="keep-open-log" class="text-xs font-bold text-foreground">
            {`KeepOpen: ${keepOpenCount()}`}
          </Text>
          <Text testID="open-log" class="text-xs font-bold text-foreground">
            {`Open: ${openState()}`}
          </Text>
          <Text testID="controlled-open-log" class="text-xs font-bold text-foreground">
            {`ControlledOpen: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="sub-open-log" class="text-xs font-bold text-foreground">
            {`SubOpen: ${subOpenState()}`}
          </Text>
          <Text testID="checkbox-log" class="text-xs font-bold text-foreground">
            {`StatusBar: ${showStatusBar() ? "on" : "off"} | Panel: ${showPanel() ? "on" : "off"}`}
          </Text>
          <Text testID="radio-log" class="text-xs font-bold text-foreground">
            {`Position: ${radioPosition()} | Align: ${uncontrolledRadioLog()}`}
          </Text>
          <Text testID="palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <View class="flex flex-row flex-wrap items-center gap-4">
          <DropdownMenu
            testID="menu-basic"
            onOpenChange={({ open }) => openState.set(open ? "open" : "closed")}
            trigger={
              <Button
                testID="trigger-basic"
                class="px-4 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground font-bold shadow-[4px_4px_0_0_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Text class="text-sm font-bold text-primary-foreground">Open Menu</Text>
              </Button>
            }
          >
            <DropdownMenuLabel testID="menu-label">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator testID="menu-sep" />
            <DropdownMenuGroup testID="menu-group">
              <DropdownMenuItem
                testID="item-profile"
                onSelect={() => lastAction.set("profile")}
              >
                Profile
                <DropdownMenuShortcut testID="shortcut-profile">⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                testID="item-disabled"
                disabled
                onSelect={() => lastAction.set("disabled")}
              >
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem
                testID="item-keep-open"
                inset
                closeOnSelect={false}
                onSelect={() => keepOpenCount.update((c) => c + 1)}
              >
                Pin Item
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub
              testID="sub-invite"
              onOpenChange={({ open }) => subOpenState.set(open ? "open" : "closed")}
              trigger={
                <DropdownMenuSubTrigger testID="sub-invite-trigger">
                  Invite Users
                </DropdownMenuSubTrigger>
              }
            >
              <DropdownMenuSubContent testID="sub-invite-content">
                <DropdownMenuItem
                  testID="sub-item-email"
                  onSelect={() => lastAction.set("invite-email")}
                >
                  Email
                </DropdownMenuItem>
                <DropdownMenuItem
                  testID="sub-item-message"
                  onSelect={() => lastAction.set("invite-message")}
                >
                  Message
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub
              testID="sub-custom-icon"
              trigger={
                <DropdownMenuSubTrigger
                  testID="sub-custom-trigger"
                  icon={<Icon icon={ArrowRight} size={14} />}
                >
                  Export As
                </DropdownMenuSubTrigger>
              }
            >
              <DropdownMenuItem
                testID="sub-item-pdf"
                onSelect={() => lastAction.set("export-pdf")}
              >
                PDF Document
              </DropdownMenuItem>
            </DropdownMenuSub>
            <DropdownMenuSub
              testID="sub-disabled"
              disabled
              trigger={
                <DropdownMenuSubTrigger testID="sub-disabled-trigger">
                  Disabled Submenu
                </DropdownMenuSubTrigger>
              }
            >
              <DropdownMenuItem
                testID="sub-disabled-item"
                onSelect={() => lastAction.set("sub-disabled")}
              >
                Should Not Show
              </DropdownMenuItem>
            </DropdownMenuSub>
            <DropdownMenuSub
              testID="sub-trigger-disabled"
              trigger={
                <DropdownMenuSubTrigger
                  testID="sub-trigger-disabled-trigger"
                  disabled
                >
                  Trigger Disabled Sub
                </DropdownMenuSubTrigger>
              }
            >
              <DropdownMenuItem
                testID="sub-trigger-disabled-item"
                onSelect={() => lastAction.set("sub-trigger-disabled")}
              >
                Should Not Open
              </DropdownMenuItem>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              testID="item-delete"
              variant="destructive"
              onSelect={() => lastAction.set("delete")}
            >
              Delete Account
            </DropdownMenuItem>
          </DropdownMenu>

          <DropdownMenu
            testID="menu-controlled"
            open={controlledOpen()}
            onOpenChange={({ open }) => controlledOpen.set(open)}
            trigger={
              <Button
                testID="trigger-controlled"
                class="px-4 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground font-bold shadow-[4px_4px_0_0_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Text class="text-sm font-bold text-foreground">Controlled</Text>
              </Button>
            }
          >
            <DropdownMenuItem
              testID="controlled-item-copy"
              onSelect={() => lastAction.set("controlled-copy")}
            >
              Copy Link
            </DropdownMenuItem>
          </DropdownMenu>

          <DropdownMenu
            testID="menu-choices"
            trigger={
              <Button
                testID="trigger-choices"
                class="px-4 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground font-bold shadow-[4px_4px_0_0_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Text class="text-sm font-bold text-foreground">Preferences</Text>
              </Button>
            }
          >
            <DropdownMenuLabel>Appearance</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              testID="check-statusbar"
              checked={showStatusBar()}
              closeOnSelect={false}
              onCheckedChange={(checked) => showStatusBar.set(checked)}
            >
              Status Bar
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              testID="check-panel"
              checked={showPanel()}
              closeOnSelect={false}
              indicator={<Icon icon={Star} size={14} />}
              onCheckedChange={(checked) => showPanel.set(checked)}
            >
              Activity Panel
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              testID="check-uncontrolled"
              defaultChecked={false}
              closeOnSelect={false}
            >
              Compact Mode
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              testID="check-disabled"
              checked
              disabled
            >
              Locked Option
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Panel Position</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              testID="radio-position-group"
              value={radioPosition()}
              onValueChange={(value) => radioPosition.set(value)}
            >
              <DropdownMenuRadioItem
                testID="radio-top"
                value="top"
                closeOnSelect={false}
              >
                Top
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                testID="radio-bottom"
                value="bottom"
                closeOnSelect={false}
              >
                Bottom
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                testID="radio-right"
                value="right"
                closeOnSelect={false}
                indicator={<Icon icon={Star} size={12} />}
              >
                Right
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                testID="radio-disabled"
                value="hidden"
                disabled
              >
                Hidden
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Uncontrolled Align</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              testID="radio-align-group"
              defaultValue="left"
              onValueChange={(value) => uncontrolledRadioLog.set(value)}
            >
              <DropdownMenuRadioItem
                testID="radio-align-left"
                value="left"
                closeOnSelect={false}
              >
                Left
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                testID="radio-align-center"
                value="center"
                closeOnSelect={false}
              >
                Center
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenu>

          <Button
            testID="outside-target"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => lastAction.set("outside")}
          >
            <Text class="text-sm font-medium text-foreground">Outside</Text>
          </Button>

          <Button
            testID="palette-emerald"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            <Text class="text-sm font-medium text-foreground">Switch Emerald</Text>
          </Button>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(DropdownMenuFixture);
