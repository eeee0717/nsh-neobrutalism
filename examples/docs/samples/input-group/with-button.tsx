import { Clipboard, Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import { Copy } from "nsh-icon-lucide";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "nsh-neobrutalism";

export default function Example() {
  const query = signal("");
  const result = signal("");
  return (
    <View class="w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupInput
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Search the docs..."
        />
        <InputGroupAddon align="inline-end" class="self-stretch pe-0 py-0">
          <InputGroupButton
            variant="default"
            size="sm"
            class="h-full rounded-s-none rounded-e-[3px] border-0 border-s-2 px-3"
            onPress={() => result.set(query())}
          >
            Search
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput value="https://neobrutalism.dev" readonly />
        <InputGroupAddon align="inline-end" class="self-stretch pe-0 py-0">
          <InputGroupButton
            variant="neutral"
            size="icon-sm"
            accessibilityLabel="Copy URL"
            class="h-full rounded-s-none rounded-e-[3px] border-0 border-s-2"
            onPress={() => Clipboard.writeText("https://neobrutalism.dev")}
          >
            <Icon icon={Copy} size={16} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {() => (result() ? <Text>{result()}</Text> : null)}
    </View>
  );
}
