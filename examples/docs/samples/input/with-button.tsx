import { View } from "nsh";
import { Button, Input } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex w-full max-w-sm items-center gap-2">
      <Input keyboardType="email-address" placeholder="Email" />
      <Button variant="noShadow">Subscribe</Button>
    </View>
  );
}
