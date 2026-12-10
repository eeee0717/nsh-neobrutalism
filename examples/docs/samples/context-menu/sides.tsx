import { Text, View } from "nsh";
import { ContextMenu, ContextMenuItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="w-full max-w-sm gap-2">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <View
          class={side === "right" ? "items-end" : side === "left" ? "items-start" : "items-center"}
        >
          <ContextMenu
            trigger={
              <View class="p-3 border-2 border-dashed border-border">
                <Text>{`Right click (${side})`}</Text>
              </View>
            }
          >
            <ContextMenuItem>Back</ContextMenuItem>
            <ContextMenuItem>Forward</ContextMenuItem>
            <ContextMenuItem>Reload</ContextMenuItem>
          </ContextMenu>
        </View>
      ))}
    </View>
  );
}
