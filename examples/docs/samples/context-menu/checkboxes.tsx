import { Text, View } from "nsh";
import { ContextMenu, ContextMenuCheckboxItem, ContextMenuGroup } from "nsh-neobrutalism";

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
        <ContextMenuCheckboxItem defaultChecked>Show Bookmarks Bar</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem>Show Full URLs</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem defaultChecked>Show Developer Tools</ContextMenuCheckboxItem>
      </ContextMenuGroup>
    </ContextMenu>
  );
}
