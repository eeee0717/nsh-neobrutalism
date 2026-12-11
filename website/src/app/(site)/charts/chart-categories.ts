export const chartCategories = [
  { family: "area", label: "Area", anchor: "area-chart" },
  { family: "bar", label: "Bar", anchor: "bar-chart" },
  { family: "line", label: "Line", anchor: "line-chart" },
  { family: "pie", label: "Pie", anchor: "pie-chart" },
  { family: "tooltip", label: "Tooltip", anchor: "tooltip" },
] as const

export type ChartCategory = typeof chartCategories[number]
