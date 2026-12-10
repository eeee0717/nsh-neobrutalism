import { Image } from "nsh";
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
      <ItemMedia variant="image">
        <Image
          src="https://avatars.githubusercontent.com/u/124599?v=4"
          accessibilityLabel="shadcn"
          style={{ width: 40, height: 40 }}
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>shadcn</ItemTitle>
        <ItemDescription>Building things for the web.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="noShadow" size="sm">
          Follow
        </Button>
      </ItemActions>
    </Item>
  );
}
