import { signal } from "nsh";
import { Icon } from "nsh-icon";
import { CreditCard, LogOut, Settings2, User } from "nsh-icon-lucide";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "nsh-neobrutalism";

export default function Example() {
  const showStatusBar = signal(true);
  const showActivityBar = signal(false);
  const showPanel = signal(false);

  return (
    <DropdownMenu trigger={<Button variant="noShadow">Checkboxes</Button>}>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem>
          <Icon icon={User} size={16} />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Icon icon={CreditCard} size={16} />
          Billing
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Icon icon={Settings2} size={16} />
          Settings
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={showStatusBar()} onCheckedChange={showStatusBar.set}>
          Status Bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={showActivityBar()}
          onCheckedChange={showActivityBar.set}
          disabled
        >
          Activity Bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showPanel()} onCheckedChange={showPanel.set}>
          Panel
        </DropdownMenuCheckboxItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem>
          <Icon icon={LogOut} size={16} />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}
