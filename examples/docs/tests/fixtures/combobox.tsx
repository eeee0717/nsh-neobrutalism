import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronDown, Heart, Trash2 } from "nsh-icon-lucide";
import {
  Combobox,
  type SelectEntry,
  type SelectItem,
} from "nsh-neobrutalism/combobox";
import { applyPalette } from "nsh-neobrutalism/theme";

const FRAMEWORK_ITEMS: SelectItem[] = [
  { value: "nsh", title: "Native Shell", group: "Desktop" },
  { value: "rust", title: "Rust Core", disabled: true, group: "Desktop" },
  { value: "solid", title: "SolidJS", group: "Web" },
  { value: "wasm", title: "WebAssembly", group: "Web" },
  { value: "svelte", title: "Svelte", group: "Web" },
  { value: "react", title: "React", group: "Web" },
];

const TAG_ITEMS: SelectItem[] = [
  { value: "ui", title: "UI Kit" },
  { value: "a11y", title: "Accessibility" },
  { value: "theme", title: "Theming" },
  { value: "rtl", title: "RTL Layout" },
];

function ComboboxFixture() {
  const uncontrolledValue = signal<string[]>([]);
  const uncontrolledConfirm = signal<string[]>([]);
  const uncontrolledQuery = signal("");
  const openEvents = signal<string>("init");

  const controlledValue = signal<string[]>(["solid"]);
  const controlledOpen = signal(false);
  const controlledQuery = signal("");

  const multiValue = signal<string[]>(["ui"]);
  const multiConfirm = signal<string[]>([]);

  const overrideValue = signal<string[]>(["solid"]);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-4">
      <View class="gap-3 max-w-xl pb-8">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledValue().join(",") || "none"}`}
          </Text>
          <Text testID="confirm-log" class="text-xs font-bold text-foreground">
            {`Confirm: ${uncontrolledConfirm().join(",") || "none"}`}
          </Text>
          <Text testID="query-log" class="text-xs font-bold text-foreground">
            {`Query: ${uncontrolledQuery()}`}
          </Text>
          <Text testID="open-events-log" class="text-xs font-bold text-foreground">
            {`OpenEvents: ${openEvents()}`}
          </Text>
          <Text testID="controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledValue().join(",") || "none"}`}
          </Text>
          <Text testID="controlled-open-log" class="text-xs font-bold text-foreground">
            {`ControlledOpen: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="multi-log" class="text-xs font-bold text-foreground">
            {`Multi: ${multiValue().join(",") || "none"}`}
          </Text>
          <Text testID="multi-confirm-log" class="text-xs font-bold text-foreground">
            {`MultiConfirm: ${multiConfirm().join(",") || "none"}`}
          </Text>
          <Text testID="override-log" class="text-xs font-bold text-foreground">
            {`Override: ${overrideValue().join(",") || "none"}`}
          </Text>
          <Text testID="palette-log" class="text-xs text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <Combobox
          testID="combo-uncontrolled"
          inputTestID="combo-uncontrolled-input"
          accessibilityLabel="Framework"
          placeholder="Search framework..."
          cleanable
          clearButtonAccessibilityLabel="Clear framework"
          items={FRAMEWORK_ITEMS}
          onChange={({ value }) => uncontrolledValue.set(value)}
          onConfirm={({ value }) => uncontrolledConfirm.set(value)}
          onQueryChange={({ query }) => uncontrolledQuery.set(query)}
          onOpenChange={({ open, reason }) =>
            openEvents.set(`${open ? "open" : "closed"}:${reason}`)
          }
        />

        <Combobox
          testID="combo-controlled"
          inputTestID="combo-controlled-input"
          accessibilityLabel="Controlled framework"
          placeholder="Controlled..."
          items={FRAMEWORK_ITEMS}
          value={controlledValue()}
          open={controlledOpen()}
          query={controlledQuery()}
          onChange={({ value }) => controlledValue.set(value)}
          onOpenChange={({ open }) => controlledOpen.set(open)}
          onQueryChange={({ query }) => controlledQuery.set(query)}
        />

        <Combobox
          testID="combo-multiple"
          inputTestID="combo-multiple-input"
          accessibilityLabel="Multi tags"
          placeholder="Add tags..."
          multiple
          cleanable
          clearButtonAccessibilityLabel="Clear tags"
          items={TAG_ITEMS}
          value={multiValue()}
          onChange={({ value }) => multiValue.set(value)}
          onConfirm={({ value }) => multiConfirm.set(value)}
          prefix={
            <View testID="combo-multi-prefix" class="px-1.5 py-0.5 rounded-(--radius) bg-primary border border-border">
              <Text class="text-xs font-bold text-primary-foreground">
                {`${multiValue().length} selected`}
              </Text>
            </View>
          }
          suffix={
            <Text testID="combo-multi-suffix" class="text-xs font-bold text-foreground px-1">
              Tags
            </Text>
          }
          footer={
            <View testID="combo-multi-footer" class="flex flex-row items-center justify-between">
              <Text class="text-xs text-primary-foreground">
                Cmd+Enter to confirm
              </Text>
            </View>
          }
        />

        <Combobox
          testID="combo-disabled"
          inputTestID="combo-disabled-input"
          accessibilityLabel="Disabled framework"
          placeholder="Locked combobox"
          disabled
          items={FRAMEWORK_ITEMS}
        />

        <Combobox
          testID="combo-invalid"
          inputTestID="combo-invalid-input"
          accessibilityLabel="Invalid framework"
          placeholder="Required selection"
          invalid
          items={FRAMEWORK_ITEMS}
        />

        <Combobox
          testID="combo-overrides"
          inputTestID="combo-overrides-input"
          accessibilityLabel="Override icons"
          placeholder="Custom slots..."
          cleanable
          clearButtonAccessibilityLabel="Clear override"
          items={FRAMEWORK_ITEMS}
          value={overrideValue()}
          onChange={({ value }) => overrideValue.set(value)}
          triggerButton={
            <View testID="combo-overrides-trigger" class="p-1">
              <Icon icon={ChevronDown} size={16} />
            </View>
          }
          checkIcon={<Icon icon={Heart} size={14} />}
          clearButton={<Icon icon={Trash2} size={14} />}
          renderGroup={(group) => (
            <View class="px-2.5 py-1">
              <Text class="text-xs font-bold uppercase text-primary-foreground">
                {`Section: ${group.title}`}
              </Text>
            </View>
          )}
          renderItem={(entry: SelectEntry) => (
            <View class="flex flex-row items-center justify-between gap-2 flex-1">
              <Text class="text-sm font-medium text-primary-foreground group-focus:text-foreground">
                {`Item: ${entry.title}`}
              </Text>
            </View>
          )}
          empty={
            <View testID="combo-custom-empty" class="px-3 py-3 items-center">
              <Text class="text-sm text-primary-foreground">Nothing matched</Text>
            </View>
          }
        />

        <Button
          testID="combo-palette-emerald"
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
mount(ComboboxFixture);
