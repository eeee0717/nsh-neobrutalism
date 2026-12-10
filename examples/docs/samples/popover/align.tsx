import { View } from "nsh";
import { Button, Popover, PopoverContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex gap-6">
      <Popover
        align="start"
        trigger={
          <Button variant="noShadow" size="sm">
            Start
          </Button>
        }
      >
        <PopoverContent class="w-40">Aligned to start</PopoverContent>
      </Popover>
      <Popover
        align="center"
        trigger={
          <Button variant="noShadow" size="sm">
            Center
          </Button>
        }
      >
        <PopoverContent class="w-40">Aligned to center</PopoverContent>
      </Popover>
      <Popover
        align="end"
        trigger={
          <Button variant="noShadow" size="sm">
            End
          </Button>
        }
      >
        <PopoverContent class="w-40">Aligned to end</PopoverContent>
      </Popover>
    </View>
  );
}
