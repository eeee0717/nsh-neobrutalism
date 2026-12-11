import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ToggleGroup class="self-center" spacing={0} defaultValue="left">
      <ToggleGroupItem value="left" accessibilityLabel="Align left" class="w-10 px-2">
        <Icon icon={AlignLeft} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" accessibilityLabel="Align center" class="w-10 px-2 ms-0 border-s-0">
        <Icon icon={AlignCenter} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" accessibilityLabel="Align right" class="w-10 px-2 ms-0 border-s-0">
        <Icon icon={AlignRight} size={16} />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
