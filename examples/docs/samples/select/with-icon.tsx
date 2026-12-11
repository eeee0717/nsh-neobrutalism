import { View, Text, signal } from "nsh";
import { Icon } from "nsh-icon";
import { ChartBar, ChartLine, ChartPie, Check, ChevronDown, CircleDashed } from "nsh-icon-lucide";
import { Select } from "nsh-neobrutalism";
const charts = [
  { value: "line", title: "Line", icon: ChartLine },
  { value: "bar", title: "Bar", icon: ChartBar },
  { value: "pie", title: "Pie", icon: ChartPie },
];
export default function Example() {
  const selected = signal<string | null>(null);
  const chart = () => charts.find(option => option.value === selected());
  return (
    <Select
      class="w-[180px]"
      items={charts}
      placeholder="With Icon"
      accessibilityLabel="Chart type"
      value={selected()}
      onChange={({ value }) => selected.set(value)}
      trigger={
        <View class="h-10 w-full flex-row items-center gap-2 rounded-(--radius) border-2 border-border bg-primary px-3 text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Icon icon={chart()?.icon ?? CircleDashed} size={16} />
          <Text class="flex-1 text-sm font-medium">{chart()?.title ?? "With Icon"}</Text>
          <Icon icon={ChevronDown} size={16} />
        </View>
      }
      renderItem={(entry) => (
        <View class="flex-1 flex-row items-center gap-2">
          <Icon icon={charts[entry.index].icon} size={16} />
          <Text class="flex-1 text-sm font-medium">{entry.title}</Text>
          <View class="opacity-0 group-selected:opacity-100">
            <Icon icon={Check} size={16} />
          </View>
        </View>
      )}
    />
  );
}
