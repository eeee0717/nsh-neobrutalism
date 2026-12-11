import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Check, ChevronsUpDown } from "nsh-icon-lucide";
import { Button, Command, Popover } from "nsh-neobrutalism";

const options = [
  { id: "next.js", label: "Next.js" },
  { id: "sveltekit", label: "SvelteKit" },
  { id: "nuxt.js", label: "Nuxt.js" },
  { id: "remix", label: "Remix" },
  { id: "astro", label: "Astro" },
];
export default function Example() {
  const open = signal(false);
  const selected = signal<string[]>([]);
  const label = () => selected()
    .map(id => options.find(option => option.id === id)?.label)
    .join(", ");
  return (
    <Popover
      open={open()}
      onOpenChange={({ open: next }) => open.set(next)}
      align="start"
      popupClass="w-[300px] border-0 p-0"
      trigger={
        <Button variant="noShadow" role="combobox" expanded={open()} class="w-full max-w-[280px] justify-between px-3">
          <Text class="flex-1 line-clamp-1">{label() || "Select frameworks (multi-select)..."}</Text>
          <Icon icon={ChevronsUpDown} size={16} />
        </Button>
      }
    >
      <Command
        autoFocus
        class="rounded-(--radius)"
        searchBarClass="h-11"
        placeholder="Search framework..."
        searchAccessibilityLabel="Search frameworks"
        items={options.map(option => ({ ...option, checked: selected().includes(option.id) }))}
        empty={<Text class="p-4 text-sm">No framework found.</Text>}
        renderItem={item => (
          <View class="flex-row items-center gap-2">
            <View class="size-5 items-center justify-center rounded-(--radius) border-2 border-border">
              {selected().includes(item.id) && <Icon icon={Check} size={16} />}
            </View>
            <Text class="text-sm">{item.label}</Text>
          </View>
        )}
        onSelect={({ id }) => selected.update(values => values.includes(id)
          ? values.filter(value => value !== id)
          : [...values, id])}
        onCancel={() => open.set(false)}
      />
    </Popover>
  );
}
