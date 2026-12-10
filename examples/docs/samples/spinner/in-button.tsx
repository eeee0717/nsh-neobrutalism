import { View } from "nsh";
import { Button, Spinner } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap items-center gap-4">
      <Button disabled>
        <Spinner />
        Please wait
      </Button>
      <Button variant="neutral" disabled>
        <Spinner />
        Please wait
      </Button>
    </View>
  );
}
