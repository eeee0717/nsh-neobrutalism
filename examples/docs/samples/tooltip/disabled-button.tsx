import { host, signal, View } from "nsh";
import { Button, TooltipTrigger } from "nsh-neobrutalism";

export default function Example() {
  const open = signal(false);
  host.on("dismiss-tooltip", () => open.set(false));
  return (
    <TooltipTrigger
      class="self-center"
      content="This feature is currently unavailable"
      open={open()}
      onOpenChange={({ open: next }) => open.set(next)}
    >
      <View accessibilityLabel="Action unavailable">
        <Button disabled variant="noShadow" label="Disabled" />
      </View>
    </TooltipTrigger>
  );
}
