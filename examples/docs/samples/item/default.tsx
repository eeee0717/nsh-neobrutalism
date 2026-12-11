import { Icon } from "nsh-icon";
import { BadgeCheck } from "nsh-icon-lucide";
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Item class="max-w-md">
      <ItemMedia variant="icon">
        <Icon icon={BadgeCheck} size={16} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Basic Item</ItemTitle>
        <ItemDescription>A simple item with title and description.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="noShadow" size="sm">
          Action
        </Button>
      </ItemActions>
    </Item>
  );
}
