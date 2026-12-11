import { signal, Text, View } from "nsh";
import { Area, Bar, Grid, Line, Pie, PlotAxis } from "nsh/base/plot";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartPlot,
  ChartTooltipContent,
  type ChartConfig,
} from "nsh-neobrutalism";

const TRAFFIC_DATA = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
];

const TRAFFIC_CONFIG: ChartConfig = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile" },
};

const BROWSER_DATA = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
];

const BROWSER_CONFIG: ChartConfig = {
  chrome: { label: "Chrome" },
  safari: { label: "Safari" },
  firefox: { label: "Firefox" },
  edge: { label: "Edge" },
};

/** Isolated Showcase demo for `Chart` composing `nsh/base/plot` marks inside `ChartContainer` and `ChartPlot`. */
export function ChartDemo() {
  const hoveredMonth = signal<string>("None");

  return (
    <View testID="demo-chart" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Grouped Bar Chart</CardTitle>
          <CardDescription>
            Composes nsh/base/plot Bar, Grid, and PlotAxis directly inside ChartPlot with reactive chart-1/chart-2 colors.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Hovered month: ${hoveredMonth()}`}
          </Text>
          <ChartContainer config={TRAFFIC_CONFIG}>
            <View class="pl-10 pr-2 pt-1 pb-7">
              <ChartPlot
                data={TRAFFIC_DATA}
                class="h-64"
                xScale={{ type: "band", paddingInner: 0.25, paddingOuter: 0.15, groupPadding: 0.15 }}
                accessibilityLabel="Monthly desktop and mobile visitors bar chart"
                onHoverChange={({ index }) =>
                  hoveredMonth.set(index !== null ? TRAFFIC_DATA[index].month : "None")
                }
                tooltipContent={<ChartTooltipContent labelKey="month" />}
              >
                <Grid class="stroke-border/20" />
                <PlotAxis
                  placement="bottom"
                  format={(i) => TRAFFIC_DATA[i]?.month ?? ""}
                  labelClass="text-xs font-bold text-foreground pt-1"
                />
                <PlotAxis
                  placement="left"
                  ticks={4}
                  labelClass="text-xs font-medium text-foreground pr-2"
                />
                <Bar value="desktop" color={() => "desktop"} cornerRadii={3} />
                <Bar value="mobile" color={() => "mobile"} cornerRadii={3} />
              </ChartPlot>
            </View>
            <ChartLegend>
              <ChartLegendContent />
            </ChartLegend>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Line & Area Chart</CardTitle>
          <CardDescription>
            Area + Line series with Neobrutalism cross-line, bordered hover dots, and line tooltip indicator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={TRAFFIC_CONFIG}>
            <View class="pl-10 pr-2 pt-1 pb-7">
              <ChartPlot
                data={TRAFFIC_DATA}
                class="h-56"
                accessibilityLabel="Monthly traffic trend line chart"
                tooltipContent={
                  <ChartTooltipContent labelKey="month" indicator="line" />
                }
              >
                <Grid class="stroke-border/20" />
                <PlotAxis
                  placement="bottom"
                  format={(i) => TRAFFIC_DATA[i]?.month ?? ""}
                  labelClass="text-xs font-bold text-foreground pt-1"
                />
                <PlotAxis
                  placement="left"
                  ticks={4}
                  labelClass="text-xs font-medium text-foreground pr-2"
                />
                <Area y1="desktop" color={() => "desktop"} class="opacity-25" />
                <Line y="desktop" color={() => "desktop"} class="stroke-2" dot />
                <Line y="mobile" color={() => "mobile"} class="stroke-2" dot />
              </ChartPlot>
            </View>
            <ChartLegend />
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Donut Pie Chart</CardTitle>
          <CardDescription>
            Pie slices mapped via ChartConfig keys with category-row tooltip resolution.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={BROWSER_CONFIG}>
            <ChartPlot
              data={BROWSER_DATA}
              class="h-60"
              accessibilityLabel="Browser share donut chart"
              tooltipPlacement="pointer"
              tooltipContent={
                <ChartTooltipContent nameKey="browser" valueKey="visitors" />
              }
            >
              <Pie
                value="visitors"
                color="browser"
                innerRadius="45%"
                outerRadius="90%"
                padAngle={0.03}
                cornerRadius={4}
                sliceClass="stroke-border stroke-2"
                hoverLift={6}
                hoverDim={0.5}
              />
            </ChartPlot>
            <ChartLegend />
          </ChartContainer>
        </CardContent>
      </Card>
    </View>
  );
}
