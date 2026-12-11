import {
  Avatar,
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <DropdownMenu
      popupClass="w-32 min-w-32"
      trigger={
        <Button variant="noShadow" size="icon" class="rounded-full" accessibilityLabel="Account menu">
          <Avatar name="CN" src="https://github.com/shadcn.png" />
        </Button>
      }
    >
      <DropdownMenuGroup>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Billing</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem>Log out</DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}
