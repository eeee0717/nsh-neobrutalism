import { Icon } from "nsh-icon";
import { Info } from "nsh-icon-lucide";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputGroup class="max-w-sm">
      <InputGroupInput placeholder="John" />
      <InputGroupAddon align="block-start">
        <InputGroupText class="font-bold text-foreground">First Name</InputGroupText>
        <Icon icon={Info} size={16} />
      </InputGroupAddon>
    </InputGroup>
  );
}
