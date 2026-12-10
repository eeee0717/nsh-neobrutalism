import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { InputGroup, InputGroupAddon, InputGroupInput, Kbd } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputGroup class="max-w-sm">
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon>
        <Icon icon={Search} size={16} />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  );
}
