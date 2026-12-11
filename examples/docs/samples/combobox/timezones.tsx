import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronDown, PlusCircle } from "nsh-icon-lucide";
import { Button, Command, Popover } from "nsh-neobrutalism";
const initialOptions = [
  { value: "America/New_York", title: "(GMT-5) New York", group: "Americas" },
  { value: "America/Los_Angeles", title: "(GMT-8) Los Angeles", group: "Americas" },
  { value: "America/Chicago", title: "(GMT-6) Chicago", group: "Americas" },
  { value: "America/Toronto", title: "(GMT-5) Toronto", group: "Americas" },
  { value: "America/Vancouver", title: "(GMT-8) Vancouver", group: "Americas" },
  { value: "America/Sao_Paulo", title: "(GMT-3) S\u00e3o Paulo", group: "Americas" },
  { value: "Europe/London", title: "(GMT+0) London", group: "Europe" },
  { value: "Europe/Paris", title: "(GMT+1) Paris", group: "Europe" },
  { value: "Europe/Berlin", title: "(GMT+1) Berlin", group: "Europe" },
  { value: "Europe/Rome", title: "(GMT+1) Rome", group: "Europe" },
  { value: "Europe/Madrid", title: "(GMT+1) Madrid", group: "Europe" },
  { value: "Europe/Amsterdam", title: "(GMT+1) Amsterdam", group: "Europe" },
  { value: "Asia/Tokyo", title: "(GMT+9) Tokyo", group: "Asia/Pacific" },
  { value: "Asia/Shanghai", title: "(GMT+8) Shanghai", group: "Asia/Pacific" },
  { value: "Asia/Singapore", title: "(GMT+8) Singapore", group: "Asia/Pacific" },
  { value: "Asia/Dubai", title: "(GMT+4) Dubai", group: "Asia/Pacific" },
  { value: "Australia/Sydney", title: "(GMT+11) Sydney", group: "Asia/Pacific" },
  { value: "Asia/Seoul", title: "(GMT+9) Seoul", group: "Asia/Pacific" },
];
export default function Example() {
  const open = signal(false);
  const options = signal(initialOptions);
  const query = signal("");
  const selected = signal("America/New_York");
  const timezone = () => options().find(option => option.value === selected());

  return (
    <Popover
      open={open()}
      onOpenChange={({ open: next }) => open.set(next)}
      align="start"
      popupClass="w-72 border-0 p-0"
      trigger={
        <Button variant="noShadow" role="combobox" expanded={open()} class="h-12 w-full max-w-[200px] justify-between px-2.5">
          <View class="items-start gap-0.5">
            <Text class="text-xs font-normal">{timezone()?.group}</Text>
            <Text class="text-sm">{timezone()?.title ?? "Select timezone"}</Text>
          </View>
          <Icon icon={ChevronDown} size={16} />
        </Button>
      }
    >
      <Command
        autoFocus
        class="rounded-(--radius)"
        searchBarClass="h-11"
        placeholder="Search timezone..."
        searchAccessibilityLabel="Search timezones"
        query={query()}
        onQueryChange={({ query: next }) => query.set(next)}
        items={options().map(option => ({
          id: option.value, label: option.title, group: option.group, checked: option.value === selected(),
        }))}
        groupClass="text-sm font-bold"
        separator={false}
        empty={<Text class="p-4 text-sm">No timezone found.</Text>}
        footer={
          <View class="border-t-2 border-border p-2">
            <Button
              variant="noShadow"
              class="w-full justify-start border-transparent bg-transparent px-2 text-foreground hover:border-border hover:bg-primary"
              onPress={() => {
                const title = query().trim();
                if (!title) return;
                const existing = options().find(option => option.title === title);
                const value = existing?.value ?? `custom:${title}`;
                if (!existing) options.update(values => [...values, { value, title, group: "Custom" }]);
                selected.set(value);
                query.set("");
                open.set(false);
              }}
            >
              <Icon icon={PlusCircle} size={16} />
              <Text class="text-sm">Create timezone</Text>
            </Button>
          </View>
        }
        onSelect={({ id }) => {
          selected.set(id);
          query.set("");
          open.set(false);
        }}
        onCancel={() => open.set(false)}
      />
    </Popover>
  );
}
