import { Text } from "nsh";
import { Icon } from "nsh-icon";
import {
  Cloud,
  CreditCard,
  GitBranch,
  Keyboard,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  PlusCircle,
  Settings,
  User,
  UserPlus,
  Users,
} from "nsh-icon-lucide";
import {
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <DropdownMenu trigger={<Button variant={"noShadow"}>Open</Button>}>
      <DropdownMenuLabel>My Account</DropdownMenuLabel>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem>
          <Icon icon={User} size={16} />
          <Text>Profile</Text>
          <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Icon icon={CreditCard} size={16} />
          <Text>Billing</Text>
          <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Icon icon={Settings} size={16} />
          <Text>Settings</Text>
          <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Icon icon={Keyboard} size={16} />
          <Text>Keyboard shortcuts</Text>
          <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem>
          <Icon icon={Users} size={16} />
          <Text>Team</Text>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon icon={UserPlus} size={16} />
            <Text>Invite users</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <Icon icon={Mail} size={16} />
              <Text>Email</Text>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={MessageSquare} size={16} />
              <Text>Message</Text>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Icon icon={PlusCircle} size={16} />
              <Text>More...</Text>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem>
          <Icon icon={Plus} size={16} />
          <Text>New Team</Text>
          <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuItem>
        <Icon icon={GitBranch} size={16} />
        <Text>GitHub</Text>
      </DropdownMenuItem>

      <DropdownMenuItem>
        <Icon icon={LifeBuoy} size={16} />
        <Text>Support</Text>
      </DropdownMenuItem>

      <DropdownMenuItem disabled>
        <Icon icon={Cloud} size={16} />
        <Text>API</Text>
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem>
        <Icon icon={LogOut} size={16} />
        <Text>Log out</Text>
        <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
