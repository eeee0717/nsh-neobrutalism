import { Text, View } from "nsh";
import { Area, Grid, Rule } from "nsh/base/plot";
import { Icon } from "nsh-icon";
import { TrendingUp } from "nsh-icon-lucide";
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
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
].map((month) => ({ ...month, total: month.desktop + month.mobile }));
export default function Example() {
  return (
    <Card class="w-full max-w-[284px] bg-secondary">
      <CardHeader class="grid-cols-1">
        <CardTitle>Area Chart - Stacked</CardTitle>
        <CardDescription class="leading-5">Showing total visitors for the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          class="min-h-[130px]"
          config={{
            desktop: { label: "Desktop" },
            mobile: { label: "Mobile" },
          }}
        >
          <View class="px-3">
            <ChartPlot<(typeof months)[number]>
              class="h-[100px] w-full"
              appearGeneration="monthly-visitors"
              motion={{ appear: { duration: 1000, easing: "easeOut" } }}
              data={months}
              yScale={{ type: "linear", domain: [0, 600] }}
              crossLineClass="hidden"
              accessibilityLabel="Monthly visitors by device"
              tooltipContent={<ChartTooltipContent labelKey="month" indicator="dot" />}
            >
              <Grid y={[300, 600]} class="stroke-border/30" />
              <Area y1="total" y0={0} curve="natural" color={() => "desktop"} class="stroke-border stroke-2" />
              <Area y1="mobile" y0={0} curve="natural" color={() => "mobile"} class="stroke-border stroke-2" />
              <Rule value={(row, index) => index === 0 || index === months.length - 1 ? row.total : NaN} class="stroke-border stroke-2" />
              <Grid y={[0]} class="stroke-border stroke-2" />
            </ChartPlot>
          </View>
          <View class="mt-2 flex-row justify-between">
            {months.map(({ month }) => (
              <Text class="w-6 text-center text-xs text-foreground/60">{month.slice(0, 3)}</Text>
            ))}
          </View>
        </ChartContainer>
      </CardContent>
      <CardFooter class="flex-col items-start gap-2">
        <View class="flex-row items-center gap-2">
          <Text class="shrink text-sm leading-none">Trending up by 5.2% this month</Text>
          <Icon icon={TrendingUp} size={16} class="shrink-0" />
        </View>
        <Text class="text-sm leading-none">January - June 2024</Text>
      </CardFooter>
    </Card>
  );
}
