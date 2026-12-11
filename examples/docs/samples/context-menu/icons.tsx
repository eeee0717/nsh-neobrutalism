import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ClipboardPaste, Copy, Scissors, Trash } from "nsh-icon-lucide";
import {
  ContextMenu,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <ContextMenu
      class="w-full max-w-xs"
      trigger={
        <View class="aspect-video w-full items-center justify-center rounded-(--radius) border-2 border-dashed border-border select-none">
          <Text class="text-sm pointer-coarse:hidden">Right click here</Text>
          <Text class="hidden text-sm pointer-coarse:flex">Long press here</Text>
        </View>
      }
    >
      <ContextMenuGroup>
        <ContextMenuItem>
          <Icon icon={Copy} size={16} />
          Copy
        </ContextMenuItem>
        <ContextMenuItem>
          <Icon icon={Scissors} size={16} />
          Cut
        </ContextMenuItem>
        <ContextMenuItem>
          <Icon icon={ClipboardPaste} size={16} />
          Paste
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
