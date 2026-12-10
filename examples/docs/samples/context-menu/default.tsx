import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Code2, Plus, Trash } from "nsh-icon-lucide";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <ContextMenu
      trigger={
        <View class="w-64 h-28 items-center justify-center rounded-(--radius) border-2 border-dashed border-border">
          <Text>Right click here</Text>
        </View>
      }
    >
      <ContextMenuItem inset>
        Back
        <ContextMenuShortcut>⌘[</ContextMenuShortcut>
      </ContextMenuItem>

      <ContextMenuItem inset disabled>
        Forward
        <ContextMenuShortcut>⌘]</ContextMenuShortcut>
      </ContextMenuItem>

      <ContextMenuItem inset>
        Reload
        <ContextMenuShortcut>⌘R</ContextMenuShortcut>
      </ContextMenuItem>

      <ContextMenuSub>
        <ContextMenuSubTrigger inset>More Tools</ContextMenuSubTrigger>
        <ContextMenuSubContent class="w-48">
          <ContextMenuItem inset>
            Save Page...
            <ContextMenuShortcut>⇧⌘S</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <Icon icon={Plus} size={16} />
            Create Shortcut...
          </ContextMenuItem>
          <ContextMenuItem inset>Name Window...</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <Icon icon={Code2} size={16} />
            Developer Tools
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <Icon icon={Trash} size={16} />
            Delete
          </ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSeparator />

      <ContextMenuCheckboxItem checked>
        Show Bookmarks Bar
        <ContextMenuShortcut>⌘⇧B</ContextMenuShortcut>
      </ContextMenuCheckboxItem>

      <ContextMenuCheckboxItem>Show Full URLs</ContextMenuCheckboxItem>

      <ContextMenuSeparator />

      <ContextMenuRadioGroup value="pedro">
        <ContextMenuLabel inset>People</ContextMenuLabel>
        <ContextMenuRadioItem value="pedro">Pedro Duarte</ContextMenuRadioItem>
        <ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>
      </ContextMenuRadioGroup>
    </ContextMenu>
  );
}
