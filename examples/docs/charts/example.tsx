import { Canvas, cleanup, createAnimatedValue, reduceMotion, signal, Text, token, View, windowSize, type TextStyle, type ViewStyle } from "nsh";
import { Arc, Area, Bar, Dot, Grid, Line, Pie, PlotAxis, PlotLabel, Rule } from "nsh/base/plot";
import { Icon } from "nsh-icon";
import { Footprints, Monitor, Smartphone, TrendingUp, Waves } from "nsh-icon-lucide";
import {
  Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Select,
  ChartContainer, ChartLegend, ChartLegendContent, ChartPlot, ChartTooltipContent, type ChartConfig,
} from "nsh-neobrutalism";

export type ChartExample = {
  id: string;
  family: string;
  variant: string;
  title: string;
  featured?: boolean;
  wide?: boolean;
};

const months = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
].map(row => ({ ...row, total: row.desktop + row.mobile }));

const browsers = [
  { browser: "chrome", name: "Chrome", visitors: 275, returning: 200 },
  { browser: "safari", name: "Safari", visitors: 200, returning: 120 },
  { browser: "firefox", name: "Firefox", visitors: 187, returning: 100 },
  { browser: "edge", name: "Edge", visitors: 173, returning: 90 },
  { browser: "other", name: "Other", visitors: 90, returning: 55 },
];
const activity = [[450, 300], [380, 420], [520, 120], [140, 550], [600, 350], [480, 400]]
  .map(([running, swimming], index) => ({
    running, swimming, weekday: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][index],
    date: `2024-07-${index + 15}`, day: index + 15,
  }));
const dailyVisitors = [
  [222, 150], [97, 180], [167, 120], [242, 260], [373, 290], [301, 340], [245, 180], [409, 320], [59, 110], [261, 190],
  [327, 350], [292, 210], [342, 380], [137, 220], [120, 170], [138, 190], [446, 360], [364, 410], [243, 180], [89, 150],
  [137, 200], [224, 170], [138, 230], [387, 290], [215, 250], [75, 130], [383, 420], [122, 180], [315, 240], [454, 380],
  [165, 220], [293, 310], [247, 190], [385, 420], [481, 390], [498, 520], [388, 300], [149, 210], [227, 180], [293, 330],
  [335, 270], [197, 240], [197, 160], [448, 490], [473, 380], [338, 400], [499, 420], [315, 350], [235, 180], [177, 230],
  [82, 140], [81, 120], [252, 290], [294, 220], [201, 250], [213, 170], [420, 460], [233, 190], [78, 130], [340, 280],
  [178, 230], [178, 200], [470, 410], [103, 160], [439, 380], [88, 140], [294, 250], [323, 370], [385, 320], [438, 480],
  [155, 200], [92, 150], [492, 420], [81, 130], [426, 380], [307, 350], [371, 310], [475, 520], [107, 170], [341, 290],
  [408, 450], [169, 210], [317, 270], [480, 530], [132, 180], [141, 190], [434, 380], [448, 490], [149, 200], [103, 160],
  [446, 400],
].map(([desktop, mobile], index) => ({
  month: new Date(Date.UTC(2024, 3, index + 1)).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  }),
  desktop, mobile, total: desktop + mobile,
}));
const browserColors: ChartConfig = Object.fromEntries(browsers.map(row => [row.browser, { label: row.name }]));
const dates = "January - June 2024";
const description = "Showing total visitors for the last 6 months";
const labels = "text-xs text-foreground/70";
const motion = { appear: { duration: 850, easing: "easeOut" }, update: { duration: 250, easing: "easeOut" } } as const;
const band = { type: "band", paddingInner: 0.25, paddingOuter: 0.15, groupPadding: 0.15 } as const;
const number = new Intl.NumberFormat("en-US");
const integerLabels = "text-xs font-mono font-medium";
const tooltipDescriptions: Record<string, string> = {
  default: "Default tooltip with ChartTooltipContent.",
  "indicator-line": "Tooltip with line indicator.",
  "indicator-none": "Tooltip with no indicator.",
  "custom-label": "Tooltip with custom label from chartConfig.",
  "label-formatter": "Tooltip with label formatter.",
  "label-none": "Tooltip with no label.",
  formatter: "Tooltip with custom formatter .",
  icons: "Tooltip with icons.",
  advanced: "Tooltip with custom formatter and total.",
};

