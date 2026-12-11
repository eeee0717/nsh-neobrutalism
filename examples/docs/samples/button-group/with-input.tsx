import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { Button, ButtonGroup, Input } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ButtonGroup class="w-full max-w-sm self-center">
      <Input placeholder="Search..." />
      <Button variant="neutral" size="icon" accessibilityLabel="Search">
        <Icon icon={Search} size={16} />
      </Button>
    </ButtonGroup>
  );
}
