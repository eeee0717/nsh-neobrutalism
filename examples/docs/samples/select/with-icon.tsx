import { View, Text, signal } from "nsh";
import { Icon } from "nsh-icon";
import { ChartBar, ChartLine, ChartPie, CircleDashed } from "nsh-icon-lucide";
import { Select } from "nsh-neobrutalism";
const charts = [
  { value: "line", title: "Line", icon: ChartLine },
  { value: "bar", title: "Bar", icon: ChartBar },
  { value: "pie", title: "Pie", icon: ChartPie },
];
export default function Example() {
  const selected = signal<string | null>(null);
  return (
    <Select
      class="w-[180px]"
      items={charts}
      placeholder="With Icon"
      accessibilityLabel="Chart type"
      value={selected()}
      onChange={({ value }) => selected.set(value)}
      triggerIcon={
        <Icon
          icon={charts.find((chart) => chart.value === selected())?.icon ?? CircleDashed}
          size={16}
        />
      }
      renderItem={(entry) => (
        <View class="flex-row gap-2 items-center">
          <Icon icon={charts[entry.index].icon} size={16} />
          <Text>{entry.title}</Text>
        </View>
      )}
    />
  );
}