function monotonePoints(values: number[]) {
  const slopes = values.slice(1).map((value, index) => value - values[index]);
  const tangents = values.map((_, index) => {
    const before = slopes[index - 1] ?? slopes[index];
    const after = slopes[index] ?? before;
    return (Math.sign(before) + Math.sign(after))
      * Math.min(Math.abs(before), Math.abs(after), Math.abs(before + after) / 4);
  });
  tangents[0] = (3 * slopes[0] - tangents[1]) / 2;
  tangents[tangents.length - 1] = (3 * slopes[slopes.length - 1] - tangents[tangents.length - 2]) / 2;
  return values.flatMap((value, index) => index === 0 ? [{ index, value }]
    : Array.from({ length: 8 }, (_, part) => {
      const fraction = (part + 1) / 8;
      const square = fraction * fraction;
      const cube = square * fraction;
      return {
        index: index - 1 + fraction,
        value: (2 * cube - 3 * square + 1) * values[index - 1]
          + (cube - 2 * square + fraction) * tangents[index - 1]
          + (-2 * cube + 3 * square) * value
          + (cube - square) * tangents[index],
      };
    }));
}

type BarSegment = { value: number; color: string; label?: string; inside?: string };

function OutlinedBars(props: {
  rows: readonly (readonly BarSegment[])[];
  domain: readonly [number, number];
  horizontal?: boolean;
  stacked?: boolean;
  highlighted?: number;
  radius?: number;
  strokeWidth?: number;
}) {
  const progress = createAnimatedValue(reduceMotion() ? 1 : 0);
  if (!reduceMotion()) {
    void progress.timing(1, { duration: 850, easing: "easeOut" });
    cleanup(() => { void progress.stop(); });
  }
  return (
    <Canvas
      class="absolute inset-0 pointer-events-none"
      accessibilityElementsHidden
      testID="chart-bar-paint"
      draw={(context, { width, height }) => {
        if (!props.rows.length) return;
        const [min, max] = props.domain;
        const across = props.horizontal ?? false;
        const extent = across ? width : height;
        const step = (across ? height : width) / props.rows.length;
        const position = (value: number) => {
          const scaled = 1 + (extent - 2) * (value - min) / (max - min);
          return across ? scaled : extent - scaled;
        };
        const baseline = position(0);
        context.strokeStyle = token("border");
        context.lineWidth = props.strokeWidth ?? 2;
        context.font = "500 12px DM Sans";
        props.rows.forEach((row, index) => {
          const groupWidth = step * 0.8;
          const slots = props.stacked ? 1 : row.length;
          const gap = slots > 1 ? Math.min(4, groupWidth / 8) : 0;
          const thickness = Math.max(0.6, (groupWidth - gap * (slots - 1)) / slots);
          let total = 0;
          row.forEach((segment, series) => {
            const base = props.stacked ? total : 0;
            const end = base + segment.value;
            total = end;
            const bandStart = step * (index + 0.1) + (props.stacked ? 0 : series * (thickness + gap));
            const start = position(base);
            const finish = position(end);
            const leading = Math.min(start, finish);
            const length = Math.max(0.1, Math.abs(start - finish));
            const join = props.stacked && row.length > 1;
            const highlighted = props.highlighted === index;
            const radius = join ? series === 0 ? [0, 0, 4, 4] : [4, 4, 0, 0] : props.radius ?? 4;
            context.save();
            context.lineWidth = highlighted ? 4 : props.strokeWidth ?? 2;
            if (across) {
              context.translate(baseline, 0);
              context.scale(progress, 1);
              context.translate(-baseline, 0);
            } else {
              context.translate(0, baseline);
              context.scale(1, progress);
              context.translate(0, -baseline);
            }
            context.beginPath();
            context.roundRect(across ? leading : bandStart, across ? bandStart : leading,
              across ? length : thickness, across ? thickness : length, radius);
            context.fillStyle = segment.color;
            context.fill();
            if (thickness > 3) context.stroke();
            context.restore();
            if (segment.label || segment.inside) {
              context.fillStyle = token("foreground");
              context.textAlign = across ? "left" : "center";
              context.textBaseline = across ? "middle" : segment.value < 0 ? "top" : "bottom";
              if (segment.inside) context.fillText(segment.inside, leading + 8, bandStart + thickness / 2);
              if (segment.label) context.fillText(segment.label, across ? finish + 8 : bandStart + thickness / 2,
                across ? bandStart + thickness / 2 : finish + (segment.value < 0 ? 5 : -5));
            }
          });
        });
      }}
    />
  );
}

