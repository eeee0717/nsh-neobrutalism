import { Icon } from "nsh-icon";
import { Bold, Italic, Underline } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ToggleGroup class="self-center" type="multiple" orientation="vertical" defaultValue={["italic"]}>
      <ToggleGroupItem value="bold" accessibilityLabel="Toggle bold">
        <Icon icon={Bold} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" accessibilityLabel="Toggle italic">
        <Icon icon={Italic} size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" accessibilityLabel="Toggle underline">
        <Icon icon={Underline} size={16} />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
