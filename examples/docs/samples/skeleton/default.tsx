import { View, windowSize } from "nsh";
import { Skeleton } from "nsh-neobrutalism";

export default function Example() {
  const wide = () => windowSize().width >= 600;
  return (
    <View class="flex-row items-center gap-4">
      <Skeleton class="h-12 w-12 rounded-full" />
      <View class="gap-2">
        <Skeleton testID="skeleton-title" class="h-4" style={{ width: wide() ? 250 : 100 }} />
        <Skeleton class="h-4" style={{ width: wide() ? 200 : 100 }} />
      </View>
    </View>
  );
}
