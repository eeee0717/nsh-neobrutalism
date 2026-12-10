import { View } from "nsh";
import { Button, TooltipTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <TooltipTrigger content="This action is unavailable">
      <View accessibilityLabel="Action unavailable">
        <Button disabled label="Disabled" />
      </View>
    </TooltipTrigger>
  );
}
