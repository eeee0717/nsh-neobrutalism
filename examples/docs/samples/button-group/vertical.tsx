import { Icon } from "nsh-icon";
import { Minus, Plus } from "nsh-icon-lucide";
import { Button, ButtonGroup } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ButtonGroup class="self-center" orientation="vertical" accessibilityLabel="Zoom controls">
      <Button variant="neutral" size="icon" accessibilityLabel="Zoom in">
        <Icon icon={Plus} size={16} />
      </Button>
      <Button variant="neutral" size="icon" accessibilityLabel="Zoom out" class="mt-0 border-t-0">
        <Icon icon={Minus} size={16} />
      </Button>
    </ButtonGroup>
  );
}
