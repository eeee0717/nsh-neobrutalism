import { Icon } from "nsh-icon";
import { Send } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Button>
      <Icon icon={Send} size={16} />
      Send
    </Button>
  );
}
