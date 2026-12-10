import { View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Skeleton` loading placeholders. */
export function SkeletonDemo() {
  return (
    <View testID="demo-skeleton" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Skeleton Placeholders</CardTitle>
          <CardDescription>
            Animated pulse placeholders with Neobrutalism borders and accessibilityElementsHidden enabled by default.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-6">
          <View class="flex flex-row items-center gap-4">
            <Skeleton testID="demo-skeleton-avatar" class="size-12 rounded-full" />
            <View class="gap-2 flex-1 min-w-0">
              <Skeleton testID="demo-skeleton-long" class="h-4 w-full max-w-[100px] sm:max-w-[250px]" />
              <Skeleton class="h-4 w-full max-w-[100px] sm:max-w-[200px]" />
            </View>
          </View>

          <View class="gap-3">
            <Skeleton class="h-28 w-full" />
            <View class="flex flex-row flex-wrap gap-3">
              <Skeleton class="h-4 w-24 max-w-full" />
              <Skeleton class="h-4 w-32 max-w-full" />
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
