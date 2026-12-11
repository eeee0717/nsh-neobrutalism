import { openUrl } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronRight, ExternalLink } from "nsh-icon-lucide";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Item onPress={() => openUrl("https://www.neobrutalism.dev/docs")} class="max-w-md">
      <ItemMedia variant="icon">
        <Icon icon={ExternalLink} size={16} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Visit our documentation</ItemTitle>
        <ItemDescription>Learn how to get started with our components.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Icon icon={ChevronRight} size={16} />
      </ItemActions>
    </Item>
  );
}
