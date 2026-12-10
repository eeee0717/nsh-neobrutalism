import { View } from "nsh";
import { Button, TooltipTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex-wrap gap-2">
      {(["left", "top", "bottom", "right"] as const).map((side) => (
        <TooltipTrigger placement={side} content="Add to library">
          <Button variant="neutral" label={side} />
        </TooltipTrigger>
      ))}
    </View>
  );
}
