import { View } from "nsh";
import { Badge, Spinner } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap items-center gap-4">
      <Badge>
        <Spinner size="xs" />
        Syncing
      </Badge>
      <Badge variant="neutral">
        <Spinner size="xs" />
        Syncing
      </Badge>
    </View>
  );
}
