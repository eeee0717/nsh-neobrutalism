import { Clipboard, Text, View, signal } from "nsh";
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
        <InputGroupAddon align="inline-end">
          <InputGroupButton onPress={() => result.set(query())}>Search</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput value="https://neobrutalism.dev" readonly />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            accessibilityLabel="Copy URL"
            onPress={() => Clipboard.writeText("https://neobrutalism.dev")}
          >
            Copy
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {() => (result() ? <Text>{result()}</Text> : null)}
    </View>
  );
}
