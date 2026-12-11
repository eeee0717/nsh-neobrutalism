import { View } from "nsh";
import { Button, Popover, PopoverContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex gap-6">
      <Popover
        align="start"
        popupClass="w-40"
        trigger={
          <Button variant="noShadow" size="sm">
            Start
          </Button>
        }
      >
        <PopoverContent>Aligned to start</PopoverContent>
      </Popover>
      <Popover
        align="center"
        popupClass="w-40"
        trigger={
          <Button variant="noShadow" size="sm">
            Center
          </Button>
        }
      >
        <PopoverContent>Aligned to center</PopoverContent>
      </Popover>
      <Popover
        align="end"
        popupClass="w-40"
        trigger={
          <Button variant="noShadow" size="sm">
            End
          </Button>
        }
      >
        <PopoverContent>Aligned to end</PopoverContent>
      </Popover>
    </View>
  );
}
