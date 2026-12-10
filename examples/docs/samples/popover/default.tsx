import { Text, View } from "nsh";
import { Button, Input, Label, Popover, PopoverContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Popover trigger={<Button variant="noShadow">Open popover</Button>}>
      <PopoverContent class="w-80">
        <View class="gap-4">
          <View class="gap-2">
            <Text class="font-bold leading-none">Dimensions</Text>
            <Text class="text-sm">Set the dimensions for the layer.</Text>
          </View>
          <View class="gap-2">
            <View class="items-center gap-4">
              <Label>Width</Label>
              <Input defaultValue="100%" class="h-8" />
            </View>
            <View class="items-center gap-4">
              <Label>Max. width</Label>
              <Input defaultValue="300px" class="h-8" />
            </View>
            <View class="items-center gap-4">
              <Label>Height</Label>
              <Input defaultValue="25px" class="h-8" />
            </View>
            <View class="items-center gap-4">
              <Label>Max. height</Label>
              <Input defaultValue="none" class="h-8" />
            </View>
          </View>
        </View>
      </PopoverContent>
    </Popover>
  );
}
