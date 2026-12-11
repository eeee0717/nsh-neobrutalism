import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Check, ChevronsUpDown, PlusCircle } from "nsh-icon-lucide";
import { Avatar, Button, Command, Popover } from "nsh-neobrutalism";

const initialOptions = [
  { id: "1", label: "shadcn", src: "https://github.com/shadcn.png" },
  { id: "2", label: "leerob", src: "https://github.com/leerob.png" },
  { id: "3", label: "evilrabbit", src: "https://github.com/evilrabbit.png" },
];
export default function Example() {
  const open = signal(false);
  const options = signal<{ id: string; label: string; src?: string }[]>(initialOptions);
  const query = signal("");
  const selected = signal("1");
  const user = () => options().find(option => option.id === selected());

  return (
    <Popover
      open={open()}
      onOpenChange={({ open: next }) => open.set(next)}
      popupClass="w-[200px] border-0 p-0"
      trigger={
        <Button variant="noShadow" role="combobox" expanded={open()} class="w-full max-w-[200px] justify-between px-2">
          <View class="flex-row items-center gap-2">
            {user() && <Avatar class="size-5" fallbackClass="text-xs" name={user()?.label} src={user()?.src} accessibilityLabel="" />}
            <Text class="text-sm">{user()?.label ?? "Select user..."}</Text>
          </View>
          <Icon icon={ChevronsUpDown} size={16} />
        </Button>
      }
    >
      <Command
        autoFocus
        class="rounded-(--radius)"
        searchBarClass="h-11"
        placeholder="Search user..."
        searchAccessibilityLabel="Search users"
        query={query()}
        onQueryChange={({ query: next }) => query.set(next)}
        items={[
          ...options().map(option => ({ ...option, group: "users", checked: option.id === selected() })),
          { id: "create-user", label: "Create user", group: "actions", keywords: [query()] },
        ]}
        renderGroup={() => null}
        empty={<Text class="p-4 text-sm">No user found.</Text>}
        renderItem={item => (
          <View class="flex-1 flex-row items-center gap-2">
            {item.id === "create-user"
              ? <Icon icon={PlusCircle} size={16} />
              : <Avatar class="size-5" fallbackClass="text-xs" name={item.label} src={options().find(option => option.id === item.id)?.src} accessibilityLabel="" />}
            <Text class="flex-1 text-sm">{item.label}</Text>
            {item.id === selected() && <Icon icon={Check} size={16} />}
          </View>
        )}
        onSelect={({ id }) => {
          if (id === "create-user") {
            const label = query().trim();
            if (!label) return;
            const existing = options().find(option => option.label === label);
            const createdId = existing?.id ?? `user:${label}`;
            if (!existing) options.update(values => [...values, { id: createdId, label }]);
            selected.set(createdId);
          } else {
            selected.set(id === selected() ? "" : id);
          }
          query.set("");
          open.set(false);
        }}
        onCancel={() => open.set(false)}
      />
    </Popover>
  );
}
