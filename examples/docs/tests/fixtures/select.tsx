import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronUp, Heart, Trash2 } from "nsh-icon-lucide";
import { Select, type SelectItem } from "nsh-neobrutalism/select";
import { applyPalette } from "nsh-neobrutalism/theme";

const FRUIT_ITEMS: SelectItem[] = [
  { value: "apple", title: "Apple", group: "Orchard" },
  { value: "cherry", title: "Cherry", disabled: true, group: "Orchard" },
  { value: "banana", title: "Banana", group: "Tropical" },
  { value: "mango", title: "Mango", group: "Tropical" },
];

function SelectFixture() {
  const uncontrolledLog = signal<string>("none");
  const controlledValue = signal<string | null>("banana");
  const controlledOpen = signal(false);
  const searchQueryLog = signal("");
  const cleanableValue = signal<string | null>("apple");
  const overridesValue = signal<string | null>("apple");
  const customTriggerValue = signal<string | null>(null);
  const invalidFlag = signal(true);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-4">
      <View class="gap-2.5 max-w-xl">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledLog()}`}
          </Text>
          <Text testID="controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledValue() ?? "none"}`}
          </Text>
          <Text testID="open-log" class="text-xs font-bold text-foreground">
            {`ControlledOpen: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="query-log" class="text-xs font-bold text-foreground">
            {`Query: ${searchQueryLog()}`}
          </Text>
          <Text testID="cleanable-log" class="text-xs font-bold text-foreground">
            {`Cleanable: ${cleanableValue() ?? "none"}`}
          </Text>
          <Text testID="overrides-log" class="text-xs font-bold text-foreground">
            {`Overrides: ${overridesValue() ?? "none"}`}
          </Text>
          <Text testID="custom-trigger-log" class="text-xs font-bold text-foreground">
            {`CustomTrigger: ${customTriggerValue() ?? "none"}`}
          </Text>
          <Text testID="palette-log" class="text-xs text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <Select
          testID="select-uncontrolled"
          accessibilityLabel="Favorite fruit"
          placeholder="Choose a fruit"
          items={FRUIT_ITEMS}
          onChange={({ value }) => uncontrolledLog.set(value ?? "none")}
        />

        <Select
          testID="select-controlled"
          accessibilityLabel="Controlled fruit"
          items={FRUIT_ITEMS}
          value={controlledValue()}
          open={controlledOpen()}
          onOpenChange={({ open }) => controlledOpen.set(open)}
          onChange={({ value }) => controlledValue.set(value)}
        />

        <Select
          testID="select-sm"
          size="sm"
          accessibilityLabel="Small fruit"
          defaultValue="apple"
          items={FRUIT_ITEMS}
        />

        <Select
          testID="select-disabled"
          accessibilityLabel="Disabled fruit"
          placeholder="Locked"
          disabled
          items={FRUIT_ITEMS}
        />

        <Select
          testID="select-invalid"
          accessibilityLabel="Invalid fruit"
          placeholder="Required"
          invalid={invalidFlag()}
          items={FRUIT_ITEMS}
        />

        <Select
          testID="select-searchable"
          accessibilityLabel="Searchable fruit"
          placeholder="Search fruits"
          searchable
          searchPlaceholder="Filter fruits..."
          searchTestID="fruit-search"
          searchAccessibilityLabel="Filter fruits"
          items={FRUIT_ITEMS}
          renderGroup={(group) => (
            <View class="px-2.5 py-1">
              <Text class="text-xs font-bold uppercase text-primary-foreground">
                {`Group: ${group.title}`}
              </Text>
            </View>
          )}
          empty={
            <View testID="select-empty" class="px-3 py-3 items-center">
              <Text class="text-sm text-primary-foreground">No matching fruit</Text>
            </View>
          }
          onQueryChange={({ query }) => searchQueryLog.set(query)}
        />

        <Select
          testID="select-cleanable"
          accessibilityLabel="Cleanable fruit"
          placeholder="Pick to clear"
          cleanable
          clearButtonAccessibilityLabel="Clear fruit choice"
          items={FRUIT_ITEMS}
          value={cleanableValue()}
          onChange={({ value }) => cleanableValue.set(value)}
        />

        <Select
          testID="select-overrides"
          accessibilityLabel="Override icons fruit"
          placeholder="Custom icons"
          cleanable
          clearButtonAccessibilityLabel="Clear override choice"
          items={FRUIT_ITEMS}
          value={overridesValue()}
          triggerIcon={<Icon icon={ChevronUp} size={16} />}
          checkIcon={<Icon icon={Heart} size={14} />}
          clearButton={<Icon icon={Trash2} size={14} />}
          onChange={({ value }) => overridesValue.set(value)}
        />

        <Select
          testID="select-custom-trigger"
          accessibilityLabel="Custom trigger fruit"
          items={FRUIT_ITEMS}
          value={customTriggerValue()}
          onChange={({ value }) => customTriggerValue.set(value)}
          trigger={
            <View class="px-3 py-2 border-2 border-border rounded-(--radius) bg-secondary">
              <Text class="text-sm font-bold text-foreground">
                {`CustomBtn: ${customTriggerValue() ?? "empty"}`}
              </Text>
            </View>
          }
        />

        <Button
          testID="select-palette-emerald"
          class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        >
          Switch Emerald
        </Button>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(SelectFixture);
