import { Icon } from "nsh-icon";
import { Check } from "nsh-icon-lucide";
import { Badge } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Badge class="self-center">
      <Icon icon={Check} size={12} />
      Badge
    </Badge>
  );
}
