import { Icon } from "nsh-icon";
import { Send } from "nsh-icon-lucide";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <InputGroup class="max-w-md">
      <InputGroupTextarea placeholder="Ask anything..." />
      <InputGroupAddon align="block-end" class="border-t-2 border-border">
        <InputGroupText>Markdown supported</InputGroupText>
        <InputGroupButton
          variant="default"
          size="icon-sm"
          class="ml-auto"
          accessibilityLabel="Send"
        >
          <Icon icon={Send} size={16} />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
