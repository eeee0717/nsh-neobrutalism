import { signal } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "nsh-neobrutalism";

export default function Example() {
  const position = signal("bottom");

  return (
    <DropdownMenu trigger={<Button variant="noShadow">Radio Group</Button>}>
      <DropdownMenuLabel inset>Panel Position</DropdownMenuLabel>

      <DropdownMenuGroup>
        <DropdownMenuRadioGroup value={position()} onValueChange={position.set}>
          <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="right" disabled>
            Right
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}
