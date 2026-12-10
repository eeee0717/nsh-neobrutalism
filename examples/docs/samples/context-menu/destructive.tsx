import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Pencil, Share, Trash } from "nsh-icon-lucide";
import {
  ContextMenu,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <ContextMenu
      trigger={
        <View class="w-64 h-28 items-center justify-center rounded-(--radius) border-2 border-dashed border-border">
          <Text>Right click here Long press here</Text>
        </View>
      }
    >
      <ContextMenuGroup>
        <ContextMenuItem>
          <Icon icon={Pencil} size={16} />
          Edit
        </ContextMenuItem>
        <ContextMenuItem>
          <Icon icon={Share} size={16} />
          Share
        </ContextMenuItem>
      </ContextMenuGroup>

      <ContextMenuSeparator />

      <ContextMenuGroup>
        <ContextMenuItem variant="destructive">
          <Icon icon={Trash} size={16} />
          Delete
        </ContextMenuItem>
      </ContextMenuGroup>
    </ContextMenu>
  );
}
