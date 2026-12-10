import { signal } from "nsh";
import { Button, Combobox } from "nsh-neobrutalism";
const initialOptions = [
  { value: "1", title: "shadcn" },
  { value: "2", title: "leerob" },
  { value: "3", title: "evilrabbit" },
];
export default function Example() {
  const options = signal(initialOptions);
  const query = signal("");
  const selected = signal<string[]>(["1"]);
  return (
    <Combobox
      class="w-full max-w-xs"
      items={options()}
      value={selected()}
      onChange={({ value }) => selected.set(value)}
      query={query()}
      onQueryChange={({ query: next }) => query.set(next)}
      placeholder="Search user..."
      accessibilityLabel="Select user"
      footer={
        <Button
          label="Create user"
          disabled={!query().trim()}
          onPress={() => {
            const title = query().trim();
            const value = title;
            options.set([...options(), { value, title }]);
            selected.set([value]);
            query.set("");
          }}
        />
      }
    />
  );
}