function ActivityTooltip(props: { row: typeof activity[number]; variant: string }) {
  const variant = props.variant;
  const icons = variant === "icons";
  const advanced = variant === "advanced";
  const units = advanced || variant === "formatter";
  const hideLabel = icons || units || variant === "label-none";
  const noIndicator = variant === "indicator-none" || variant === "label-none" || variant === "formatter";
  const line = variant === "indicator-line" || variant === "custom-label";
  return (
    <View testID="activity-tooltip" class="min-w-32 gap-1 rounded-[8px] border-2 border-border bg-secondary px-2 py-1 shadow-xl"
      style={{ width: advanced ? 180 : units ? 154 : 128 }}>
      {!hideLabel && <Text class="text-xs font-bold leading-4">{variant === "custom-label" ? "Activities"
        : variant === "label-formatter" ? `July ${props.row.day}, 2024` : props.row.date}</Text>}
      {(["running", "swimming"] as const).map((key, index) => (
        <View class="flex-row items-center gap-1.5">
          {!noIndicator && (icons
            ? <Icon icon={index === 0 ? Footprints : Waves} size={12} />
            : <View class={line ? "h-3 w-1 rounded-sm border border-border" : "size-2.5 rounded-sm border border-border"}
              style={{ backgroundColor: token(index === 0 ? "chart-1" : "chart-2") }} />)}
          <Text class="flex-1 text-xs leading-[15px]">{index === 0 ? "Running" : "Swimming"}</Text>
          <Text class={`${integerLabels} leading-[15px]`}>{props.row[key]}</Text>
          {units && <Text class="text-xs leading-[15px]">kcal</Text>}
        </View>
      ))}
      {advanced && (
        <View class="mt-0.5 flex-row items-center gap-2 border-t border-border pt-1">
          <Text class="flex-1 text-xs leading-4">Total</Text>
          <Text class={`${integerLabels} leading-4`}>{props.row.running + props.row.swimming}</Text>
          <Text class="text-xs leading-4">kcal</Text>
        </View>
      )}
    </View>
  );
}

