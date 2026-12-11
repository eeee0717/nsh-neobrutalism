import { Icon } from "nsh-icon";
import { Info } from "nsh-icon-lucide";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputGroup class="max-w-sm flex-col flex-nowrap">
      <InputGroupAddon align="block-start" class="h-9 justify-between px-2.5 py-2">
        <InputGroupText class="font-bold text-foreground">First Name</InputGroupText>
        <Icon icon={Info} size={16} />
      </InputGroupAddon>
      <InputGroupInput placeholder="John" class="w-full flex-none pb-3" />
    </InputGroup>
  );
}
