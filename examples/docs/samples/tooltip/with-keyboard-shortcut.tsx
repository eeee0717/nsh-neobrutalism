import { host, platform, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Save } from "nsh-icon-lucide";
import { buttonVariants, Kbd, Tooltip } from "nsh-neobrutalism";

export default function Example() {
  const open = signal(false);
  host.on("dismiss-tooltip", () => open.set(false));
  return (
    <View
      role="button"
      focusable
      class={buttonVariants({ variant: "noShadow", size: "icon" })}
      accessibilityLabel="Save Changes"
      onPress={() => open.set(false)}
      onFocus={platform.os === "macos" ? () => open.set(true) : undefined}
      onBlur={platform.os === "macos" ? () => open.set(false) : undefined}
      tooltip={
        <Tooltip open={open()} onOpenChange={({ open: next }) => open.set(next)}>
          <View class="flex-row items-center gap-2">
            <Text class="text-sm">Save Changes</Text>
            <Kbd class="bg-primary border-primary-foreground/30">S</Kbd>
          </View>
        </Tooltip>
      }
    >
      <Icon icon={Save} size={16} />
    </View>
  );
}
