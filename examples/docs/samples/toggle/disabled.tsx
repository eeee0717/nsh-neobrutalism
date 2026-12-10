import { Icon } from "nsh-icon";
import { Underline } from "nsh-icon-lucide";
import { Toggle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Toggle accessibilityLabel="Toggle underline" disabled>
      <Icon icon={Underline} size={16} />
    </Toggle>
  );
}
