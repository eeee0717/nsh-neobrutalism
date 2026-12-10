import { signal } from "nsh";
import { Button, Combobox } from "nsh-neobrutalism";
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
  const options = signal(initialOptions);
  const query = signal("");
  const selected = signal<string[]>([]);
  return (
    <Combobox
      class="w-full max-w-xs"
      items={options()}
      value={selected()}
      onChange={({ value }) => selected.set(value)}
      query={query()}
      onQueryChange={({ query: next }) => query.set(next)}
      placeholder="Search timezone..."
      accessibilityLabel="Select timezone"
      footer={
        <Button
          label="Create timezone"
          disabled={!query().trim()}
          onPress={() => {
            const title = query().trim();
            const value = title;
            options.set([...options(), { value, title, group: "Custom" }]);
            selected.set([value]);
            query.set("");
          }}
        />
      }
    />
  );
}
