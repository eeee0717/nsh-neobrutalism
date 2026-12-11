import { signal, Text, View } from "nsh";
import { ContextMenu, ContextMenuCheckboxItem, ContextMenuGroup } from "nsh-neobrutalism";

export default function Example() {
  const bookmarks = signal(true);
  const fullUrls = signal(false);
  const developerTools = signal(true);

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
        <ContextMenuCheckboxItem checked={bookmarks()} onCheckedChange={bookmarks.set}>Show Bookmarks Bar</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={fullUrls()} onCheckedChange={fullUrls.set}>Show Full URLs</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={developerTools()} onCheckedChange={developerTools.set}>Show Developer Tools</ContextMenuCheckboxItem>
      </ContextMenuGroup>
    </ContextMenu>
  );
}
