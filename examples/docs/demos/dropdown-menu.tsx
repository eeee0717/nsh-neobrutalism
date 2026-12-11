import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  CreditCard,
  LogOut,
  Mail,
  MessageSquare,
  Settings,
  User,
  UserPlus,
} from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
} from "nsh-neobrutalism";

/** Isolated showcase demo for `DropdownMenu` covering items, shortcuts, submenus, checkboxes, and radio groups. */
export function DropdownMenuDemo() {
  const lastAction = signal("none");
  const showStatusBar = signal(true);
  const showActivityBar = signal(false);
  const showPanel = signal(true);
  const panelPosition = signal("bottom");

  return (
    <View testID="demo-dropdown-menu" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Actions, Shortcuts &amp; Submenus</CardTitle>
          <CardDescription>
            Trigger-anchored menu with groups, labels, shortcuts, disabled and destructive rows, and cascading submenus.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-dropdown-action" class="text-sm font-bold text-foreground">
            {`Last action: ${lastAction()}`}
          </Text>

          <View class="flex flex-row flex-wrap items-center gap-3">
            <DropdownMenu
              testID="demo-dropdown-actions"
              trigger={
                <Button testID="demo-dropdown-actions-trigger">
                  Open Account Menu
                </Button>
              }
            >
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  testID="demo-dropdown-profile"
                  onSelect={() => lastAction.set("profile")}
                >
                  <Icon icon={User} size={14} />
                  Profile
                  <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem
                  testID="demo-dropdown-billing"
                  onSelect={() => lastAction.set("billing")}
                >
                  <Icon icon={CreditCard} size={14} />
                  Billing
                  <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem
                  testID="demo-dropdown-settings"
                  onSelect={() => lastAction.set("settings")}
                >
                  <Icon icon={Settings} size={14} />
                  Settings
                  <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem disabled onSelect={() => lastAction.set("api")}>
                  API Keys (Disabled)
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuSub
                trigger={
                  <DropdownMenuSubTrigger testID="demo-dropdown-invite-trigger">
                    <Icon icon={UserPlus} size={14} />
                    Invite Users
                  </DropdownMenuSubTrigger>
                }
              >
                <DropdownMenuSubContent>
                  <DropdownMenuItem
                    testID="demo-dropdown-invite-email"
                    onSelect={() => lastAction.set("invite-email")}
                  >
                    <Icon icon={Mail} size={14} />
                    Email
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    testID="demo-dropdown-invite-message"
                    onSelect={() => lastAction.set("invite-message")}
                  >
                    <Icon icon={MessageSquare} size={14} />
                    Message
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                testID="demo-dropdown-logout"
                variant="destructive"
                onSelect={() => lastAction.set("log-out")}
              >
                <Icon icon={LogOut} size={14} />
                Log Out
                <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenu>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checkboxes &amp; Radio Group</CardTitle>
          <CardDescription>
            Checkable menu items with Check Chrome Icons and exclusive radio choices with filled circular dots.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-dropdown-prefs" class="text-sm font-bold text-foreground">
            {`Status: ${showStatusBar() ? "on" : "off"} · Activity: ${showActivityBar() ? "on" : "off"} · Panel: ${showPanel() ? "on" : "off"} · Position: ${panelPosition()}`}
          </Text>

          <View class="flex flex-row flex-wrap items-center gap-3">
            <DropdownMenu
              testID="demo-dropdown-preferences"
              trigger={
                <Button variant="neutral" testID="demo-dropdown-prefs-trigger">
                  View Preferences
                </Button>
              }
            >
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={showStatusBar()}
                closeOnSelect={false}
                onCheckedChange={(checked) => showStatusBar.set(checked)}
              >
                Status Bar
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={showActivityBar()}
                closeOnSelect={false}
                onCheckedChange={(checked) => showActivityBar.set(checked)}
              >
                Activity Bar
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={showPanel()}
                closeOnSelect={false}
                onCheckedChange={(checked) => showPanel.set(checked)}
              >
                Bottom Panel
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Panel Position</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={panelPosition()}
                onValueChange={(value) => panelPosition.set(value)}
              >
                <DropdownMenuRadioItem value="top" closeOnSelect={false}>
                  Top
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="bottom" closeOnSelect={false}>
                  Bottom
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="right" closeOnSelect={false}>
                  Right
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenu>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
