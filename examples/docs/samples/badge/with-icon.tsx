import { Icon } from "nsh-icon";
import { Check } from "nsh-icon-lucide";
import { Badge } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Badge>
      <Icon icon={Check} size={16} />
      Badge
    </Badge>
  );
}
