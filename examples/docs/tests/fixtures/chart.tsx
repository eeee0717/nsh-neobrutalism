import { mount, Scroll, signal, Text, View } from "nsh";
import { Area, Bar, Grid, Line, Pie, PlotAxis } from "nsh/base/plot";
import { Icon } from "nsh-icon";
import { TrendingUp } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartPlot,
  ChartTooltipContent,
  type ChartConfig,
} from "nsh-neobrutalism/chart";
import { applyPalette } from "nsh-neobrutalism/theme";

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

const LINE_CONFIG: ChartConfig = {
  desktop: {
    label: "Visits",
    icon: <Icon testID="chart-line-icon-visits" icon={TrendingUp} size={14} />,
  },
  target: {
    label: "Target",
    color: "#10b981",
  },
};

const LINE_DATA = TRAFFIC_DATA.map((row) => ({
  month: row.month,
  desktop: row.desktop,
  target: 220,
}));

const BROWSER_DATA = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
];

const BROWSER_CONFIG: ChartConfig = {
  chrome: { label: "Chrome" },
  safari: { label: "Safari" },
};

const SIX_SERIES_CONFIG: ChartConfig = {
  s1: { label: "S1" },
  s2: { label: "S2" },
  s3: { label: "S3" },
  s4: { label: "S4" },
  s5: { label: "S5" },
  s6: { label: "S6" },
};

const LABELLESS_CONFIG: ChartConfig = {
  alpha: {},
  beta: {},
};

function ChartFixture() {
  const paletteLabel = signal("green");
  const hoveredIndex = signal<number | null>(null);
  const isRtl = signal(false);

  return (
    <Scroll class="flex-1 bg-background" contentClass="p-6">
      <View class="gap-6 max-w-2xl">
        <View class="flex flex-row flex-wrap items-center gap-4">
          <Text testID="chart-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Text testID="chart-hover-log" class="text-xs font-bold text-foreground">
            {`Hovered index: ${hoveredIndex() === null ? "none" : hoveredIndex()}`}
          </Text>
          <Text testID="chart-rtl-log" class="text-xs font-bold text-foreground">
            {`RTL: ${isRtl() ? "On" : "Off"}`}
          </Text>
        </View>

        {/* 1. Primary Bar Chart with context-driven hover, tooltip, and legend */}
        <ChartContainer
          testID="chart-bar-container"
          config={TRAFFIC_CONFIG}
          style={{ direction: isRtl() ? "rtl" : "ltr" }}
        >
          {/* Reserve physical left/bottom clearance for outside PlotAxis labels in both LTR and RTL */}
          <View class="pl-10 pr-2 pt-1 pb-7">
            <ChartPlot
              testID="chart-bar-plot"
              data={TRAFFIC_DATA}
              class="h-44"
              xScale={{ type: "band", paddingInner: 0.2, paddingOuter: 0.1, groupPadding: 0.15 }}
              accessibilityLabel="Monthly traffic bar chart"
              onHoverChange={({ index }) => hoveredIndex.set(index)}
              tooltipContent={
                <ChartTooltipContent testID="chart-bar-tooltip" labelKey="month" />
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
              <Bar value="desktop" color={() => "desktop"} cornerRadii={3} />
              <Bar value="mobile" color={() => "mobile"} cornerRadii={3} />
            </ChartPlot>
          </View>
          <ChartLegend>
            <ChartLegendContent testID="chart-bar-legend" />
          </ChartLegend>
        </ChartContainer>

        {/* 2. Line + Area Chart with custom icon, explicit color override, and custom formatters */}
        <ChartContainer testID="chart-line-container" config={LINE_CONFIG}>
          <ChartPlot
            testID="chart-line-plot"
            data={LINE_DATA}
            class="h-40"
            accessibilityLabel="Monthly visits trend chart"
            tooltipContent={
              <ChartTooltipContent
                testID="chart-line-tooltip"
                labelKey="month"
                indicator="line"
                labelFormatter={(val) => `Period: ${String(val ?? "")}`}
                formatter={(val, name) => `${name} = ${String(val)} hits`}
              />
            }
          >
            <Grid class="stroke-border/20" />
            <Area y1="desktop" color={() => "desktop"} class="opacity-20" />
            <Line y="desktop" color={() => "desktop"} class="stroke-2" dot />
            <Line y="target" color={() => "target"} class="stroke-2" />
          </ChartPlot>
          <ChartLegend>
            <ChartLegendContent testID="chart-line-legend" />
          </ChartLegend>
        </ChartContainer>

        {/* 3. Pie Chart + Static overrides side by side so all sections stay inside viewport */}
        <View class="flex flex-row gap-4 items-stretch">
          <ChartContainer config={BROWSER_CONFIG} class="flex-1">
            <ChartPlot
              testID="chart-pie-plot"
              data={BROWSER_DATA}
              class="h-36"
              accessibilityLabel="Browser share chart"
              tooltipPlacement="pointer"
              tooltipContent={
                <ChartTooltipContent
                  testID="chart-pie-tooltip"
                  nameKey="browser"
                  valueKey="visitors"
                />
              }
            >
              <Pie
                value="visitors"
                color="browser"
                innerRadius="40%"
                outerRadius="85%"
                sliceClass="stroke-border stroke-2"
              />
            </ChartPlot>
            <ChartLegend />
          </ChartContainer>

          <ChartContainer config={TRAFFIC_CONFIG} class="flex-1">
            <View class="flex flex-row flex-wrap gap-3 items-start">
              <ChartTooltipContent
                testID="chart-static-tooltip"
                row={TRAFFIC_DATA[2]}
                label="March Summary"
                indicator="dashed"
              />
              <ChartTooltipContent
                testID="chart-minimal-tooltip"
                row={BROWSER_DATA[0]}
                config={BROWSER_CONFIG}
                nameKey="browser"
                valueKey="visitors"
                hideLabel
                hideIndicator
              />
              <ChartTooltipContent testID="chart-null-tooltip" />
            </View>
          </ChartContainer>
        </View>

        {/* 4. 6-series mod-5 cycling & nameKey fallback */}
        <ChartContainer config={SIX_SERIES_CONFIG}>
          <ChartLegend>
            <ChartLegendContent testID="chart-six-legend" />
          </ChartLegend>
        </ChartContainer>

        <ChartContainer config={LABELLESS_CONFIG}>
          <ChartLegend>
            <ChartLegendContent testID="chart-namekey-fallback-legend" nameKey="browser" />
            <ChartLegendContent
              testID="chart-namekey-override-legend"
              config={{ firefox: { label: "Firefox" } }}
              keys={["visitors"]}
              nameKey="firefox"
            />
          </ChartLegend>
        </ChartContainer>

        {/* Placed after Charts so Tab focuses chart-bar-plot first */}
        <View class="flex flex-row items-center gap-3">
          <Button
            testID="chart-palette-emerald"
            size="sm"
            variant="neutral"
            label="Switch Emerald"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
          <Button
            testID="chart-rtl-toggle"
            size="sm"
            variant="neutral"
            label="Toggle RTL"
            onPress={() => isRtl.set(!isRtl())}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(ChartFixture);
