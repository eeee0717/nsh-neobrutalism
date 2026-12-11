import { Icon } from "nsh-icon";
import { Italic } from "nsh-icon-lucide";
import { Toggle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Toggle accessibilityLabel="Toggle italic">
      <Icon icon={Italic} size={16} />
      Italic
    </Toggle>
  );
}
