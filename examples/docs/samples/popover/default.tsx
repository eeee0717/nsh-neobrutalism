import { Text, View } from "nsh";
import { Button, Input, Label, Popover, PopoverContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Popover popupClass="w-80" trigger={<Button variant="noShadow">Open popover</Button>}>
      <PopoverContent>
        <View class="gap-4">
          <View class="gap-2">
            <Text class="font-bold leading-none">Dimensions</Text>
            <Text class="text-sm">Set the dimensions for the layer.</Text>
          </View>
          <View class="gap-2">
            <View class="flex-row items-center gap-4">
              <Label class="w-[86px] shrink-0">Width</Label>
              <Input accessibilityLabel="Width" defaultValue="100%" class="h-8 min-w-0 w-auto flex-1" />
            </View>
            <View class="flex-row items-center gap-4">
              <Label class="w-[86px] shrink-0">Max. width</Label>
              <Input accessibilityLabel="Max. width" defaultValue="300px" class="h-8 min-w-0 w-auto flex-1" />
            </View>
            <View class="flex-row items-center gap-4">
              <Label class="w-[86px] shrink-0">Height</Label>
              <Input accessibilityLabel="Height" defaultValue="25px" class="h-8 min-w-0 w-auto flex-1" />
            </View>
            <View class="flex-row items-center gap-4">
              <Label class="w-[86px] shrink-0">Max. height</Label>
              <Input accessibilityLabel="Max. height" defaultValue="none" class="h-8 min-w-0 w-auto flex-1" />
            </View>
          </View>
        </View>
      </PopoverContent>
    </Popover>
  );
}
