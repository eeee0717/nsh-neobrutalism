import { View } from "nsh";
import { Spinner } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex items-center gap-6">
      <Spinner class="size-4" />
      <Spinner class="size-6" />
      <Spinner class="size-8" />
    </View>
  );
}
