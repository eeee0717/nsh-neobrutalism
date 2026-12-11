import { View } from "nsh";
import { Icon } from "nsh-icon";
import { ArrowUpRight } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex flex-col items-start gap-4">
      <View class="flex-row flex items-center gap-2">
        <Button size="xs">Extra Small</Button>
        <Button size="icon-xs" accessibilityLabel="Submit">
          <Icon icon={ArrowUpRight} size={14} />
        </Button>
      </View>
      <View class="flex-row flex items-center gap-2">
        <Button size="sm">Small</Button>
        <Button size="icon-sm" accessibilityLabel="Submit">
          <Icon icon={ArrowUpRight} size={16} />
        </Button>
      </View>
      <View class="flex-row flex items-center gap-2">
        <Button>Default</Button>
        <Button size="icon" accessibilityLabel="Submit">
          <Icon icon={ArrowUpRight} size={16} />
        </Button>
      </View>
      <View class="flex-row flex items-center gap-2">
        <Button size="lg">Large</Button>
        <Button size="icon-lg" accessibilityLabel="Submit">
          <Icon icon={ArrowUpRight} size={16} />
        </Button>
      </View>
    </View>
  );
}
