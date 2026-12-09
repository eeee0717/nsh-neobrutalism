import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Copy, Globe, Search, Send } from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `InputGroup` covering inline/block addons, buttons, textarea, invalid, and disabled states. */
export function InputGroupDemo() {
  const query = signal("");
  const domain = signal("neobrutalism");
  const note = signal("");
  const copied = signal(false);

  return (
    <View testID="demo-input-group" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Inline Addons & InputRef Focus</CardTitle>
          <CardDescription>
            Pressing an inline-start or inline-end addon focuses the inner input automatically.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-4 max-w-md">
            <InputGroup accessibilityLabel="Search input group">
              <InputGroupAddon align="inline-start">
                <Icon icon={Search} size={16} />
              </InputGroupAddon>
              <InputGroupInput
                accessibilityLabel="Search query"
                placeholder="Search components..."
                value={query()}
                onChange={(e) => query.set(e.value)}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>{`${query().length} chars`}</InputGroupText>
                <InputGroupButton
                  size="xs"
                  variant="neutral"
                  onPress={() => query.set("")}
                >
                  Clear
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>

            <InputGroup accessibilityLabel="Website domain group">
              <InputGroupAddon align="inline-start">
                <InputGroupText>
                  <Icon icon={Globe} size={14} />
                  https://
                </InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                accessibilityLabel="Domain name"
                value={domain()}
                onChange={(e) => domain.set(e.value)}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>.nsh.dev</InputGroupText>
                <InputGroupButton
                  size="icon-xs"
                  accessibilityLabel="Copy URL"
                  onPress={() => copied.set(true)}
                >
                  <Icon icon={Copy} size={14} />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>

            <Text class="text-xs font-medium text-foreground">
              {copied() ? `Copied https://${domain()}.nsh.dev` : "Click Copy to copy the URL"}
            </Text>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Block Addons, Textarea & Validation States</CardTitle>
          <CardDescription>
            Block-start/block-end headers and footers with InputGroupTextarea, invalid border, and disabled propagation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-4 max-w-md">
            <InputGroup accessibilityLabel="Message composer">
              <InputGroupAddon align="block-start" class="border-b-2 border-border">
                <InputGroupText>Release Note</InputGroupText>
                <InputGroupButton
                  size="xs"
                  variant="neutral"
                  class="ms-auto"
                  onPress={() => note.set("Shipped v0.3 InputGroup!")}
                >
                  Prefill
                </InputGroupButton>
              </InputGroupAddon>
              <InputGroupTextarea
                accessibilityLabel="Release note body"
                placeholder="Write release notes..."
                value={note()}
                onChange={(e) => note.set(e.value)}
              />
              <InputGroupAddon align="block-end" class="border-t-2 border-border">
                <InputGroupText>{`${note().length}/200`}</InputGroupText>
                <InputGroupButton
                  size="sm"
                  class="ms-auto"
                  onPress={() => note.set("")}
                >
                  <Icon icon={Send} size={14} />
                  Send
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>

            <InputGroup invalid accessibilityLabel="Invalid API token">
              <InputGroupAddon align="inline-start">
                <InputGroupText>Token</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                accessibilityLabel="Invalid token value"
                defaultValue="invalid_token_123"
              />
            </InputGroup>

            <InputGroup disabled accessibilityLabel="Disabled API key">
              <InputGroupAddon align="inline-start">
                <InputGroupText>Locked</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                accessibilityLabel="Locked value"
                defaultValue="nsh_live_readonly"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="xs">Rotate</InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
