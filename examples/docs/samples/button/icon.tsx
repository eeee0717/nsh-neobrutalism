import { Icon } from "nsh-icon";
import { MoreHorizontal } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Button size="icon">
      <Icon icon={MoreHorizontal} size={16} />
    </Button>
  );
}