function ActivityPreview(props: { example: ChartExample }) {
  const { title, variant } = props.example;
  const active = signal<number | null>(1);
  const size = signal({ width: 0, height: 0 });
  const bandScale = { type: "band", paddingInner: 0.2, paddingOuter: 0.1 } as const;
  const rows = () => activity.map(row => [
    { value: row.running, color: token("chart-1") },
    { value: row.swimming, color: token("chart-2") },
  ]);
  const tooltipWidth = variant === "advanced" ? 180 : variant === "formatter" ? 154 : 128;
  const bottomTooltip = variant === "icons" || variant === "label-none";
  return (
    <View class="flex-1 px-[5px] pb-[34px]">
      <View class="flex-1" onLayout={({ bounds }) => size.set(bounds.size)}>
        <ChartPlot
          class="h-full w-full" data={activity} accessibilityLabel={title}
          accessibilityValue={active() === null ? undefined : {
            text: `${activity[active()!].weekday}, Running ${activity[active()!].running}, Swimming ${activity[active()!].swimming}`,
          }}
          xScale={bandScale} yScale={{ type: "linear", domain: [0, 1020] }}
          crossLineClass="hidden" onHoverChange={({ index }) => active.set(index)}
        >
          <OutlinedBars rows={rows()} domain={[0, 1020]} stacked />
          <PlotAxis placement="bottom" labelClass={`${labels} pt-3`}
            format={index => activity[index]?.weekday ?? ""} />
        </ChartPlot>
        {() => {
          const index = active();
          const { width, height } = size();
          if (index === null || !activity[index] || width === 0) return null;
          const anchor = width * (index + 0.5) / activity.length;
          const left = Math.max(0, anchor + tooltipWidth + 10 <= width ? anchor + 10 : anchor - tooltipWidth - 10);
          const top = bottomTooltip ? height - 53 : variant === "advanced" ? 5 : variant === "formatter" ? 38 : 22;
          return (
            <View class="absolute pointer-events-none" style={{ left, top }}>
              <ActivityTooltip row={activity[index]} variant={variant} />
            </View>
          );
        }}
      </View>
    </View>
  );
}

function PiePreview(props: { example: ChartExample }) {
  const { id, title, variant } = props.example;
  const donut = ["donut", "active", "donut-text"].includes(variant);
  const stacked = variant === "stacked";
  const labeled = ["label", "custom-label", "label-list"].includes(variant);
  const internalLabels = variant === "label-list";
  const data = stacked
    ? months.slice(0, 5).map((row, index) => ({ browser: row.month, name: row.month,
      visitors: index === 3 ? 173 : row.desktop, returning: row.mobile }))
    : browsers.map(row => ({ ...row, visitors: variant !== "donut-text" ? row.visitors
      : row.browser === "firefox" ? 287 : row.browser === "other" ? 190 : row.visitors }));
  const colors = stacked ? Object.fromEntries(data.map(row => [row.browser, { label: row.name }])) : browserColors;
  const total = data.reduce((sum, row) => sum + row.visitors, 0);
  const size = signal({ width: 0, height: 0 });
  let angle = 0;
  const sliceLabels = data.map(row => {
    const span = 2 * Math.PI * row.visitors / total;
    const midpoint = angle - span / 2;
    angle -= span;
    return { name: row.name, x: Math.cos(midpoint), y: Math.sin(midpoint) };
  });
  return (
    <ChartContainer class="flex-1" config={colors}>
      <View class="flex-1 items-center justify-center">
        <ChartPlot<(typeof browsers)[number]>
          class={variant === "legend" ? "h-full w-full max-w-[300px]" : "h-full w-full max-w-[250px]"}
          data={data} accessibilityLabel={title} appearGeneration={id} motion={motion}
          onLayout={({ bounds }) => size.set(bounds.size)}
          tooltipPlacement="pointer"
          tooltipContent={<ChartTooltipContent nameKey="browser" valueKey="visitors" hideLabel />}
        >
          <Pie<(typeof browsers)[number]>
            value={stacked ? "returning" : "visitors"} color="browser" sliceClass="stroke-border stroke-2"
            startAngle={Math.PI / 2} endAngle={-3 * Math.PI / 2}
            innerRadius={donut ? "48%" : stacked ? 70 : 0}
            outerRadius={stacked ? 90 : labeled && !internalLabels ? "63%" : "80%"}
            labelGap={7} labelClass={labels}
            label={labeled && !internalLabels ? row => String(row.visitors) : undefined}
            labelLineClass={variant === "label" ? "stroke-border" : undefined}
          />
          {stacked && <Pie value="visitors" color="browser" startAngle={Math.PI / 2} endAngle={-3 * Math.PI / 2} outerRadius={60} sliceClass="stroke-border stroke-2" />}
          {variant === "active" && (
            <Arc startAngle={Math.PI / 2}
              endAngle={Math.PI / 2 - 2 * Math.PI * data[0].visitors / total}
              innerRadius={Math.min(size().width, size().height) * 0.24}
              outerRadius={Math.min(size().width, size().height) * 0.4 + 10}
              cornerRadius={0}
              class="fill-chart-1 stroke-border stroke-2" />
          )}
          {internalLabels && sliceLabels.map(label => {
            const radius = () => Math.min(size().width, size().height) * 0.25;
            return (
              <View class="absolute w-20 items-center pointer-events-none" style={{
                left: size().width / 2 + label.x * radius() - 40,
                top: size().height / 2 + label.y * radius() - 8,
              }}>
                <Text class="text-xs">{label.name}</Text>
              </View>
            );
          })}
          {variant === "donut-text" && (
            <View class="absolute inset-0 items-center justify-center pointer-events-none">
              <Text class="text-3xl font-bold">{number.format(total)}</Text>
              <Text class="text-xs">Visitors</Text>
            </View>
          )}
        </ChartPlot>
      </View>
      {variant === "legend" && <ChartLegend><ChartLegendContent hideIcon={false} /></ChartLegend>}
    </ChartContainer>
  );
}

