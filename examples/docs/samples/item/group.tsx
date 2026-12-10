import { View } from "nsh";
import { Icon } from "nsh-icon";
import { Archive, Inbox, Send } from "nsh-icon-lucide";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <ItemGroup class="max-w-md">
      <Item>
        <ItemMedia variant="icon">
          <Icon icon={Inbox} size={16} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Inbox</ItemTitle>
          <ItemDescription>View all incoming messages.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <Icon icon={Send} size={16} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Sent</ItemTitle>
          <ItemDescription>View all sent messages.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <Icon icon={Archive} size={16} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Archive</ItemTitle>
          <ItemDescription>View archived messages.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}
