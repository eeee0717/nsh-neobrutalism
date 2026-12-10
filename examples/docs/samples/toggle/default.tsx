import { Icon } from "nsh-icon";
import { Bold } from "nsh-icon-lucide";
import { Toggle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Toggle accessibilityLabel="Toggle bold" defaultPressed>
      <Icon icon={Bold} size={16} />
    </Toggle>
  );
}
