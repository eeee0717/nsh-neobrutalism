import { host, platform, signal, Text, View } from "nsh";
import { buttonVariants, Tooltip } from "nsh-neobrutalism";

export default function Example() {
  const open = signal(false);
  host.on("dismiss-tooltip", () => open.set(false));
  return (
    <View
      role="button"
      focusable
      class={buttonVariants({ variant: "noShadow" })}
      onPress={() => open.set(false)}
      onFocus={platform.os === "macos" ? () => open.set(true) : undefined}
      onBlur={platform.os === "macos" ? () => open.set(false) : undefined}
      tooltip={
        <Tooltip open={open()} onOpenChange={({ open: next }) => open.set(next)}>
          Add to library
        </Tooltip>
      }
    >
      <Text>Hover</Text>
    </View>
  );
}
