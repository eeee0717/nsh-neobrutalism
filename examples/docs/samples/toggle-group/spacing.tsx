import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ToggleGroup spacing={0} defaultValue="left">
      <ToggleGroupItem value="left" accessibilityLabel="Align left">
        <Icon icon={AlignLeft} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" accessibilityLabel="Align center">
        <Icon icon={AlignCenter} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" accessibilityLabel="Align right">
        <Icon icon={AlignRight} size={16} />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
