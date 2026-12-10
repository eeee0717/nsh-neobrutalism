import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Save } from "nsh-icon-lucide";
import { Button, Kbd, Tooltip } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Button
      variant="noShadow"
      size="icon"
      class="bg-secondary"
      accessibilityLabel="Save Changes"
      tooltip={
        <Tooltip>
          <View class="flex-row items-center gap-2">
            <Text class="text-sm">Save Changes</Text>
            <Kbd class="bg-primary border-primary-foreground/30">S</Kbd>
          </View>
        </Tooltip>
      }
    >
      <Icon icon={Save} size={16} />
    </Button>
  );
}
