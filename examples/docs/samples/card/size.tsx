import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronRight } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

export default function Example() {
  const featureName = "Scheduled reports";

  return (
    <Card size="sm" class="mx-auto w-full max-w-xs">
      <CardHeader>
        <CardTitle>{featureName}</CardTitle>
        <CardDescription>Weekly snapshots. No more manual exports.</CardDescription>
      </CardHeader>
      <CardContent>
        <View class="gap-2 py-2 text-sm">
          <View class="flex-row flex gap-2">
            <Icon icon={ChevronRight} size={16} />
            <Text class="min-w-0 flex-1 text-sm">Choose a schedule (daily, or weekly).</Text>
          </View>
          <View class="flex-row flex gap-2">
            <Icon icon={ChevronRight} size={16} />
            <Text class="min-w-0 flex-1 text-sm">Send to channels or specific teammates.</Text>
          </View>
          <View class="flex-row flex gap-2">
            <Icon icon={ChevronRight} size={16} />
            <Text class="min-w-0 flex-1 text-sm">Include charts, tables, and key metrics.</Text>
          </View>
        </View>
      </CardContent>
      <CardFooter class="flex-col gap-2">
        <Button size="sm" class="w-full">
          Set up scheduled reports
        </Button>
        <Button variant="neutral" size="sm" class="w-full">
          See what&apos;s new
        </Button>
      </CardFooter>
    </Card>
  );
}
