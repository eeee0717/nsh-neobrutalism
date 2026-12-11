import { host, platform, signal, Text, View, type Placement } from "nsh";
import { buttonVariants, Tooltip } from "nsh-neobrutalism";

function SideButton(props: { side: Placement; label: string }) {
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
        <Tooltip placement={props.side} open={open()} onOpenChange={({ open: next }) => open.set(next)}>
          Add to library
        </Tooltip>
      }
    >
      <Text>{props.label}</Text>
    </View>
  );
}

export default function Example() {
  return (
    <View class="flex-row flex-wrap justify-center gap-2">
      <SideButton side="left" label="Left" />
      <SideButton side="top" label="Top" />
      <SideButton side="bottom" label="Bottom" />
      <SideButton side="right" label="Right" />
    </View>
  );
}
