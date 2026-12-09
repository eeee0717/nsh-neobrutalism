import { signal, Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  type SelectItem,
} from "nsh-neobrutalism";

const FRAMEWORK_ITEMS: SelectItem[] = [
  { value: "nsh", title: "Native Shell" },
  { value: "solid", title: "SolidJS" },
  { value: "rust", title: "Rust", disabled: true },
  { value: "web", title: "WebAssembly" },
];

const PRODUCE_ITEMS: SelectItem[] = [
  { value: "apple", title: "Apple", group: "Fruits" },
  { value: "banana", title: "Banana", group: "Fruits" },
  { value: "mango", title: "Mango", group: "Fruits" },
  { value: "carrot", title: "Carrot", group: "Vegetables" },
  { value: "celery", title: "Celery (Out of stock)", disabled: true, group: "Vegetables" },
  { value: "spinach", title: "Spinach", group: "Vegetables" },
];

/** Isolated showcase demo for `Select` covering sizing, states, cleanable, grouped, and searchable options. */
export function SelectDemo() {
  const framework = signal<string | null>(null);
  const produce = signal<string | null>("mango");

  return (
    <View testID="demo-select" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Sizes & States</CardTitle>
          <CardDescription>
            Data-driven trigger with default/sm sizing, cleanable clear button, disabled, and invalid states.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-select-value" class="text-sm font-bold text-foreground">
            {`Selected framework: ${framework() ?? "none"}`}
          </Text>

          <View class="gap-3 max-w-sm">
            <Select
              testID="demo-select-default"
              accessibilityLabel="Framework"
              placeholder="Choose a framework..."
              cleanable
              clearButtonAccessibilityLabel="Clear framework"
              items={FRAMEWORK_ITEMS}
              value={framework()}
              onChange={({ value }) => framework.set(value)}
            />

            <Select
              testID="demo-select-sm"
              size="sm"
              accessibilityLabel="Compact size"
              defaultValue="nsh"
              items={FRAMEWORK_ITEMS}
            />

            <Select
              testID="demo-select-invalid"
              accessibilityLabel="Invalid select"
              placeholder="Required selection"
              invalid
              items={FRAMEWORK_ITEMS}
            />

            <Select
              testID="demo-select-disabled"
              accessibilityLabel="Disabled select"
              placeholder="Disabled"
              disabled
              items={FRAMEWORK_ITEMS}
            />
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grouped & Searchable Select</CardTitle>
          <CardDescription>
            Sectioned items with live search filtering, disabled entries, and empty fallback.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-select-produce-value" class="text-sm font-bold text-foreground">
            {`Selected produce: ${produce() ?? "none"}`}
          </Text>

          <View class="max-w-sm">
            <Select
              testID="demo-select-searchable"
              accessibilityLabel="Produce"
              placeholder="Pick produce..."
              searchable
              searchPlaceholder="Search produce..."
              cleanable
              clearButtonAccessibilityLabel="Clear produce"
              items={PRODUCE_ITEMS}
              value={produce()}
              onChange={({ value }) => produce.set(value)}
            />
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
