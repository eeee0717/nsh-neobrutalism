import { Text } from "nsh";
import { Area, Grid, PlotAxis } from "nsh/base/plot";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  CardFooter,
  ChartTooltipContent,
  ChartPlot,
} from "nsh-neobrutalism";

const months = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
].map((month) => ({ ...month, total: month.desktop + month.mobile }));
export default function Example() {
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Area Chart - Stacked</CardTitle>
        <CardDescription>Total visitors over the last six months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            desktop: { label: "Desktop" },
            mobile: { label: "Mobile" },
          }}
        >
          <ChartPlot
            class="h-48 w-full"
            data={months}
            accessibilityLabel="Monthly visitors by device"
            tooltipContent={<ChartTooltipContent labelKey="month" indicator="dot" />}
          >
            <Grid class="stroke-border/20" />
            <PlotAxis placement="bottom" format={index => months[index]?.month ?? ""} />
            <Area y1="total" y0="mobile" color={() => "desktop"} />
            <Area y1="mobile" color={() => "mobile"} />
          </ChartPlot>
        </ChartContainer>
      </CardContent>
      <CardFooter><Text>Trending up by 5.2% this month · January–June 2024</Text></CardFooter>
    </Card>
  );
}
