import { signal, Text } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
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
  const selected = signal<string | null>(null);
  return (
    <Popover
      open={open()}
      onOpenChange={({ open: next }) => open.set(next)}
      popupClass="w-[200px] border-0 p-0"
      trigger={
        <Button variant="noShadow" role="combobox" expanded={open()} class="w-full max-w-[200px] justify-between">
          <Text>{options.find(({ id }) => id === selected())?.label ?? "Select framework..."}</Text>
          <Icon icon={ChevronsUpDown} size={16} />
        </Button>
      }
    >
      <Command
        autoFocus
        class="rounded-(--radius)"
        items={options.map((option) => ({ ...option, checked: option.id === selected() }))}
        placeholder="Search framework..."
        searchAccessibilityLabel="Search frameworks"
        searchBarClass="h-11"
        empty={<Text class="p-4 text-sm">No framework found.</Text>}
        onSelect={({ id }) => {
          selected.set(id === selected() ? null : id);
          open.set(false);
        }}
        onCancel={() => open.set(false)}
      />
    </Popover>
  );
}
