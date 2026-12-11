import { Text, View } from "nsh";
import { ContextMenu, ContextMenuGroup, ContextMenuItem } from "nsh-neobrutalism";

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
        <ContextMenuItem>Back</ContextMenuItem>
        <ContextMenuItem disabled>Forward</ContextMenuItem>
        <ContextMenuItem>Reload</ContextMenuItem>
      </ContextMenuGroup>
    </ContextMenu>
  );
}
