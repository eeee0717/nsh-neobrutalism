import { signal, Text, View } from "nsh";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  type SelectItem,
} from "nsh-neobrutalism";

const FRAMEWORK_ITEMS: SelectItem[] = [
  { value: "nsh", title: "Native Shell", group: "Desktop" },
  { value: "rust", title: "Rust Core (Locked)", disabled: true, group: "Desktop" },
  { value: "solid", title: "SolidJS", group: "Web" },
  { value: "wasm", title: "WebAssembly", group: "Web" },
  { value: "svelte", title: "Svelte", group: "Web" },
];

const TOPIC_ITEMS: SelectItem[] = [
  { value: "inputs", title: "Rich Inputs" },
  { value: "nav", title: "Navigation" },
  { value: "layout", title: "Layout Containers" },
  { value: "a11y", title: "Accessibility" },
  { value: "theming", title: "Palette Theming" },
];

/** Isolated showcase demo for `Combobox` covering single, multiple, grouped, cleanable, invalid, and disabled states. */
export function ComboboxDemo() {
  const framework = signal<string[]>([]);
  const topics = signal<string[]>(["inputs", "theming"]);

  return (
    <View testID="demo-combobox" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Single Selection & States</CardTitle>
          <CardDescription>
            Type to filter grouped items, toggle via the chevron button, or clear with the cleanable button.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-combobox-value" class="text-sm font-bold text-foreground">
            {`Selected framework: ${framework().join(", ") || "none"}`}
          </Text>

          <View class="gap-3 max-w-sm">
            <Combobox
              testID="demo-combobox-single"
              inputTestID="demo-combobox-single-input"
              accessibilityLabel="Framework"
              placeholder="Search frameworks..."
              cleanable
              clearButtonAccessibilityLabel="Clear framework"
              items={FRAMEWORK_ITEMS}
              value={framework()}
              onChange={({ value }) => framework.set(value)}
            />

            <Combobox
              testID="demo-combobox-invalid"
              accessibilityLabel="Invalid combobox"
              placeholder="Required selection..."
              invalid
              items={FRAMEWORK_ITEMS}
            />

            <Combobox
              testID="demo-combobox-disabled"
              accessibilityLabel="Disabled combobox"
              placeholder="Disabled combobox"
              disabled
              items={FRAMEWORK_ITEMS}
            />
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Multi-Select with Prefix & Footer</CardTitle>
          <CardDescription>
            Toggle multiple items without closing the popup and confirm with Cmd+Enter.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-combobox-multi-value" class="text-sm font-bold text-foreground">
            {`Selected topics: ${topics().join(", ") || "none"}`}
          </Text>

          <View class="max-w-md">
            <Combobox
              testID="demo-combobox-multiple"
              inputTestID="demo-combobox-multiple-input"
              accessibilityLabel="Topics"
              placeholder="Filter topics..."
              multiple
              cleanable
              clearButtonAccessibilityLabel="Clear topics"
              items={TOPIC_ITEMS}
              value={topics()}
              onChange={({ value }) => topics.set(value)}
              prefix={
                <Badge variant="default" class="shrink-0">
                  {`${topics().length} selected`}
                </Badge>
              }
              footer={
                <Text class="text-xs font-medium text-primary-foreground">
                  Press Enter to toggle, Cmd+Enter to confirm
                </Text>
              }
            />
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
