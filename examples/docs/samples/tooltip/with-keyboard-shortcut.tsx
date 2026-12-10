import { Text, View } from "nsh";
import { Button, Kbd, TooltipTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <TooltipTrigger
      content={
        <View class="flex-row gap-2">
          <Text>Save changes</Text>
          <Kbd>⌘S</Kbd>
        </View>
      }
    >
      <Button variant="noShadow" label="Hover" />
    </TooltipTrigger>
  );
}
