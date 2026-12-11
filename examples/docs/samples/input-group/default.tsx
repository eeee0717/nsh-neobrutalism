import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { InputGroup, InputGroupAddon, InputGroupInput, Kbd } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputGroup class="max-w-sm">
      <InputGroupAddon class="ps-2">
        <Icon icon={Search} size={16} />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search..." class="ps-1.5 pe-1.5" />
      <InputGroupAddon align="inline-end" class="pe-2">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  );
}