function CartesianPreview(props: { example: ChartExample; series: "desktop" | "mobile"; range: string }) {
  const { family, variant, id, title } = props.example;
  const area = family === "area";
  const line = family === "line";
  const bar = family === "bar";
  const browserChart = ["mixed", "active", "colored-dots"].includes(variant) || (line && variant === "custom-label");
  const horizontal = variant === "mixed" || variant === "horizontal" || (bar && variant === "custom-label");
  const stacked = variant === "stacked" || variant === "legend" || variant === "axes" || variant === "icons" || variant === "expanded";
  const expanded = variant === "expanded";
  const interactive = variant === "interactive";
  const multiple = variant === "multiple" || stacked || (area && interactive);
  const stepped = variant === "step";
  const monotone = line && (variant === "multiple" || interactive);
  const curve = variant === "linear" || stepped ? "linear" : "natural";
  const trafficConfig: ChartConfig = {
    desktop: {
      label: variant === "negative" ? "Visitors" : "Desktop",
      color: token("chart-1"),
      icon: variant === "icons" ? <Icon icon={Monitor} size={12} /> : undefined,
    },
    mobile: {
      label: "Mobile",
      color: token("chart-2"),
      icon: variant === "icons" ? <Icon icon={Smartphone} size={12} /> : undefined,
    },
    ...(expanded ? { other: { label: "Other", color: token("chart-3") } } : {}),
  };
  const config = () => browserChart ? browserColors
    : interactive && !area ? { [props.series]: trafficConfig[props.series] }
      : multiple ? trafficConfig : { desktop: trafficConfig.desktop };
  const data = () => (interactive ? dailyVisitors.slice(area && props.range !== "90" ? -(Number(props.range) + 1) : 0) : months).map((row, index) => {
    const browser = browserChart ? browsers[index] : undefined;
    const desktop = variant === "negative" ? [186, 205, -207, 173, -209, 214][index]
      : variant === "active" && index === 0 ? 187 : variant === "active" && index === 2 ? 275
        : browser?.visitors ?? row.desktop;
    const mobile = row.mobile;
    const other = expanded ? [45, 100, 150, 50, 100, 160][index] : 0;
    const total = desktop + mobile + other;
    return {
      month: browser?.name ?? row.month,
      browser: browser?.browser ?? "",
      visitors: browser ? desktop : 0,
      desktop,
      mobile, other, total,
      mobileShare: 100 * (mobile + other) / total,
      otherShare: 100 * other / total,
    };
  }).slice(0, browserChart ? browsers.length : undefined);
  type Row = ReturnType<typeof data>[number];
  const labelChart = variant === "label" || variant === "custom-label";
  const field = () => interactive && !area ? props.series : "desktop";
  const color = () => field();
  const leftPadding = horizontal ? variant === "custom-label" ? "pr-4" : "pl-12 pr-2" : variant === "axes" ? "pl-9 pr-1" : "px-1";
  const areaTop = (row: Row) => expanded ? 100 : stacked || interactive ? row.total : row[field()];
  const stepRows = () => data().flatMap((row, index, rows) => index === 0
    ? [{ index, value: row.desktop }]
    : [{ index: index - 0.5, value: rows[index - 1].desktop },
      { index: index - 0.5, value: row.desktop }, { index, value: row.desktop }]);
  const axisHidden = variant === "negative" || variant === "colored-dots" || variant === "custom-label";
  const barDomain = (): [number, number] => {
    if (variant === "negative") return [-300, 300];
    if (interactive) return [0, 600];
    return [0, stacked ? 600 : variant === "label" || variant === "custom-label" ? 380 : 320];
  };
  const lineDomain: [number, number] = [0, interactive ? 600 : labelChart ? 380 : 320];
  const barSegments = () => data().map(row => {
    const value = row[field()];
    const colorIndex = browsers.findIndex(browser => browser.browser === row.browser);
    return [{
      value,
      color: browserChart ? token((["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const)[colorIndex])
        : token(value < 0 || field() === "mobile" ? "chart-2" : "chart-1"),
      label: variant === "negative" ? row.month : labelChart ? String(value) : undefined,
      inside: variant === "custom-label" ? row.month : undefined,
    }, ...(multiple ? [{ value: row.mobile, color: token("chart-2") }] : [])];
  });

  return (
    <ChartContainer class="flex-1 gap-3" config={config()}>
      <View class={`flex-1 ${leftPadding} ${horizontal || axisHidden ? "py-1" : "pb-6 pt-2"}`}>
        <ChartPlot<Row>
          class="h-full w-full focus-visible:ring-1 focus-visible:ring-border"
          data={data()} accessibilityLabel={title} appearGeneration={id} motion={motion}
          xScale={bar ? horizontal ? { type: "linear", domain: barDomain() } : band
            : stepped || monotone ? { type: "linear", domain: [0, data().length - 1] } : undefined}
          yScale={horizontal ? band : area ? { type: "linear", domain: [0, expanded ? 100 : interactive ? 1100 : stacked ? 600 : 400] }
            : { type: "linear", domain: bar ? barDomain() : lineDomain }}
          crossLineClass={variant === "stacked" && bar ? "w-full bg-border/10" : "hidden"}
          tooltipContent={<ChartTooltipContent<Row>
            labelKey={browserChart ? undefined : "month"}
            nameKey={browserChart ? "browser" : undefined}
            valueKey={browserChart ? "visitors" : undefined}
            hideLabel={browserChart || variant === "negative"}
            hideIndicator={variant === "negative"}
            indicator={variant === "icons" || variant === "custom-label" || variant === "step" ? "line" : "dot"}
          />}
        >
          {variant !== "mixed" && <Grid ticks={4} y={variant === "axes" ? [0, 300, 600] : undefined} class="stroke-border/25" />}
          {!axisHidden && <PlotAxis placement={horizontal ? "left" : "bottom"} labelClass={horizontal ? `${labels} pr-2` : `${labels} pt-2`}
            ticks={interactive ? windowSize().width >= 1000 ? 18 : 6 : undefined}
            tickValues={stepped || (monotone && !interactive) ? months.map((_, index) => index) : undefined}
            format={index => browserChart || interactive ? data()[index]?.month ?? "" : data()[index]?.month.slice(0, 3) ?? ""} />}
          {variant === "axes" && <PlotAxis placement="left" tickValues={[0, 300, 600]} labelClass={`${labels} pr-2`} />}
          {area && <>
            {stepped
              ? <Area data={stepRows()} x="index" y1="value" y0={0} curve="linear" color={color} class="stroke-border stroke-2" />
              : <Area y1={areaTop} y0={0} curve={curve} color={color} class="stroke-border stroke-2" />}
            {(stacked || interactive) && <Area y1={expanded ? "mobileShare" : "mobile"} y0={0} curve={curve} color={() => "mobile"} class="stroke-border stroke-2" />}
            {expanded && <Area y1="otherShare" y0={0} curve={curve} color={() => "other"} class="stroke-border stroke-2" />}
            <Rule value={(row, index) => index === 0 || index === data().length - 1 ? areaTop(row) : NaN} class="stroke-border stroke-2" />
            <Grid y={[0]} class="stroke-border stroke-2" />
          </>}
          {line && <>
            {stepped
              ? <Line data={stepRows()} x="index" y="value" curve="linear" color={color} class="stroke-2" />
              : monotone ? <Line data={monotonePoints(data().map(row => row[field()]))} x="index" y="value" curve="linear" color={color} class="stroke-2" />
                : <Line y={field()} curve={curve} color={browserChart ? () => "chrome" : color}
                dot={variant === "dots"} dotClass="size-2 rounded-full bg-chart-1" class="stroke-2" />}
            {multiple && <Line data={monotonePoints(data().map(row => row.mobile))} x="index" y="value" curve="linear" color={() => "mobile"} class="stroke-2" />}
            {variant === "colored-dots" && <Dot value="desktop" color="browser" r={5} class="stroke-border stroke-2" />}
            {variant === "custom-dots" && (
              <Canvas class="absolute -inset-3 pointer-events-none" accessibilityElementsHidden
                draw={(context, { width, height }) => {
                  const rows = data();
                  rows.forEach((row, index) => {
                    const x = 12 + (width - 24) * index / (rows.length - 1);
                    const y = 12 + (height - 24) * (1 - row.desktop / lineDomain[1]);
                    context.strokeStyle = token("chart-1");
                    context.lineWidth = 2;
                    context.beginPath();
                    context.moveTo(x, y - 10);
                    context.lineTo(x, y + 10);
                    context.stroke();
                    context.beginPath();
                    context.arc(x, y, 4, 0, 2 * Math.PI);
                    context.fillStyle = token("background");
                    context.fill();
                    context.stroke();
                  });
                }} />
            )}
            {labelChart && <PlotLabel class={labels} texts={data().map((row, index) => ({
              x: index, y: row.desktop + 28, text: variant === "custom-label" ? row.month : String(row.desktop), align: "center",
            }))} />}
          </>}
          {bar && <>
            <Bar<Row> value={field()} style={{ fill: "transparent" }} />
            <OutlinedBars rows={barSegments()} domain={barDomain()} horizontal={horizontal}
              stacked={stacked} highlighted={variant === "active" ? 2 : undefined}
              radius={["default", "label", "active"].includes(variant) ? 8 : interactive || variant === "negative" ? 0 : horizontal ? 5 : 4}
              strokeWidth={interactive ? 1 : 2} />
          </>}
        </ChartPlot>
      </View>
      {(variant === "legend" || (area && (variant === "icons" || interactive)) || (bar && variant === "stacked")) && (
        <ChartLegend class="items-center justify-center" />
      )}
    </ChartContainer>
  );
}

export function ChartExampleCard(props: {
  example: ChartExample;
  height?: number;
  appearance?: { shadow?: ViewStyle; heading?: TextStyle; base?: TextStyle };
}) {
  const { title, family, variant, wide } = props.example;
  const pie = family === "pie";
  const tooltip = family === "tooltip";
  const area = family === "area";
  const deviceTabs = wide && !area;
  const compact = () => windowSize().width < 640;
  const series = signal<"desktop" | "mobile">("desktop");
  const range = signal("90");
  const controls = [
    { value: "90", title: "Last 3 months" },
    { value: "30", title: "Last 30 days" },
    { value: "7", title: "Last 7 days" },
  ];
  const header = () => (
    <View class="min-w-0 shrink gap-1.5">
      <CardTitle style={props.appearance?.heading}>{title}</CardTitle>
      <CardDescription style={props.appearance?.base}>{tooltip ? tooltipDescriptions[variant] : wide
        ? "Showing total visitors for the last 3 months" : area ? description : dates}</CardDescription>
    </View>
  );
  return (
    <Card class={deviceTabs ? "w-full bg-secondary gap-0 py-0" : tooltip ? "w-full bg-secondary" : "w-full bg-secondary gap-4"}
      style={{ ...props.appearance?.shadow, height: props.height ?? (wide ? area ? 390 : 426 : pie ? variant === "legend" ? 418 : 430 : tooltip ? 318 : 380) }}>
      <CardHeader class={deviceTabs
        ? compact() ? "flex flex-col border-b-2 border-border px-0 gap-0" : "flex h-[100px] flex-row items-stretch justify-between border-b-2 border-border px-0 gap-0"
        : wide ? "flex flex-row flex-wrap items-center justify-between gap-3" : "grid-cols-1"}>
        {deviceTabs
          ? <View class={compact() ? "px-6 py-4" : "justify-center px-6"}>{header()}</View>
          : header()}
        {wide && (area ? (
          <Select size="sm" class="w-[156px] bg-secondary text-foreground" value={range()}
            accessibilityLabel="Date range" items={controls} onChange={({ value }) => { if (value) range.set(value); }} />
        ) : (
          <View class={compact() ? "flex-row border-t-2 border-border" : "flex-row"}>
            {(["desktop", "mobile"] as const).map(device => (
              <Button variant="noShadow"
                class={`h-auto flex-col items-start gap-1 rounded-none border-0 border-l-2 border-border ${compact() ? "flex-1 px-6 py-2" : "min-w-[163px] px-8"} ${series() === device ? "bg-primary" : "bg-secondary"}`}
                accessibilityLabel={`${device === "desktop" ? "Desktop" : "Mobile"} ${number.format(dailyVisitors.reduce((sum, row) => sum + row[device], 0))}`}
                accessibilityState={{ selected: series() === device }} onPress={() => series.set(device)}>
                <Text class="text-xs">{device === "desktop" ? "Desktop" : "Mobile"}</Text>
                <Text class={compact() ? "text-xl font-bold" : "text-3xl font-bold"}>{number.format(dailyVisitors.reduce((sum, row) => sum + row[device], 0))}</Text>
              </Button>
            ))}
          </View>
        ))}
      </CardHeader>
      <CardContent class={deviceTabs ? compact() ? "flex-1 min-h-0 pt-6 pb-5" : "flex-1 min-h-0 px-[34px] pt-10 pb-7" : "flex-1 min-h-0"}>
        {tooltip ? <ActivityPreview example={props.example} /> : pie ? <PiePreview example={props.example} />
          : <CartesianPreview example={props.example} series={series()} range={range()} />}
      </CardContent>
      {!tooltip && !wide && !(pie && variant === "legend") && (
        <CardFooter class={pie ? "flex-col items-center gap-2" : "flex-col items-start gap-2"}>
          <View class="flex-row items-center gap-2">
            <Text class="shrink text-sm leading-none" style={props.appearance?.base}>Trending up by 5.2% this month</Text>
            <Icon icon={TrendingUp} size={16} class="shrink-0" />
          </View>
          <Text class="text-sm leading-none" style={props.appearance?.base}>{area ? dates : description}</Text>
        </CardFooter>
      )}
    </Card>
  );
}
