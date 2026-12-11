import { Icon } from "nsh-icon";
import { ChevronDown } from "nsh-icon-lucide";
import { Button, ButtonGroup, DropdownMenu, DropdownMenuItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ButtonGroup class="self-center">
      <Button variant="neutral">Update</Button>
      <DropdownMenu
        trigger={
          <Button
            variant="neutral"
            size="icon"
            accessibilityLabel="More options"
            class="first:rounded-s-none first:-ms-0.5"
          >
            <Icon icon={ChevronDown} size={16} />
          </Button>
        }
      >
        <DropdownMenuItem>Disable</DropdownMenuItem>

        <DropdownMenuItem>Uninstall</DropdownMenuItem>
      </DropdownMenu>
    </ButtonGroup>
  );
}
