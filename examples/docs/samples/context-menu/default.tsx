import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Code2, Plus, Trash } from "nsh-icon-lucide";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuGroup,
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
  const bookmarks = signal(true);
  const fullUrls = signal(false);
  const person = signal("pedro");

  return (
    <ContextMenu
      class="w-full max-w-[300px]"
      trigger={
        <View class="h-[150px] w-full items-center justify-center rounded-(--radius) border border-dashed border-border select-none">
          <Text class="text-sm">Right click here</Text>
        </View>
      }
    >
      <ContextMenuGroup class="w-[244px]">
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

        <ContextMenuSub trigger={<ContextMenuSubTrigger inset>More Tools</ContextMenuSubTrigger>}>
          <ContextMenuSubContent class="w-[180px]">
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

        <ContextMenuCheckboxItem checked={bookmarks()} onCheckedChange={bookmarks.set}>
          Show Bookmarks Bar
          <ContextMenuShortcut>⌘⇧B</ContextMenuShortcut>
        </ContextMenuCheckboxItem>

        <ContextMenuCheckboxItem checked={fullUrls()} onCheckedChange={fullUrls.set}>Show Full URLs</ContextMenuCheckboxItem>

        <ContextMenuSeparator />

        <ContextMenuRadioGroup value={person()} onValueChange={person.set}>
          <ContextMenuLabel inset>People</ContextMenuLabel>
          <ContextMenuRadioItem value="pedro">Pedro Duarte</ContextMenuRadioItem>
          <ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuGroup>
    </ContextMenu>
  );
}
