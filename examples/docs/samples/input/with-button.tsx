import { View } from "nsh";
import { Button, Input } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex w-full max-w-sm items-center gap-2">
      <Input class="min-w-0 flex-1" accessibilityLabel="Email" keyboardType="email-address" placeholder="Email" />
      <Button variant="noShadow" class="shrink-0">Subscribe</Button>
    </View>
  );
}
